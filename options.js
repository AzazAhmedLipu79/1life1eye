// Options page JavaScript for 1Life1Eye Extension

// Default settings (mirrored from bg.js)
const DEFAULT_SETTINGS = {
  intervals: {
    rule20Min: 20,
    blinkMin: 15,
    nearFarSeqMin: [120, 180, 120],
    motionsSeqMin: [120, 60, 120, 120],
    palmingMin: 240
  },
  cssFilter: {
    enabled: true,
    brightness: 90,
    contrast: 90,
    sepia: 30,
    hue: 10,
    saturation: 85
  },
  siteExceptions: [],
  sound: { enabled: true, volume: 0.5 }
};

let currentSettings = DEFAULT_SETTINGS;
let currentState = {};

// Initialize options page
document.addEventListener('DOMContentLoaded', async () => {
  await loadSettings();
  await loadState();
  setupEventListeners();
  updateDashboard();
  
  // Refresh dashboard every 30 seconds
  setInterval(updateDashboard, 30000);
});

// Load settings from storage
async function loadSettings() {
  const result = await chrome.storage.local.get(['settings']);
  currentSettings = result.settings || DEFAULT_SETTINGS;
  populateForm();
}

// Load state from storage
async function loadState() {
  const result = await chrome.storage.local.get(['state']);
  currentState = result.state || {};
}

// Populate form with current settings
function populateForm() {
  // Schedule intervals
  document.getElementById('rule20').value = currentSettings.intervals.rule20Min;
  document.getElementById('rule20-value').textContent = currentSettings.intervals.rule20Min;
  
  document.getElementById('blink').value = currentSettings.intervals.blinkMin;
  document.getElementById('blink-value').textContent = currentSettings.intervals.blinkMin;
  
  document.getElementById('palming').value = currentSettings.intervals.palmingMin;
  document.getElementById('palming-value').textContent = currentSettings.intervals.palmingMin;
  
  // Near-far sequence
  for (let i = 0; i < currentSettings.intervals.nearFarSeqMin.length; i++) {
    document.getElementById(`nearfar-${i + 1}`).value = currentSettings.intervals.nearFarSeqMin[i];
  }
  
  // Motions sequence
  for (let i = 0; i < currentSettings.intervals.motionsSeqMin.length; i++) {
    document.getElementById(`motions-${i + 1}`).value = currentSettings.intervals.motionsSeqMin[i];
  }
  
  // Sound settings
  document.getElementById('sound-enabled').checked = currentSettings.sound.enabled;
  document.getElementById('sound-volume').value = Math.round(currentSettings.sound.volume * 100);
  document.getElementById('sound-volume-value').textContent = Math.round(currentSettings.sound.volume * 100);
  
  // CSS filter settings
  document.getElementById('filter-enabled').checked = currentSettings.cssFilter.enabled;
  document.getElementById('brightness').value = currentSettings.cssFilter.brightness;
  document.getElementById('brightness-value').textContent = currentSettings.cssFilter.brightness;
  document.getElementById('contrast').value = currentSettings.cssFilter.contrast;
  document.getElementById('contrast-value').textContent = currentSettings.cssFilter.contrast;
  document.getElementById('sepia').value = currentSettings.cssFilter.sepia;
  document.getElementById('sepia-value').textContent = currentSettings.cssFilter.sepia;
  document.getElementById('hue').value = currentSettings.cssFilter.hue;
  document.getElementById('hue-value').textContent = currentSettings.cssFilter.hue;
  document.getElementById('saturation').value = currentSettings.cssFilter.saturation;
  document.getElementById('saturation-value').textContent = currentSettings.cssFilter.saturation;
  
  // Site exceptions
  updateSiteList();
}

// Setup event listeners
function setupEventListeners() {
  // Slider value updates
  const sliders = document.querySelectorAll('input[type="range"]');
  sliders.forEach(slider => {
    slider.addEventListener('input', (e) => {
      const valueSpan = document.getElementById(e.target.id + '-value');
      if (valueSpan) {
        valueSpan.textContent = e.target.value;
      }
    });
  });
  
  // Save settings button
  document.getElementById('save-settings').addEventListener('click', saveSettings);
  
  // Reset settings button
  document.getElementById('reset-settings').addEventListener('click', resetSettings);
  
  // Add site button
  document.getElementById('add-site').addEventListener('click', addSite);
  
  // Disable current site button
  document.getElementById('disable-current').addEventListener('click', disableCurrentSite);
  
  // Site input enter key
  document.getElementById('site-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addSite();
    }
  });
}

