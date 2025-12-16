/**
 * PDF to Word Converter Web Application
 * Main JavaScript file handling all functionality
 */

class PDFToWordConverter {
    constructor() {
        this.currentFile = null;
        this.isProcessing = false;
        this.maxFileSize = 50 * 1024 * 1024; // 50MB limit
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadTheme();
        this.showLoadingOverlay();
        
        // Check if required libraries are loaded
        this.checkLibraries().then(() => {
            this.hideLoadingOverlay();
        }).catch((error) => {
            console.error('Failed to load required libraries:', error);
            this.showError('Failed to load required libraries. Please refresh the page and try again.');
            this.hideLoadingOverlay();
        });
    }

    bindEvents() {
        // File input change
        document.getElementById('fileInput').addEventListener('change', (e) => {
            this.handleFileSelect(e.target.files[0]);
        });

        // Drag and drop events
        const uploadArea = document.getElementById('uploadArea');
        uploadArea.addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileSelect(files[0]);
            }
        });

        // Clear file button
        document.getElementById('clearFile').addEventListener('click', () => {
            this.clearFile();
        });

        // Download button
        document.getElementById('downloadBtn').addEventListener('click', () => {
            this.downloadWord();
        });

        // Convert another file button
        document.getElementById('convertAnotherBtn').addEventListener('click', () => {
            this.resetConverter();
        });

        // Try again button
        document.getElementById('tryAgainBtn').addEventListener('click', () => {
            this.resetConverter();
        });

        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Keyboard accessibility for upload area
        uploadArea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                document.getElementById('fileInput').click();
            }
        });

        uploadArea.setAttribute('tabindex', '0');
        uploadArea.setAttribute('role', 'button');
        uploadArea.setAttribute('aria-label', 'Upload PDF file by clicking or dragging and dropping');
    }

    async checkLibraries() {
        // Check if pdf.js is loaded
        if (typeof pdfjsLib === 'undefined') {
            throw new Error('PDF.js library not loaded');
        }

        // Check if docx library is loaded
        if (typeof docx === 'undefined') {
            throw new Error('DocX library not loaded');
        }

        // Configure PDF.js worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        
        return Promise.resolve();
    }

    async handleFileSelect(file) {
        if (!file) return;

        // Reset previous states
        this.hideAllSections();
        this.isProcessing = false;

        // Validate file
        const validation = this.validateFile(file);
        if (!validation.valid) {
            this.showError(validation.error);
            return;
        }

        this.currentFile = file;
        this.showFileInfo(file);
        
        // Start conversion after a short delay to show file info
        setTimeout(() => {
            this.convertPDFtoWord(file);
        }, 1000);
    }

    validateFile(file) {
        // Check file type
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
            return {
                valid: false,
                error: 'Please select a valid PDF file. Only PDF files are supported.'
            };
        }

        // Check file size
        if (file.size > this.maxFileSize) {
            const maxSizeMB = Math.round(this.maxFileSize / (1024 * 1024));
            return {
                valid: false,
                error: `File size too large. Maximum allowed size is ${maxSizeMB}MB. Your file is ${this.formatFileSize(file.size)}.`
            };
        }

        // Check if file is not empty
        if (file.size === 0) {
            return {
                valid: false,
                error: 'The selected file appears to be empty. Please select a valid PDF file.'
            };
        }

        return { valid: true };
    }

    showFileInfo(file) {
        const fileInfo = document.getElementById('fileInfo');
        const fileName = document.getElementById('fileName');
        const fileSize = document.getElementById('fileSize');

        fileName.textContent = file.name;
        fileSize.textContent = this.formatFileSize(file.size);
        fileInfo.style.display = 'flex';
    }

    hideFileInfo() {
        document.getElementById('fileInfo').style.display = 'none';
    }

    async convertPDFtoWord(file) {
        if (this.isProcessing) return;
        
        this.isProcessing = true;
        this.showProgress();

        try {
            this.updateProgress(10, 'Reading PDF file...');

            // Read file as array buffer
            const arrayBuffer = await this.readFileAsArrayBuffer(file);
            
            this.updateProgress(25, 'Parsing PDF document...');

            // Load PDF document
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            
            this.updateProgress(40, 'Extracting text content...');

            // Extract text and images from all pages
            const content = await this.extractContentFromPDF(pdf);
            
            this.updateProgress(70, 'Creating Word document...');

            // Create Word document
            const wordBlob = await this.createWordDocument(content, file.name);
            
            this.updateProgress(90, 'Finalizing document...');

            // Store the blob for download
            this.wordBlob = wordBlob;
            
            this.updateProgress(100, 'Conversion complete!');
            
            // Show success after a short delay
            setTimeout(() => {
                this.showSuccess();
                this.isProcessing = false;
            }, 500);

        } catch (error) {
            console.error('Conversion error:', error);
            this.isProcessing = false;
            
            let errorMessage = 'Failed to convert PDF to Word. ';
            
            if (error.message.includes('password')) {
                errorMessage += 'This PDF appears to be password protected. Please use an unprotected PDF file.';
            } else if (error.message.includes('Invalid PDF')) {
                errorMessage += 'The file appears to be corrupted or is not a valid PDF document.';
            } else if (error.message.includes('network') || error.message.includes('fetch')) {
                errorMessage += 'Network error occurred. Please check your connection and try again.';
            } else {
                errorMessage += 'Please try again with a different file or contact support if the problem persists.';
            }
            
            this.showError(errorMessage);
        }
    }

    async extractContentFromPDF(pdf) {
        const numPages = pdf.numPages;
        const content = {
            pages: [],
            metadata: {
                title: '',
                author: '',
                subject: '',
                creator: '',
                producer: '',
                creationDate: new Date(),
                pageCount: numPages
            }
        };

        try {
            // Try to get metadata
            const metadata = await pdf.getMetadata();
            if (metadata.info) {
                content.metadata.title = metadata.info.Title || '';
                content.metadata.author = metadata.info.Author || '';
                content.metadata.subject = metadata.info.Subject || '';
                content.metadata.creator = metadata.info.Creator || '';
                content.metadata.producer = metadata.info.Producer || '';
                
                if (metadata.info.CreationDate) {
                    try {
                        content.metadata.creationDate = new Date(metadata.info.CreationDate);
                    } catch (e) {
                        console.warn('Could not parse creation date:', metadata.info.CreationDate);
                    }
                }
            }
        } catch (error) {
            console.warn('Could not extract metadata:', error);
        }

        // Extract content from each page
        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
            const progress = 40 + (pageNum / numPages) * 25;
            this.updateProgress(progress, `Extracting content from page ${pageNum} of ${numPages}...`);

            try {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                
                // Extract text items
                const textItems = textContent.items.map(item => ({
                    text: item.str,
                    x: item.transform[4],
                    y: item.transform[5],
                    fontSize: Math.abs(item.transform[0]),
                    fontName: item.fontName || ''
                }));

                // Try to extract images (basic implementation)
                const images = await this.extractImagesFromPage(page);

                content.pages.push({
                    pageNumber: pageNum,
                    textItems: textItems,
                    images: images,
                    width: page.view[2],
                    height: page.view[3]
                });
            } catch (error) {
                console.warn(`Error extracting content from page ${pageNum}:`, error);
                // Continue with other pages even if one fails
            }
        }

        return content;
    }

    async extractImagesFromPage(page) {
        const images = [];
        
        try {
            const opList = await page.getOperatorList();
            
            for (let i = 0; i < opList.fnArray.length; i++) {
                const op = opList.fnArray[i];
                
                // Look for image operations (simplified approach)
                if (op === pdfjsLib.OPS.paintImageXObject || 
                    op === pdfjsLib.OPS.paintInlineImageXObject) {
                    
                    try {
                        // This is a simplified image extraction
                        // In a full implementation, you'd need to track the image references
                        const imageData = await page.getOperatorList();
                        // Note: Full image extraction requires more complex handling
                    } catch (error) {
                        console.warn('Could not extract image:', error);
                    }
                }
            }
        } catch (error) {
            console.warn('Could not extract images from page:', error);
        }
        
        return images;
    }

    async createWordDocument(content, originalFileName) {
        const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = docx;

        const doc = new Document({
            creator: "PDF to Word Converter",
            title: content.metadata.title || "Converted Document",
            description: "Document converted from PDF using PDF to Word Converter",
            styles: {
                paragraphStyles: [
                    {
                        id: "Normal",
                        name: "Normal",
                        basedOn: "Normal",
                        quickFormat: true,
                        run: {
                            font: "Arial",
                            size: 24
                        },
                        paragraph: {
                            spacing: {
                                after: 120
                            }
                        }
                    },
                    {
                        id: "Heading1",
                        name: "Heading 1",
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            bold: true,
                            size: 32
                        },
                        paragraph: {
                            spacing: {
                                before: 240,
                                after: 120
                            }
                        }
                    }
                ]
            },
            sections: []
        });

        const sections = [];

        for (let i = 0; i < content.pages.length; i++) {
            const page = content.pages[i];
            const children = [];

            // Add page header
            if (content.pages.length > 1) {
                children.push(
                    new Paragraph({
                        text: `Page ${page.pageNumber}`,
                        heading: HeadingLevel.HEADING_1,
                        alignment: AlignmentType.CENTER,
                        spacing: {
                            after: 200
                        }
                    })
                );
            }

            // Group text items by approximate lines
            const lines = this.groupTextItemsIntoLines(page.textItems);
            
            for (const line of lines) {
                if (line.text.trim()) {
                    // Check if this might be a heading (large font size)
                    const isHeading = line.fontSize > 14 && line.text.trim().length < 100;
                    
                    if (isHeading) {
                        children.push(
                            new Paragraph({
                                text: line.text.trim(),
                                heading: HeadingLevel.HEADING_1,
                                spacing: {
                                    before: 120,
                                    after: 60
                                }
                            })
                        );
                    } else {
                        children.push(
                            new Paragraph({
                                children: [
                                    new TextRun({
                                        text: line.text,
                                        font: "Arial",
                                        size: 24
                                    })
                                ],
                                spacing: {
                                    after: 60
                                }
                            })
                        );
                    }
                } else {
                    // Empty line for spacing
                    children.push(
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: ""
                                })
                            ],
                            spacing: {
                                after: 60
                            }
                        })
                    );
                }
            }

            sections.push({
                properties: {
                    page: {
                        margin: {
                            top: 1440, // 1 inch
                            right: 1440,
                            bottom: 1440,
                            left: 1440
                        }
                    }
                },
                children: children
            });
        }

        doc.addSection(sections);

        // Generate and return the document
        const blob = await Packer.toBlob(doc);
        return blob;
    }

    groupTextItemsIntoLines(textItems) {
        if (!textItems || textItems.length === 0) return [];

        // Sort by Y position (top to bottom) and then by X position (left to right)
        const sortedItems = [...textItems].sort((a, b) => {
            const yDiff = b.y - a.y; // PDF coordinates are bottom-up
            if (Math.abs(yDiff) > 10) return yDiff; // Different lines if Y difference > 10
            return a.x - b.x; // Same line, sort by X position
        });

        const lines = [];
        let currentLine = null;
        const lineThreshold = 10; // Y threshold for considering items on same line

        for (const item of sortedItems) {
            if (!currentLine || Math.abs(currentLine.y - item.y) > lineThreshold) {
                // Start a new line
                currentLine = {
                    text: item.text,
                    y: item.y,
                    fontSize: item.fontSize || 12
                };
                lines.push(currentLine);
            } else {
                // Add to current line
                currentLine.text += item.text;
                currentLine.fontSize = Math.max(currentLine.fontSize, item.fontSize || 12);
            }
        }

        return lines;
    }

    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsArrayBuffer(file);
        });
    }

    showProgress() {
        this.hideAllSections();
        document.getElementById('progressSection').style.display = 'block';
        this.updateProgress(0, 'Starting conversion...');
    }

    updateProgress(percentage, text) {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        progressFill.style.width = `${Math.min(100, Math.max(0, percentage))}%`;
        progressText.textContent = text;
    }

    showSuccess() {
        this.hideAllSections();
        document.getElementById('statusSection').style.display = 'block';
    }

    showError(message) {
        this.hideAllSections();
        const errorSection = document.getElementById('errorSection');
        const errorMessage = document.getElementById('errorMessage');
        
        errorMessage.textContent = message;
        errorSection.style.display = 'block';
    }

    hideAllSections() {
        document.getElementById('progressSection').style.display = 'none';
        document.getElementById('statusSection').style.display = 'none';
        document.getElementById('errorSection').style.display = 'none';
    }

    clearFile() {
        this.currentFile = null;
        this.wordBlob = null;
        this.isProcessing = false;
        
        // Reset file input
        const fileInput = document.getElementById('fileInput');
        fileInput.value = '';
        
        // Hide file info
        this.hideFileInfo();
        
        // Show upload area
        document.getElementById('uploadArea').style.display = 'block';
    }

    resetConverter() {
        this.clearFile();
        this.hideAllSections();
        document.getElementById('uploadArea').style.display = 'block';
    }

    downloadWord() {
        if (!this.wordBlob) {
            this.showError('No document available for download. Please try converting again.');
            return;
        }

        try {
            const url = URL.createObjectURL(this.wordBlob);
            const link = document.createElement('a');
            link.href = url;
            
            // Generate filename based on original PDF name
            const originalName = this.currentFile.name.replace('.pdf', '');
            const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
            const fileName = `${originalName}_converted_${timestamp}.docx`;
            
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Download error:', error);
            this.showError('Failed to download the document. Please try again.');
        }
    }

    showLoadingOverlay() {
        document.getElementById('loadingOverlay').style.display = 'flex';
    }

    hideLoadingOverlay() {
        document.getElementById('loadingOverlay').style.display = 'none';
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Global error handler
    window.addEventListener('error', (event) => {
        console.error('Global error:', event.error);
    });

    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled promise rejection:', event.reason);
    });

    // Initialize the converter
    const converter = new PDFToWordConverter();
    
    // Make converter available globally for debugging
    window.pdfToWordConverter = converter;
});

// Service Worker registration for offline support (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}