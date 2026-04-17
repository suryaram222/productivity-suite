const notesTextarea = document.querySelector('[data-testid="notes-textarea"]');
const saveNotesBtn = document.querySelector('[data-testid="save-notes-btn"]');
const saveSessionBtn = document.querySelector('[data-testid="save-session-btn"]');
const openOptionsBtn = document.querySelector('[data-testid="open-options-btn"]');
const sessionsList = document.querySelector('[data-testid="sessions-list"]');

// Tab Navigation
document.querySelectorAll('.nav-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const tabName = tab.getAttribute('data-tab');

    document.querySelectorAll('.section-content').forEach((section) => {
      section.classList.remove('active');
    });

    const selectedSection = document.getElementById(tabName);
    if (selectedSection) {
      selectedSection.classList.add('active');
    }

    document.querySelectorAll('.nav-tab').forEach((t) => {
      t.classList.remove('active');
    });
    tab.classList.add('active');
  });
});

// Save Notes
if (saveNotesBtn && notesTextarea) {
  saveNotesBtn.addEventListener('click', () => {
  try {
    const notes = notesTextarea.value;
    chrome.storage.local.set({ notes }, () => {
      if (chrome.runtime.lastError) {
        console.error('Error saving notes:', chrome.runtime.lastError);
        showNotification('Could not save notes', 'error');
        return;
      }
      showNotification('Notes saved!', 'success');
    });
  } catch (error) {
    console.error('Error saving notes:', error);
    showNotification('Could not save notes', 'error');
  }
  });
}

// Load Notes
chrome.storage.local.get('notes', (data) => {
  try {
    if (notesTextarea && data.notes) {
      notesTextarea.value = data.notes;
    }
  } catch (error) {
    console.error('Error loading notes:', error);
  }
});

// Save Session
if (saveSessionBtn) {
  saveSessionBtn.addEventListener('click', async () => {
  try {
    const sessionName = prompt("Enter a name for this session:");
    
    if (!sessionName || sessionName.trim() === '') {
      return;
    }

    const tabs = await chrome.tabs.query({ currentWindow: true });
    const urls = tabs.map(tab => tab.url);

    chrome.storage.local.get('sessions', (data) => {
      try {
        const sessions = data.sessions || {};
        sessions[sessionName] = urls;

        chrome.storage.local.set({ sessions }, () => {
          if (chrome.runtime.lastError) {
            console.error('Error saving session:', chrome.runtime.lastError);
            showNotification('Could not save session', 'error');
            return;
          }
          showNotification(`Session "${sessionName}" saved!`, 'success');
          loadSessions();
        });
      } catch (error) {
        console.error('Error in save session callback:', error);
      }
    });
  } catch (error) {
    console.error('Error saving session:', error);
    showNotification('Could not save session', 'error');
  }
  });
}

// Load Sessions
function loadSessions() {
  try {
    chrome.storage.local.get('sessions', (data) => {
      if (!sessionsList) {
        return;
      }

      sessionsList.innerHTML = "";

      const sessions = data.sessions || {};

      if (Object.keys(sessions).length === 0) {
        sessionsList.innerHTML = `<div class="empty-state">
          <div style="font-size: 24px; margin-bottom: 8px;">📂</div>
          <p>No saved sessions yet</p>
        </div>`;
        return;
      }

      for (let name in sessions) {
        const li = document.createElement('div');
        li.className = 'session-item fade-in';
        
        const tabCount = sessions[name].length;
        li.innerHTML = `
          <div>
            <div class="session-name">${escapeHtml(name)}</div>
            <div class="session-count">${tabCount} tab${tabCount !== 1 ? 's' : ''}</div>
          </div>
          <div class="session-actions">
            <button class="btn-primary btn-small" type="button" data-testid="restore-session-${escapeHtml(name)}">Restore</button>
            <button class="btn-secondary btn-small" type="button">Delete</button>
          </div>
        `;

        const [restoreBtn, deleteBtn] = li.querySelectorAll('button');

        restoreBtn.addEventListener('click', () => {
          try {
            chrome.windows.create({
              url: sessions[name]
            }, () => {
              if (chrome.runtime.lastError) {
                console.error('Error restoring session:', chrome.runtime.lastError);
                return;
              }
              showNotification(`Session "${name}" restored!`, 'success');
            });
          } catch (error) {
            console.error('Error restoring session:', error);
          }
        });

        deleteBtn.addEventListener('click', () => {
          window.deleteSession(name);
        });

        sessionsList.appendChild(li);
      }
    });
  } catch (error) {
    console.error('Error loading sessions:', error);
  }
}

// Delete Session (globally scoped for onclick)
window.deleteSession = function(name) {
  try {
    chrome.storage.local.get('sessions', (data) => {
      const sessions = data.sessions || {};
      delete sessions[name];
      
      chrome.storage.local.set({ sessions }, () => {
        if (chrome.runtime.lastError) {
          console.error('Error deleting session:', chrome.runtime.lastError);
          return;
        }
        loadSessions();
      });
    });
  } catch (error) {
    console.error('Error deleting session:', error);
  }
};

// Open options
if (openOptionsBtn) {
  openOptionsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
}

// Notification function
function showNotification(message, type = 'info') {
  const existingToast = document.getElementById('popup-toast');
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement('div');
  toast.id = 'popup-toast';
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.left = '50%';
  toast.style.bottom = '10px';
  toast.style.transform = 'translateX(-50%)';
  toast.style.padding = '6px 10px';
  toast.style.borderRadius = '6px';
  toast.style.fontSize = '11px';
  toast.style.zIndex = '9999';
  toast.style.color = '#fff';
  toast.style.background = type === 'error' ? '#dc2626' : '#16a34a';
  toast.style.boxShadow = '0 2px 8px rgba(0,0,0,0.2)';
  document.body.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) {
      toast.remove();
    }
  }, 1800);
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
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

// Load sessions on popup open
loadSessions();
