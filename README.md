# ⚡ Productivity Suite - Chrome Extension

A powerful, feature-rich Chrome extension built with Manifest V3 to boost your productivity and help you stay focused.

## 🌟 Features

### 📌 **Tab Session Management**
- 💾 Save all tabs from your current window as named sessions
- 🔄 Restore entire sessions with a single click
- 📂 Manage multiple sessions simultaneously

### 🚫 **Smart Website Blocker**
- 🛡️ Block distracting websites to maintain focus
- ⚙️ Easily configure your blocklist from the options page
- 🔄 Remove sites from blocklist anytime
- 📱 Works across all your devices (syncs with Chrome account)

### 📝 **Quick Note-Taking**
- 📄 Write and save notes directly from the popup
- 💾 Notes sync across your devices
- 🔗 Add page URLs to notes from context menu
- ⏰ Timestamps for context menu saves

### 🏠 **Custom New Tab Page**
- 🕐 Beautiful clock and date display
- 📊 Quick access to your notes and sessions
- 🎨 Modern, responsive design
- 📱 Mobile-friendly interface

### 🎯 **Keyboard Shortcuts**
- `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac) - Open popup
- `Ctrl+Shift+S` (or `Cmd+Shift+S` on Mac) - Save current session

### 📥 **Data Export**
- 💾 Export all your data (notes, sessions, blocklist) as JSON
- 🔄 Easy backup and migration
- 🛡️ Keep your data safe

## 📋 Requirements

- **Chrome Version**: 88 or higher
- **Manifest Version**: 3

## 🚀 Installation

### Method 1: Load Unpacked (Development)

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **Load unpacked**
5. Select the `productivity-suite` folder
6. The extension will now appear in your extensions list!

### Method 2: Package as CRX (Distribution)

```bash
# Build the extension
npm run build

# Package as CRX
# Use Chrome's built-in packaging or third-party tools
```

## 💻 Development Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Chrome browser

### Installation

```bash
# Install dependencies
npm install

# Start development (watch mode)
npm run dev

# Build for production
npm run build
```

### Project Structure

```
productivity-suite/
├── manifest.json          # Extension manifest (Manifest V3)
├── background.js          # Service worker
├── popup.html            # Popup UI
├── popup.js              # Popup logic
├── options.html          # Options page
├── options.js            # Options logic
├── newtab.html           # New tab page
├── newtab.js             # New tab logic
├── blocked.html          # Blocked page
├── styles.css            # Global styles
├── package.json          # Dependencies
├── webpack.config.js     # Build configuration
└── README.md            # This file
```

## 🎨 UI/UX Features

- **Modern Design**: Beautiful gradient backgrounds and smooth animations
- **Responsive Layout**: Works on desktop and mobile devices
- **Dark Mode Ready**: Colors optimized for both light and dark themes
- **Accessibility**: Semantic HTML and proper contrast ratios
- **Smooth Animations**: Fade-in effects and hover transitions

## 🔐 Security Features

- **XSS Protection**: HTML escaping for all user input
- **Minimal Permissions**: Only requests necessary Chrome APIs
- **Secure Storage**: Uses Chrome's built-in storage APIs
- **URL Validation**: Validates hostnames before blocking
- **Content Security**: No eval() or unsafe scripting practices

## 🔌 Chrome APIs Used

- ✅ `chrome.storage.local` - Local data storage
- ✅ `chrome.storage.sync` - Cloud-synced settings
- ✅ `chrome.tabs` - Tab management
- ✅ `chrome.windows` - Window management
- ✅ `chrome.contextMenus` - Right-click context menu
- ✅ `chrome.commands` - Keyboard shortcuts
- ✅ `chrome.downloads` - File downloads
- ✅ `chrome.runtime` - Extension messaging

## 📊 Data Storage

### Local Storage (`chrome.storage.local`)
- **Sessions**: Saved tab sessions with URLs
- **Notes**: User's quick notes

### Sync Storage (`chrome.storage.sync`)
- **Blocked Sites**: Website blocklist (syncs across devices)

## 🧪 Testing

### Manual Testing Checklist

- [ ] Save and restore tab sessions
- [ ] Add/remove sites from blocklist
- [ ] Verify blocked sites display blocked page
- [ ] Test note-taking and persistence
- [ ] Check new tab page displays correctly
- [ ] Test keyboard shortcuts
- [ ] Right-click context menu works
- [ ] Data export downloads correctly
- [ ] Settings sync across devices

### Browser DevTools

**Debug Popup:**
- Right-click extension icon → "Inspect popup"

**Debug Service Worker:**
- `chrome://extensions/` → Find extension → Click "service worker" link

**Debug Content Scripts:**
- Open page DevTools (F12) → Inspect content script console

## 📱 Platform Support

- ✅ Chrome/Chromium (88+)
- ✅ Edge (88+)
- ✅ Brave Browser
- ✅ Opera
- ⚠️ Firefox (requires MV2-to-MV3 adaptation)

## 🐛 Troubleshooting

### Extension Not Loading
- Ensure Manifest V3 is being used
- Check for syntax errors in `manifest.json`
- Verify all file paths are correct

### Blocked Sites Not Working
- Verify hostname format (e.g., `facebook.com`, not `http://facebook.com`)
- Check that domains are correctly added to blocklist
- Clear browser cache and reload extension

### Settings Not Syncing
- Verify you're logged into Chrome with same account
- Check `chrome.storage.sync` in DevTools
- Ensure sync is enabled in Chrome settings

### Popup Won't Open
- Try `chrome://extensions` → Reload extension
- Check service worker logs for errors
- Restart browser

## 📚 API Limits

- **Local Storage**: 5MB per extension
- **Sync Storage**: 100KB per extension
- **Context Menu Items**: Multiple items (add with caution)
- **Service Worker**: Terminates after 5 minutes of inactivity

## 🎓 Learning Resources

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration](https://developer.chrome.com/docs/extensions/mv3/)
- [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/storage/)
- [Service Workers](https://developer.chrome.com/docs/extensions/mv3/service_workers/)

## 📝 License

MIT License - Feel free to use, modify, and distribute

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 🎯 Future Enhancements

- [ ] Pomodoro timer widget
- [ ] Focus mode with app blocking
- [ ] Daily productivity stats
- [ ] Habit tracker
- [ ] Cloud backup
- [ ] Custom themes
- [ ] Firefox support
- [ ] Settings import/export

## 💬 Support

Found a bug or have a feature request? 
- Check existing issues first
- Create a new issue with detailed description
- Include Chrome version and steps to reproduce

## ✨ Credits

Built with ❤️ for productivity enthusiasts everywhere.

---

**Stay Focused. Stay Productive. 🚀**
