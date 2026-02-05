document.addEventListener('DOMContentLoaded', function() {
  const syncBtn = document.getElementById('syncBtn');
  const openTrackdBtn = document.getElementById('openTrackd');
  const statusEl = document.getElementById('status');
  const lastSyncEl = document.getElementById('lastSync');
  const countEl = document.getElementById('count');
  
  // Load last sync info
  chrome.storage.local.get(['lastSync', 'lastSyncCount'], function(result) {
    if (result.lastSync) {
      const date = new Date(result.lastSync);
      lastSyncEl.textContent = date.toLocaleString();
      countEl.textContent = result.lastSyncCount || 0;
    }
  });
  
  // Sync button click
  syncBtn.addEventListener('click', function() {
    syncBtn.disabled = true;
    statusEl.className = 'status';
    statusEl.textContent = 'Syncing...';
    
    // Get active tab
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const activeTab = tabs[0];
      
      // Check if we're on Canvas
      if (!activeTab.url.includes('canvas.ucdavis.edu')) {
        statusEl.className = 'status error';
        statusEl.textContent = 'Please open Canvas first!';
        syncBtn.disabled = false;
        return;
      }
      
      // Send message to content script
      chrome.tabs.sendMessage(activeTab.id, {action: 'syncNow'}, function(response) {
        syncBtn.disabled = false;
        
        if (chrome.runtime.lastError) {
          statusEl.className = 'status error';
          statusEl.textContent = 'Error: Reload Canvas page and try again';
          return;
        }
        
        if (response && response.success) {
          statusEl.className = 'status success';
          statusEl.textContent = `✓ Synced successfully!`;
          
          // Update stats
          chrome.storage.local.get(['lastSync', 'lastSyncCount'], function(result) {
            lastSyncEl.textContent = new Date().toLocaleString();
            countEl.textContent = result.lastSyncCount || 0;
          });
        } else {
          statusEl.className = 'status error';
          statusEl.textContent = 'Sync failed. Check Trackd is running.';
        }
      });
    });
  });
  
  // Open Trackd button
  openTrackdBtn.addEventListener('click', function() {
    chrome.tabs.create({url: 'http://localhost:3000'});
  });
});