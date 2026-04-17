# 🛠️ Developer Guide & Advanced Tips

## Project Architecture

### Component Overview

```
Productivity Suite Extension
│
├── Service Worker (background.js)
│   ├── Context Menu Management
│   ├── Website Blocking Logic
│   └── Command Handlers
│
├── UI Components
│   ├── Popup (popup.html/js)
│   │   ├── Tab Navigation
│   │   ├── Session Management
│   │   └── Note Taking
│   │
│   ├── Options (options.html/js)
│   │   ├── Blocklist Management
│   │   └── Data Export
│   │
│   ├── New Tab (newtab.html/js)
│   │   ├── Clock Widget
│   │   ├── Notes Widget
│   │   └── Sessions Widget
│   │
│   └── Blocked Page (blocked.html)
│       └── Distraction-Free Message
│
├── Storage
│   ├── Local Storage (notes, sessions)
│   └── Sync Storage (blocklist)
│
└── Styling
    └── Global Styles (styles.css)
```

## Data Flow

### Session Save Flow
```
User Click → popup.js → chrome.tabs.query() → chrome.storage.local.set()
   ↓
Load Sessions → Display in UI
   ↓
User Restores → chrome.windows.create() → New window with tabs
```

### Website Blocking Flow
```
User Navigates → chrome.tabs.onUpdated listener
   ↓
Check blocked sites in chrome.storage.sync
   ↓
URL matches blocklist? → YES: Redirect to blocked.html
                    → NO: Allow navigation
```

### Note Taking Flow
```
User Types → Save button clicked
   ↓
Get existing notes from chrome.storage.local
   ↓
Append new note → Save to storage
   ↓
Load in popup and new tab page
```

## Code Patterns & Best Practices

### Storage Operations

**Safe Storage Read:**
```javascript
chrome.storage.local.get('notes', (data) => {
  try {
    if (chrome.runtime.lastError) {
      console.error('Error:', chrome.runtime.lastError);
      return;
    }
    const notes = data.notes || '';
    // Use notes here
  } catch (error) {
    console.error('Error reading storage:', error);
  }
});
```

**Safe Storage Write:**
```javascript
chrome.storage.local.set({ notes: newNote }, () => {
  if (chrome.runtime.lastError) {
    console.error('Error saving:', chrome.runtime.lastError);
    return;
  }
  // Success!
});
```

### Event Listeners

**Tab Update Listener:**
```javascript
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  try {
    // Only process loading state to reduce overhead
    if (changeInfo.status === 'loading' && tab.url) {
      // Your logic here
    }
  } catch (error) {
    console.error('Error in listener:', error);
  }
});
```

### Security: HTML Escaping

**Always escape user input:**
```javascript
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

// Usage
const safeName = escapeHtml(userInput);
element.textContent = safeName; // Safe!
```

## Debugging

### Popup Debugging

1. Right-click extension icon
2. Select "Inspect popup"
3. Use Console/Elements tabs
4. Check Network tab for API calls

### Service Worker Debugging

1. Go to `chrome://extensions/`
2. Find Productivity Suite
3. Click "service worker" link
4. View console logs and errors
5. Check "Background" in DevTools

### Content Script Debugging

1. Open page where blocking is tested
2. Open DevTools (F12)
3. Check Console for errors
4. Verify URL matching logic

### Storage Debugging

**Check what's stored:**
```javascript
// In DevTools console:
chrome.storage.local.get(null, console.log);
chrome.storage.sync.get(null, console.log);
```

**Clear storage for testing:**
```javascript
chrome.storage.local.clear();
chrome.storage.sync.clear();
```

## Performance Optimization

### Tips & Tricks

1. **Limit Storage Operations**
   - Batch multiple updates together
   - Avoid saving on every keystroke (use debounce)
   - Only read what you need

2. **Optimize Service Worker**
   - Remove unused listeners
   - Use event delegation
   - Avoid timers and setInterval

3. **Efficient DOM Updates**
   - Update innerHTML only when needed
   - Use textContent instead of innerHTML when possible
   - Cache DOM references

4. **CSS Optimization**
   - Use CSS variables for theme colors
   - Minimize animations
   - Use efficient selectors

### Example: Debounced Save

```javascript
let saveTimer;

function saveNotesDebounced(notes) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    chrome.storage.local.set({ notes });
  }, 1000); // Save 1 second after last keystroke
}

textarea.addEventListener('input', (e) => {
  saveNotesDebounced(e.target.value);
});
```

## Testing Scenarios

### Unit Testing Ideas

```javascript
// Test hostname validation
function validateHostname(hostname) {
  return /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(hostname);
}

console.assert(validateHostname('facebook.com') === true);
console.assert(validateHostname('mail.google.com') === true);
console.assert(validateHostname('invalid..com') === false);
```

