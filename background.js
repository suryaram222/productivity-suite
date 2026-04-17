// Context Menu - Create context menu item on extension install
chrome.runtime.onInstalled.addListener(() => {
  try {
    chrome.contextMenus.create({
      id: "saveToNotes",
      title: "📌 Add this page to notes",
      contexts: ["page"]
    });
  } catch (error) {
    console.error('Error creating context menu:', error);
  }
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  try {
    if (info.menuItemId === "saveToNotes") {
      chrome.storage.local.get('notes', (data) => {
        try {
          const notes = data.notes || "";
          const timestamp = new Date().toLocaleString();
          const newNote = notes + `\n\n📌 ${tab.title}\n🔗 ${tab.url}\n⏰ ${timestamp}`;

          chrome.storage.local.set({ notes }, () => {
            if (chrome.runtime.lastError) {
              console.error('Error saving note:', chrome.runtime.lastError);
            }
          });
        } catch (error) {
          console.error('Error in context menu callback:', error);
        }
      });
    }
  } catch (error) {
    console.error('Error handling context menu click:', error);
  }
});

// Handle keyboard commands
chrome.commands.onCommand.addListener((command) => {
  try {
    if (command === "save-session") {
      // Open popup or show notification
      chrome.action.openPopup();
    }
  } catch (error) {
    console.error('Error handling command:', error);
  }
});

// Block websites - Enhanced with better error handling
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  try {
    // Check if page is still loading
    if (changeInfo.status === "loading" && tab.url) {
      chrome.storage.sync.get('blockedSites', (data) => {
        try {
          const blocked = data.blockedSites || [];

          // Check if current tab URL matches any blocked site
          const isBlocked = blocked.some(site => {
            try {
              const tabUrl = new URL(tab.url);
              // Match both with and without www
              return tabUrl.hostname.includes(site) || 
                     tabUrl.hostname.replace('www.', '') === site.replace('www.', '');
            } catch (e) {
              // Invalid URL, skip
              return false;
            }
          });

          if (isBlocked) {
            chrome.tabs.update(tabId, {
              url: chrome.runtime.getURL("blocked.html")
            });
          }
        } catch (error) {
          console.error('Error checking blocked sites:', error);
        }
      });
    }
  } catch (error) {
    console.error('Error in tabs.onUpdated listener:', error);
  }
});

// Optional: Log when extension is loaded
console.log('Productivity Suite extension loaded successfully');
