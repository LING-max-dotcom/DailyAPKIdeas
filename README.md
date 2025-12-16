# PDF to Word Converter

A fully functional, browser-based PDF to Word converter web application that runs entirely in your browser without requiring any backend servers. Convert PDF files to editable Word documents with drag-and-drop interface, preserving text formatting and basic structure.

## ✨ Features

### Core Functionality
- **Drag-and-drop file upload** - Simply drag your PDF file onto the upload area
- **File selection via input button** - Traditional file browser for selecting PDFs
- **Real-time validation** - File type checking, size limits, and format validation
- **Progress tracking** - Visual progress bar during conversion process
- **Multi-page PDF support** - Handles PDFs with multiple pages seamlessly
- **Text extraction with formatting** - Preserves paragraphs, line breaks, and basic structure
- **Word document generation** - Creates proper .docx files compatible with Microsoft Word
- **Metadata preservation** - Extracts and preserves PDF metadata where possible

### User Interface
- **Modern, responsive design** - Mobile-first approach with clean aesthetics
- **Dark/Light mode toggle** - Switch between themes for better user experience
- **Touch-friendly interface** - Optimized for mobile and tablet devices
- **Loading animations** - Smooth transitions and progress indicators
- **Error handling** - Clear, user-friendly error messages
- **Accessibility focused** - WCAG compliant with proper ARIA labels and keyboard navigation

### Performance & Security
- **Client-side processing** - All conversions happen in your browser for maximum privacy
- **No file uploads** - Your documents never leave your device
- **Fast processing** - Optimized JavaScript for quick conversions
- **Memory efficient** - Handles large files without blocking the UI
- **Timeout protection** - Prevents browser hanging on problematic files

## 🚀 Live Demo

The application is ready to use! Simply open `index.html` in a modern web browser to start converting PDF files to Word documents.

## 📱 Browser Compatibility

- **Chrome** (latest 2 versions) ✅
- **Firefox** (latest 2 versions) ✅
- **Safari** (latest 2 versions) ✅
- **Edge** (latest 2 versions) ✅
- **Mobile browsers** (iOS Safari, Chrome Mobile, Firefox Mobile) ✅

## 🛠️ Technical Stack

- **HTML5** - Semantic markup with accessibility features
- **CSS3** - Modern styling with CSS Grid, Flexbox, and custom properties
- **Vanilla JavaScript** - No frameworks, minimal dependencies
- **PDF.js** - PDF parsing and content extraction
- **DocX.js** - Word document generation
- **Service Worker** - Optional offline support

## 📁 Project Structure

```
pdf-to-word-converter/
├── index.html          # Main HTML file with semantic structure
├── styles.css          # Complete CSS with responsive design and dark mode
├── script.js           # Main JavaScript application logic
├── manifest.json       # PWA manifest for mobile app-like experience
├── sw.js              # Service worker for offline functionality
├── .gitignore         # Git ignore rules
└── README.md          # This documentation file
```

## 🚀 Quick Start

### Local Development

1. **Clone or download** the project files
2. **Open `index.html`** in a modern web browser
3. **Drag and drop** a PDF file or click to select one
4. **Wait for conversion** and download your Word document

No build process or dependencies required!

### Deployment Options

#### GitHub Pages
1. Create a new GitHub repository
2. Upload all project files to the repository
3. Go to repository Settings > Pages
4. Select source branch (usually `main` or `master`)
5. Your site will be available at `https://username.github.io/repository-name`

