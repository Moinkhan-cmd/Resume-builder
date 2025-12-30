# 📄 Smart Resume Builder

A production-ready, feature-rich web application for creating professional resumes with live preview and PDF export functionality. Built with pure HTML, CSS, and Vanilla JavaScript - no frameworks required!

![Smart Resume Builder Screenshot](images/screenshot.png)

## ✨ Features

### Core Functionality
- **Live Resume Preview** - Real-time preview updates as you type
- **Multiple Templates** - 4 professional resume templates to choose from
- **PDF Export** - Download your resume as a high-quality PDF
- **Dark/Light Mode** - Toggle between themes with preference saved
- **Data Persistence** - All data automatically saved to localStorage
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices

### Resume Sections
- ✅ Personal Details (Name, Job Title, Email, Phone, Location)
- ✅ Professional Summary/Objective with character counter
- ✅ Skills (comma-separated, displayed as tags)
- ✅ Work Experience (multiple entries with add/remove)
- ✅ Education (multiple entries with add/remove)
- ✅ Projects (with tech stack)
- ✅ Certifications (with issuer, date, credential ID)
- ✅ Languages (with proficiency levels)
- ✅ Social Links (LinkedIn, GitHub, Portfolio)

### Advanced Features
- **Import/Export JSON** - Save and load resume data
- **Duplicate Entries** - Quickly duplicate any section entry
- **Resume Score** - Real-time completeness score (0-100%)
- **Auto-save Indicator** - Visual feedback when data is saved
- **Print Functionality** - Print resume directly from browser
- **Form Validation** - Email and URL validation with visual feedback
- **Toast Notifications** - User-friendly feedback messages

### Security Features
- ✅ XSS Protection - All inputs sanitized and escaped
- ✅ URL Validation - Secure URL handling with auto-formatting
- ✅ Input Sanitization - Prevents malicious code injection
- ✅ Content Security Policy - Enhanced browser security

## 🚀 Getting Started

### Installation

1. **Clone or Download** the repository
   ```bash
   git clone <repository-url>
   cd resume-projects
   ```

2. **Open the Application**
   - Simply open `index.html` in your web browser
   - No build process or dependencies required!

### Usage

1. **Fill in Your Information**
   - Start by entering your personal details
   - Add your professional summary
   - List your skills (comma-separated)
   - Add work experience, education, projects, etc.

2. **Choose a Template**
   - Select from 4 different resume templates
   - Switch templates anytime without losing data

3. **Preview Your Resume**
   - See your resume update in real-time
   - Check your resume completeness score

4. **Export Your Resume**
   - Click "Download PDF" to export as PDF
   - Or use "Print" to print directly
   - Export/Import JSON to backup your data

## 🎨 Templates

1. **Classic** - Traditional serif font with centered header
2. **Modern** - Clean sans-serif with grid layout
3. **Minimalist** - Simple and elegant design
4. **Professional** - Bold header with gradient background

## 🛠️ Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables, gradients, and animations
- **Vanilla JavaScript** - No frameworks, pure JavaScript
- **html2pdf.js** - For PDF generation (loaded via CDN)

## 📱 Browser Support

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Opera

## 🔒 Security

This application implements multiple security measures:
- Input sanitization to prevent XSS attacks
- URL validation and auto-formatting
- HTML escaping for all user-generated content
- Content Security Policy headers
- Safe JSON import/export with data validation

## 📝 File Structure

```
resume-projects/
│
├── index.html          # Main HTML file
├── style.css           # All styles and templates
├── script.js           # Application logic
├── README.md           # This file
└── images/
    └── screenshot.png  # Application screenshot
```

## 🎯 Key Features Explained

### Auto-Save
All your data is automatically saved to browser localStorage. Your resume data persists even after closing the browser.

### Resume Score
The resume score (0-100%) helps you understand how complete your resume is:
- **80-100%** - Excellent (Green)
- **60-79%** - Good (Orange)
- **Below 60%** - Needs improvement (Red)

### URL Auto-Formatting
You can enter URLs with or without the protocol:
- `linkedin.com/in/username` → automatically becomes `https://linkedin.com/in/username`
- `https://github.com/username` → works as-is

### Duplicate Entries
Save time by duplicating similar entries (experience, education, projects, etc.) and then editing them.

## 🚢 Deployment

### Deploy to Netlify
1. Drag and drop the entire folder to [Netlify Drop](https://app.netlify.com/drop)
2. Your site will be live instantly!

### Deploy to GitHub Pages
1. Push your code to a GitHub repository
2. Go to Settings → Pages
3. Select your branch and folder
4. Your site will be available at `https://yourusername.github.io/repository-name`

### Deploy to Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Follow the prompts

## 💡 Tips for Best Results

1. **Use a Professional Email** - Use a professional email address
2. **Write a Strong Summary** - Keep it between 100-200 words
3. **List Relevant Skills** - Focus on skills relevant to your target job
4. **Quantify Achievements** - Use numbers in your experience descriptions
5. **Keep It Updated** - Regularly update your resume with new experiences
6. **Choose the Right Template** - Select a template that matches your industry

## 🐛 Troubleshooting

### PDF Not Downloading
- Make sure you have a stable internet connection (html2pdf.js loads from CDN)
- Try using a different browser
- Check browser console for errors

### Data Not Saving
- Check if localStorage is enabled in your browser
- Clear browser cache and try again
- Check browser console for errors

### Links Not Working
- Make sure URLs are valid (they'll auto-format with https://)
- URLs are validated when you leave the field (blur event)

## 📄 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 👨‍💻 Author

Built with ❤️ for creating professional resumes effortlessly.

---

**Note**: This is a client-side only application. All data is stored locally in your browser. No data is sent to any server.