### Integration Testing

**Test blocked site redirect:**
1. Add example.com to blocklist
2. Navigate to http://example.com
3. Verify redirected to chrome-extension://...
4. Verify blocked.html displayed

**Test session save/restore:**
1. Open 3 tabs with different URLs
2. Save as "Test Session"
3. Verify data in chrome.storage.local
4. Restore session
5. Verify new window has all 3 tabs

**Test data export:**
1. Create session, notes, blocked sites
2. Click export button
3. Verify file downloads
4. Check JSON structure
5. Verify all data present

## Common Issues & Solutions

### Issue: Service Worker Terminated
**Cause**: Service workers only run when needed
**Solution**: Design around event-based architecture

### Issue: Storage Quota Exceeded
**Cause**: Too much data stored
**Solution**: 
- Use chrome.storage.local for large data (5MB limit)
- Compress data before storing
- Implement data cleanup routine

### Issue: Blocked Sites Still Loading
**Cause**: Timing issue with onUpdated listener
**Solution**: 
- Ensure listener registered early
- Check URL matching logic
- Verify storage retrieval is working

### Issue: Notes Not Persisting
**Cause**: Using textContent instead of value
**Solution**: 
```javascript
// Wrong for textarea
element.textContent = notes;

// Correct for textarea
element.value = notes;
```

### Issue: Context Menu Not Appearing
**Cause**: Listener not registered
**Solution**: 
- Check background.js for chrome.contextMenus.create()
- Verify context is "page"
- Check for permission in manifest

## Future Enhancement Ideas

### Features to Consider

1. **Pomodoro Timer**
   - 25-min work + 5-min break cycle
   - Track sessions completed
   - Visual + audio notifications

2. **Advanced Analytics**
   - Track most productive hours
   - Website visit statistics
   - Block bypass attempts

3. **AI-Powered Recommendations**
   - Suggest blocklist additions
   - Predict optimal break times
   - Smart note categorization

4. **Multi-Profile Support**
   - Separate settings per profile
   - Work vs personal profiles
   - Share profiles across devices

5. **Mobile Companion App**
   - View notes on phone
   - Manage settings remotely
   - Receive notifications

6. **Cloud Backup**
   - Automatic daily backups
   - Version history
   - Cross-device restore

7. **Custom Themes**
   - Dark mode
   - Light mode
   - Custom color schemes

8. **Browser Sync**
   - Tab management across browsers
   - Settings sync
   - Cross-browser session restore

### Implementation Steps

For each feature:
1. Create feature branch
2. Implement functionality
3. Add tests
4. Update documentation
5. Get code review
6. Merge to main

## Version History

### v1.0.0 (Current)
- ✅ Tab session management
- ✅ Website blocker
- ✅ Note-taking
- ✅ New tab override
- ✅ Context menu
- ✅ Data export
- ✅ Keyboard shortcuts

### v1.1.0 (Planned)
- ⏳ Session scheduling
- ⏳ Recurring blocklist
- ⏳ Note categories
- ⏳ Advanced analytics

### v2.0.0 (Future)
- ⏳ Complete redesign
- ⏳ Mobile support
- ⏳ AI features

## Maintenance Checklist

### Weekly
- [ ] Review user feedback
- [ ] Check error logs
- [ ] Test all features
- [ ] Performance monitoring

### Monthly
- [ ] Update dependencies
- [ ] Security audit
- [ ] Feature planning
- [ ] Documentation review

### Quarterly
- [ ] Major version planning
- [ ] Architecture review
- [ ] User surveys
- [ ] Competitor analysis

## Resources & References

### Official Documentation
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Guide](https://developer.chrome.com/docs/extensions/mv3/)
- [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/storage/)
- [Chrome Runtime API](https://developer.chrome.com/docs/extensions/reference/runtime/)

### Best Practices
- [Security Guidelines](https://developer.chrome.com/docs/extensions/mv3/security/)
- [Performance Tips](https://developer.chrome.com/docs/extensions/mv3/#performance)
- [Content Scripts](https://developer.chrome.com/docs/extensions/mv3/content_scripts/)

### Community Resources
- [Stack Overflow Chrome Tags](https://stackoverflow.com/questions/tagged/google-chrome-extension)
- [Reddit r/javascript](https://reddit.com/r/javascript)
- [Chrome Extension Discord](https://discord.gg/...)

## Support & Contribution

### Getting Help
1. Check this guide first
2. Review issue tracker
3. Search Stack Overflow
4. Ask in community forums

### Contributing
1. Fork repository
2. Create feature branch
3. Make changes
4. Write tests
5. Submit PR
6. Respond to reviews

## License

MIT License - Open source and free to modify

---

**Happy Coding! 🚀**

For questions or issues, please refer to the main README.md or open an issue on GitHub.
