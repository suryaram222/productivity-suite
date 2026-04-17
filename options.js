const input = document.querySelector('[data-testid="block-hostname-input"]');
const list = document.querySelector('[data-testid="blocked-sites-list"]');
const exportBtn = document.querySelector('[data-testid="export-data-btn"]');
const successMsg = document.getElementById('success-msg');

// Add site
document.querySelector('[data-testid="add-block-btn"]').addEventListener('click', () => {
  try {
    const site = input.value.trim();

    if (!site) {
      showAlert('Please enter a hostname', 'error');
      return;
    }

    // Basic validation
    if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(site)) {
      showAlert('Please enter a valid hostname (e.g., facebook.com)', 'error');
      return;
    }

    chrome.storage.sync.get('blockedSites', (data) => {
      try {
        const sites = data.blockedSites || [];
        
        // Check for duplicates
        if (sites.includes(site)) {
          showAlert('This site is already blocked', 'error');
          return;
        }

        sites.push(site);

        chrome.storage.sync.set({ blockedSites: sites }, () => {
          if (chrome.runtime.lastError) {
            console.error('Error adding blocked site:', chrome.runtime.lastError);
            showAlert('Error saving blocked site', 'error');
            return;
          }
          input.value = '';
          loadSites();
          showAlert(`${site} has been blocked`, 'success');
        });
      } catch (error) {
        console.error('Error in add site callback:', error);
        showAlert('Error adding site to blocklist', 'error');
      }
    });
  } catch (error) {
    console.error('Error adding blocked site:', error);
    showAlert('Error adding site to blocklist', 'error');
  }
});

// Load sites
function loadSites() {
  try {
    chrome.storage.sync.get('blockedSites', (data) => {
      list.innerHTML = "";

      const sites = data.blockedSites || [];

      if (sites.length === 0) {
        list.innerHTML = '<div class="empty-blocklist">No sites blocked yet</div>';
        return;
      }

      sites.forEach((site, index) => {
        const item = document.createElement('div');
        item.className = 'blocked-item fade-in';
        item.innerHTML = `
          <span class="blocked-site-name">${escapeHtml(site)}</span>
          <div class="blocked-item-actions">
            <button class="btn-remove" type="button">Remove</button>
          </div>
        `;

        const removeBtn = item.querySelector('.btn-remove');
        if (removeBtn) {
          removeBtn.addEventListener('click', () => {
            window.removeSite(site);
          });
        }

        list.appendChild(item);
      });
    });
  } catch (error) {
    console.error('Error loading blocked sites:', error);
    showAlert('Error loading blocked sites', 'error');
  }
}

// Remove site (globally scoped for onclick)
window.removeSite = function(site) {
  try {
    chrome.storage.sync.get('blockedSites', (data) => {
      const sites = data.blockedSites || [];
      const index = sites.indexOf(site);
      
      if (index > -1) {
        sites.splice(index, 1);
        
        chrome.storage.sync.set({ blockedSites: sites }, () => {
          if (chrome.runtime.lastError) {
            console.error('Error removing site:', chrome.runtime.lastError);
            return;
          }
          loadSites();
          showAlert(`${site} has been unblocked`, 'success');
        });
      }
    });
  } catch (error) {
    console.error('Error removing site:', error);
    showAlert('Error removing site from blocklist', 'error');
  }
};

// Export Data
exportBtn.addEventListener('click', () => {
  try {
    chrome.storage.local.get(null, (localData) => {
      try {
        chrome.storage.sync.get(null, (syncData) => {
          try {
            // Combine local and sync data
            const allData = {
              sessions: localData.sessions || {},
              notes: localData.notes || '',
              blockedSites: syncData.blockedSites || []
            };

            // Create blob and download
            const blob = new Blob([JSON.stringify(allData, null, 2)], { 
              type: "application/json" 
            });
            const url = URL.createObjectURL(blob);

            chrome.downloads.download({
              url: url,
              filename: "productivity_suite_export.json",
              saveAs: true
            }, (downloadId) => {
              if (chrome.runtime.lastError) {
                console.error('Download error:', chrome.runtime.lastError);
                showAlert('Error downloading file', 'error');
                return;
              }
              showAlert('Data exported successfully!', 'success');
            });
          } catch (error) {
            console.error('Error processing sync data:', error);
            showAlert('Error exporting data', 'error');
          }
        });
      } catch (error) {
        console.error('Error processing local data:', error);
        showAlert('Error exporting data', 'error');
      }
    });
  } catch (error) {
    console.error('Error exporting data:', error);
    showAlert('Error exporting data', 'error');
  }
});

// Show alert message
function showAlert(message, type = 'info') {
  const alertElement = successMsg;
  alertElement.textContent = message;
  alertElement.className = `alert-${type} show`;
  alertElement.style.display = 'block';
  
  setTimeout(() => {
    alertElement.style.display = 'none';
    alertElement.classList.remove('show');
  }, 3000);
}

// HTML escape function for security
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Load sites on page load
loadSites();

// Enter key support for input
input.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    document.querySelector('[data-testid="add-block-btn"]').click();
  }
});
