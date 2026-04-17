// Update time and date display
function updateTime() {
  const now = new Date();
  
  // Clock
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('clock').textContent = `${hours}:${minutes}`;
  
  // Date
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const dateStr = now.toLocaleDateString('en-US', options);
  document.getElementById('date').textContent = dateStr;
  
  // Greeting
  const hour = now.getHours();
  let greeting = '';
  if (hour < 12) {
    greeting = 'Good morning! 🌅';
  } else if (hour < 18) {
    greeting = 'Good afternoon! ☀️';
  } else {
    greeting = 'Good evening! 🌙';
  }
  document.getElementById('greeting').textContent = greeting;
}

// Update time immediately and then every minute
updateTime();
setInterval(updateTime, 60000);

// Load notes and sessions
chrome.storage.local.get(['notes', 'sessions'], (data) => {
  try {
    const notesContainer = document.querySelector('[data-testid="widget-notes"]');
    const sessionsContainer = document.querySelector('[data-testid="widget-sessions"]');
    const notes = typeof data.notes === 'string' ? data.notes.trim() : '';
    const sessions = data.sessions || {};
    const sessionNames = Object.keys(sessions);

    const notesCount = document.getElementById('notes-count');
    const sessionsCount = document.getElementById('sessions-count');

    if (notesCount) {
      notesCount.textContent = notes ? '1' : '0';
    }

    if (sessionsCount) {
      sessionsCount.textContent = String(sessionNames.length);
    }

    if (notes) {
      const notesDiv = document.createElement('div');
      notesDiv.className = 'notes-widget-content fade-in';
      notesDiv.textContent = notes;
      notesContainer.innerHTML = '';
      notesContainer.appendChild(notesDiv);
    } else {
      notesContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📭</div>
          No notes yet. Create one from the popup!
        </div>
      `;
    }

    if (sessionNames.length === 0) {
      sessionsContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📂</div>
          No sessions saved yet. Save one from the popup!
        </div>
      `;
      return;
    }

    sessionsContainer.innerHTML = '';

    for (let name of sessionNames) {
      const sessionUrls = sessions[name];
      const tabCount = sessionUrls.length;

      const sessionDiv = document.createElement('div');
      sessionDiv.className = 'widget-item fade-in';

      const preview = sessionUrls.slice(0, 2).map(url => {
        try {
          const urlObj = new URL(url);
          return urlObj.hostname;
        } catch (e) {
          return url;
        }
      }).join(', ');

      const moreCount = tabCount > 2 ? ` +${tabCount - 2} more` : '';

      sessionDiv.innerHTML = `
        <div>
          <div class="widget-item-name">
            ${escapeHtml(name)}
            <span class="widget-item-count">${tabCount}</span>
          </div>
          <div class="widget-item-preview">${escapeHtml(preview)}${moreCount}</div>
        </div>
        <button class="session-btn" type="button">Open</button>
      `;

      const openBtn = sessionDiv.querySelector('.session-btn');
      if (openBtn) {
        openBtn.addEventListener('click', (event) => {
          window.restoreSession(name, event);
        });
      }

      sessionsContainer.appendChild(sessionDiv);
    }
  } catch (error) {
    console.error('Error loading dashboard data:', error);
  }
});

// Restore session (globally scoped)
window.restoreSession = function(name, event) {
  try {
    event.preventDefault();
    event.stopPropagation();
    
    chrome.storage.local.get('sessions', (data) => {
      const sessions = data.sessions || {};
      const urls = sessions[name];
      
      if (urls && urls.length > 0) {
        chrome.windows.create({
          url: urls
        }, () => {
          if (chrome.runtime.lastError) {
            console.error('Error restoring session:', chrome.runtime.lastError);
          }
        });
      }
    });
  } catch (error) {
    console.error('Error restoring session:', error);
  }
};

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