#### Netlify
1. Create account at [netlify.com](https://netlify.com)
2. Drag and drop the project folder to Netlify dashboard
3. Your site will be automatically deployed with a custom URL
4. Configure custom domain in site settings if desired

#### Vercel
1. Create account at [vercel.com](https://vercel.com)
2. Import your project from GitHub or upload directly
3. Automatic deployment with custom URL
4. Configure environment and domain settings as needed

#### Traditional Web Hosting
1. Upload all files to your web server's public directory
2. Ensure `index.html` is in the root directory
3. Access via your domain name

## 💻 How to Use

### Basic Conversion
1. **Open the application** in your web browser
2. **Drag and drop** a PDF file onto the upload area, or click to browse and select
3. **Wait for processing** - the progress bar will show conversion status
4. **Download your Word document** when conversion completes
5. **Convert another file** or switch to dark mode if desired

### Advanced Features
- **Multiple page support** - The converter automatically handles multi-page PDFs
- **Metadata extraction** - PDF title, author, and creation date are preserved where possible
- **Format detection** - Automatically identifies headings and formats text accordingly
- **Error recovery** - Graceful handling of problematic PDFs with helpful error messages

## 🔧 Code Architecture

### HTML Structure (`index.html`)
```html
<!-- Semantic HTML5 structure -->
<header>     <!-- Navigation and branding -->
<main>       <!-- Primary content area -->
  <section class="hero">      <!-- Landing introduction -->
  <section class="converter"> <!-- Core functionality -->
  <section class="features">  <!-- Feature highlights -->
  <section class="how-it-works"> <!-- Usage instructions -->
</main>
<footer>     <!-- Additional information -->
```

### CSS Organization (`styles.css`)
- **CSS Custom Properties** - Consistent theming with `--variable` system
- **Mobile-first responsive design** - Base styles for mobile, enhanced for desktop
- **Dark mode support** - `[data-theme="dark"]` attribute switching
- **Accessibility features** - Focus states, reduced motion support, high contrast mode
- **Component-based classes** - Modular CSS for easy maintenance

### JavaScript Classes (`script.js`)

#### `PDFToWordConverter` Class
Main application controller handling:

- **File handling** - Validation, reading, and processing
- **PDF parsing** - Text extraction using PDF.js
- **Word generation** - Document creation with docx library
- **UI management** - Progress tracking, status updates, theme switching
- **Error handling** - Comprehensive try-catch with user feedback

#### Key Methods
```javascript
// File validation and processing
validateFile(file)
handleFileSelect(file)
convertPDFtoWord(file)

// PDF content extraction
extractContentFromPDF(pdf)
groupTextItemsIntoLines(textItems)

// Word document creation
createWordDocument(content, originalFileName)

// UI state management
showProgress()
updateProgress(percentage, text)
showSuccess()
showError(message)
```

## 🎨 Customization

### Styling Customization
Edit CSS custom properties in `:root` to change colors:

```css
:root {
    --primary-color: #4f46e5;     /* Main brand color */
    --background-color: #ffffff;  /* Main background */
    --text-primary: #111827;      /* Primary text color */
    /* ... more variables */
}
```

### Functionality Enhancement
The modular JavaScript architecture makes it easy to add features:

- **Image extraction** - Extend `extractImagesFromPage()` method
- **Table support** - Enhance `groupTextItemsIntoLines()` for tabular data
- **Batch conversion** - Modify file input handling for multiple files
- **Custom formatting** - Add additional paragraph styles in `createWordDocument()`

### Adding Libraries
To include additional functionality:

1. Add CDN link to `index.html`
2. Load and validate in `checkLibraries()` method
3. Integrate in appropriate conversion methods

## 🧪 Testing

### Test Scenarios
- **Small text-only PDFs** (1-5 pages)
- **Large document PDFs** (20+ pages)
- **Image-heavy PDFs** with photos and graphics
- **Mixed content PDFs** with tables, headings, and images
- **Password-protected PDFs** (should fail gracefully)
- **Corrupted or invalid PDFs** (should show helpful error)
- **Very large files** (50MB+) (should show size limit error)

### Browser Testing
Test on multiple browsers and devices:
- Desktop Chrome, Firefox, Safari, Edge
- Mobile iOS Safari, Android Chrome
- Tablet interface responsiveness
- Touch interactions

## 🔒 Privacy & Security

### Client-Side Processing
- **No server uploads** - All processing happens locally in your browser
- **No data collection** - No analytics or user tracking
- **File privacy** - Your documents remain on your device
- **Memory cleanup** - Temporary data is cleared after processing

### Security Considerations
- **CORS compliance** - Uses HTTPS CDN resources
- **XSS protection** - Proper input sanitization
- **Memory limits** - File size restrictions prevent browser crashes
- **Error isolation** - Failed conversions don't affect application state

## 🐛 Troubleshooting

### Common Issues

#### "Failed to load required libraries"
- **Solution**: Check internet connection, ensure CDN resources are accessible
- **Alternative**: Download libraries locally and update script src URLs

#### "File size too large"
- **Solution**: Compress PDF or split into smaller files
- **Limit**: 50MB maximum file size for optimal performance

#### "Conversion failed" with text-heavy PDFs
- **Solution**: Try with a simpler PDF format
- **Note**: Some complex PDFs with unusual encoding may not convert perfectly

#### "PDF appears to be password protected"
- **Solution**: Remove password protection from PDF before conversion
- **Limitation**: Password-protected PDFs cannot be processed for security reasons

#### Mobile browser issues
- **Solution**: Ensure using a modern mobile browser version
- **Alternative**: Try desktop browser for complex documents

### Debug Mode
Open browser developer tools (F12) to view console output for detailed error information.

## 🔄 Version History

### v1.0.0 (Current)
- Initial release with core PDF to Word conversion
- Drag-and-drop file upload interface
- Dark/Light mode toggle
- Mobile-responsive design
- Progress tracking and error handling
- Service worker for offline support

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues and enhancement requests.

### Development Setup
1. Fork the repository
2. Make your changes
3. Test across multiple browsers
4. Submit a pull request with clear description

## 📞 Support

For support and questions:
- Check the troubleshooting section above
- Review browser compatibility requirements
- Test with different PDF file types
- Ensure JavaScript is enabled in your browser

## 🙏 Acknowledgments

- **PDF.js** - Mozilla's PDF parsing library
- **DocX.js** - Word document generation library
- **Modern CSS** - CSS Grid and Flexbox for responsive layouts
- **Web Standards** - Following WCAG accessibility guidelines

---

**Built with ❤️ for privacy, simplicity, and accessibility**