console.log('Trackd extension active on Canvas');

// Extract assignments from Canvas page
function extractAssignments() {
  console.log('Extracting assignments from Canvas...');
  
  const assignments = [];
  
  // Get course name from page header
  const courseNameEl = document.querySelector('h1.screenreader-only') || 
                       document.querySelector('.context_name') ||
                       document.querySelector('h1');
  const courseName = courseNameEl ? courseNameEl.textContent.trim() : 'Unknown Course';
  
  // Find all assignment rows
  const assignmentRows = document.querySelectorAll('.ig-row[data-item-id]');
  
  console.log(`Found ${assignmentRows.length} assignment rows`);
  
  assignmentRows.forEach((row, index) => {
    try {
      // Get title
      const titleEl = row.querySelector('.ig-title');
      if (!titleEl) return;
      
      const title = titleEl.textContent.trim();
      const url = titleEl.href || window.location.href;
      
      // Get due date from the details section
      const detailsEl = row.querySelector('.ig-details');
      let dueDate = null;
      
      if (detailsEl) {
        // Try to find date in text content
        const detailsText = detailsEl.textContent;
        
        // Look for patterns like "Due 3 Feb at 23:59" or "Feb 4 at 18:00"
        const dateMatch = detailsText.match(/(?:Due\s+)?(\d+)\s+(\w+)\s+at\s+(\d+:\d+)/i);
        
        if (dateMatch) {
          const day = dateMatch[1];
          const month = dateMatch[2];
          const time = dateMatch[3];
          
          // Convert to ISO format (assuming 2026)
          const monthMap = {
            'jan': '01', 'feb': '02', 'mar': '03', 'apr': '04',
            'may': '05', 'jun': '06', 'jul': '07', 'aug': '08',
            'sep': '09', 'oct': '10', 'nov': '11', 'dec': '12'
          };
          
          const monthNum = monthMap[month.toLowerCase().slice(0, 3)] || '01';
          dueDate = `2026-${monthNum}-${day.padStart(2, '0')}T${time}:00`;
        }
      }
      
      // Only add if we have a due date
      if (title && dueDate) {
        assignments.push({
          id: `canvas-${row.dataset.itemId || index}`,
          title: title,
          dueDate: dueDate,
          url: url,
          courseName: courseName
        });
      }
      
    } catch (error) {
      console.error('Error extracting assignment:', error);
    }
  });
  
  console.log(`Successfully extracted ${assignments.length} assignments`);
  return assignments;
}

// Function to send data to Trackd backend
async function syncToTrackd(assignments) {
  try {
    const response = await fetch('http://localhost:3000/api/receive-assignments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        assignments: assignments,
        source: 'chrome-extension',
        timestamp: new Date().toISOString()
      })
    });
    
    const result = await response.json();
    console.log('Sync result:', result);
    
    // Store last sync time
    chrome.storage.local.set({
      lastSync: new Date().toISOString(),
      lastSyncCount: assignments.length
    });
    
    return result;
  } catch (error) {
    console.error('Failed to sync to Trackd:', error);
    return { error: error.message };
  }
}

// Auto-sync when page loads
setTimeout(() => {
  const assignments = extractAssignments();
  
  if (assignments.length > 0) {
    console.log('Auto-syncing assignments to Trackd...');
    syncToTrackd(assignments);
  } else {
    console.log('No assignments found to sync');
  }
}, 2000); // Wait 2 seconds for page to fully load

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractAssignments') {
    const assignments = extractAssignments();
    sendResponse({ assignments: assignments });
  } else if (request.action === 'syncNow') {
    const assignments = extractAssignments();
    syncToTrackd(assignments).then(result => {
      sendResponse(result);
    });
    return true; // Keep channel open for async response
  }
});