// Save settings to storage
async function saveSettings() {
  const newSettings = {
    intervals: {
      rule20Min: parseInt(document.getElementById('rule20').value),
      blinkMin: parseInt(document.getElementById('blink').value),
      nearFarSeqMin: [
        parseInt(document.getElementById('nearfar-1').value),
        parseInt(document.getElementById('nearfar-2').value),
        parseInt(document.getElementById('nearfar-3').value)
      ],
      motionsSeqMin: [
        parseInt(document.getElementById('motions-1').value),
        parseInt(document.getElementById('motions-2').value),
        parseInt(document.getElementById('motions-3').value),
        parseInt(document.getElementById('motions-4').value)
      ],
      palmingMin: parseInt(document.getElementById('palming').value)
    },
    cssFilter: {
      enabled: document.getElementById('filter-enabled').checked,
      brightness: parseInt(document.getElementById('brightness').value),
      contrast: parseInt(document.getElementById('contrast').value),
      sepia: parseInt(document.getElementById('sepia').value),
      hue: parseInt(document.getElementById('hue').value),
      saturation: parseInt(document.getElementById('saturation').value)
    },
    siteExceptions: currentSettings.siteExceptions,
    sound: {
      enabled: document.getElementById('sound-enabled').checked,
      volume: parseInt(document.getElementById('sound-volume').value) / 100
    }
  };
  
  await chrome.storage.local.set({ settings: newSettings });
  currentSettings = newSettings;
  
  // Show save confirmation
  const saveButton = document.getElementById('save-settings');
  const originalText = saveButton.textContent;
  saveButton.textContent = '✅ Saved!';
  saveButton.style.backgroundColor = '#22c55e';
  
  setTimeout(() => {
    saveButton.textContent = originalText;
    saveButton.style.backgroundColor = '';
  }, 2000);
}

// Reset settings to defaults
async function resetSettings() {
  if (confirm('Reset all settings to defaults? This cannot be undone.')) {
    currentSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    await chrome.storage.local.set({ settings: currentSettings });
    populateForm();
    
    // Show reset confirmation
    const resetButton = document.getElementById('reset-settings');
    const originalText = resetButton.textContent;
    resetButton.textContent = '✅ Reset!';
    resetButton.style.backgroundColor = '#22c55e';
    
    setTimeout(() => {
      resetButton.textContent = originalText;
      resetButton.style.backgroundColor = '';
    }, 2000);
  }
}

// Add site to exceptions
function addSite() {
  const input = document.getElementById('site-input');
  const site = input.value.trim().toLowerCase();
  
  if (site && !currentSettings.siteExceptions.includes(site)) {
    currentSettings.siteExceptions.push(site);
    input.value = '';
    updateSiteList();
  }
}

// Disable current site
async function disableCurrentSite() {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0] && tabs[0].url) {
      const hostname = new URL(tabs[0].url).hostname;
      if (hostname && !currentSettings.siteExceptions.includes(hostname)) {
        currentSettings.siteExceptions.push(hostname);
        updateSiteList();
        
        // Show confirmation
        const button = document.getElementById('disable-current');
        const originalText = button.textContent;
        button.textContent = `✅ Disabled on ${hostname}`;
        
        setTimeout(() => {
          button.textContent = originalText;
        }, 3000);
      }
    }
  } catch (error) {
    console.log('Could not get current tab:', error);
  }
}

// Update site exceptions list
function updateSiteList() {
  const siteList = document.getElementById('site-list');
  siteList.innerHTML = '';
  
  currentSettings.siteExceptions.forEach(site => {
    const siteItem = document.createElement('div');
    siteItem.className = 'site-item';
    siteItem.innerHTML = `
      <span class="site-name">${site}</span>
      <button class="remove-site" data-site="${site}">Remove</button>
    `;
    siteList.appendChild(siteItem);
  });
  
  // Add event listeners for remove buttons
  siteList.querySelectorAll('.remove-site').forEach(button => {
    button.addEventListener('click', (e) => {
      const site = e.target.dataset.site;
      currentSettings.siteExceptions = currentSettings.siteExceptions.filter(s => s !== site);
      updateSiteList();
    });
  });
}

// Update dashboard with current stats
async function updateDashboard() {
  await loadState();
  
  const now = Date.now();
  const schedules = ['rule20', 'nearfar', 'motions', 'blink', 'palming'];
  
  schedules.forEach(schedule => {
    // Update counts
    const countElement = document.getElementById(`${schedule}-count`);
    if (countElement) {
      countElement.textContent = currentState.counts?.[schedule] || 0;
    }
    
    // Update next due time
    const nextElement = document.getElementById(`${schedule}-next`);
    if (nextElement && currentState.due?.[schedule]) {
      const dueTime = currentState.due[schedule];
      if (dueTime > now) {
        const minutesLeft = Math.ceil((dueTime - now) / 60000);
        nextElement.textContent = `Next: ${minutesLeft}m`;
      } else {
        nextElement.textContent = 'Next: Due now!';
        nextElement.style.color = '#ef4444';
      }
    }
  });
}