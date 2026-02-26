// Service Worker for 1Life1Eye Extension
// Handles scheduling, badge updates, context menu, and audio triggers

// Default settings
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

const DEFAULT_STATE = {
  due: {},
  idx: { nearfar: 0, motions: 0 },
  counts: { rule20: 0, nearfar: 0, motions: 0, blink: 0, palming: 0 },
  lastShown: {}
};

// Schedule names and their badge codes
const SCHEDULES = {
  rule20: { code: '20', color: '#22c55e' },
  nearfar: { code: 'NF', color: '#f59e0b' },
  motions: { code: 'UD', color: '#3b82f6' },
  blink: { code: 'BL', color: '#8b5cf6' },
  palming: { code: 'PL', color: '#14b8a6' }
};

let currentDueEvent = null;
let settings = DEFAULT_SETTINGS;
let state = DEFAULT_STATE;

// Initialize extension
chrome.runtime.onInstalled.addListener(async () => {
  console.log('1Life1Eye extension installed');
  await initializeSettings();
  await setupContextMenu();
  await scheduleAllEvents();
  startTicker();
});

chrome.runtime.onStartup.addListener(async () => {
  console.log('1Life1Eye extension started');
  await loadSettings();
  await setupContextMenu();
  startTicker();
});

// Initialize settings and state
async function initializeSettings() {
  const stored = await chrome.storage.local.get(['settings', 'state']);
  settings = stored.settings || DEFAULT_SETTINGS;
  state = stored.state || DEFAULT_STATE;
  
  // Save defaults if not exist
  if (!stored.settings || !stored.state) {
    await chrome.storage.local.set({ settings, state });
  }
}

// Load settings from storage
async function loadSettings() {
  const stored = await chrome.storage.local.get(['settings', 'state']);
  settings = stored.settings || DEFAULT_SETTINGS;
  state = stored.state || DEFAULT_STATE;
}

// Save state to storage
async function saveState() {
  await chrome.storage.local.set({ state });
}

// Setup context menu
async function setupContextMenu() {
  chrome.contextMenus.removeAll();
  chrome.contextMenus.create({
    id: 'snooze',
    title: 'Snooze 5 minutes',
    contexts: ['action']
  });
}

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId === 'snooze' && currentDueEvent) {
    await snoozeEvent(currentDueEvent, 5);
  }
});

// Handle action icon clicks
chrome.action.onClicked.addListener(async () => {
  if (currentDueEvent) {
    await markEventDone(currentDueEvent);
  } else {
    // If no current event, mark the nearest upcoming as done
    const nearestEvent = findNearestEvent();
    if (nearestEvent) {
      await markEventDone(nearestEvent);
    }
  }
});

// Start the main ticker (every 30 seconds)
function startTicker() {
  chrome.alarms.create('ticker', { periodInMinutes: 0.5 });
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'ticker') {
    await loadSettings();
    await checkDueEvents();
    await updateBadge();
  }
});

// Schedule all events based on current settings
async function scheduleAllEvents() {
  const now = Date.now();
  
  // Initialize due times if not set
  if (!state.due.rule20) {
    state.due.rule20 = now + (settings.intervals.rule20Min * 60000);
  }
  if (!state.due.blink) {
    state.due.blink = now + (settings.intervals.blinkMin * 60000);
  }
  if (!state.due.palming) {
    state.due.palming = now + (settings.intervals.palmingMin * 60000);
  }
  if (!state.due.nearfar) {
    const interval = settings.intervals.nearFarSeqMin[state.idx.nearfar || 0];
    state.due.nearfar = now + (interval * 60000);
  }
  if (!state.due.motions) {
    const interval = settings.intervals.motionsSeqMin[state.idx.motions || 0];
    state.due.motions = now + (interval * 60000);
  }
  
  await saveState();
}

// Check for due events
async function checkDueEvents() {
  const now = Date.now();
  currentDueEvent = null;
  
  // Find the earliest due event
  let earliestTime = Infinity;
  let earliestEvent = null;
  
  for (const [eventName, dueTime] of Object.entries(state.due)) {
    if (dueTime <= now && dueTime < earliestTime) {
      earliestTime = dueTime;
      earliestEvent = eventName;
    }
  }
  
  if (earliestEvent) {
    // Prevent spam - don't show same event more than once in 30s
    const lastShown = state.lastShown[earliestEvent] || 0;
    if (now - lastShown > 30000) {
      currentDueEvent = earliestEvent;
      await showEventReminder(earliestEvent);
      state.lastShown[earliestEvent] = now;
      await saveState();
    }
  }
}

// Show event reminder (sound + overlay)
async function showEventReminder(eventName) {
  // Play sound if enabled
  if (settings.sound.enabled) {
    await playSound();
  }
  
  // Show overlay on active tab
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tabs[0]) {
    await showOverlay(tabs[0].id, eventName);
  }
}

// Play sound using offscreen document
async function playSound() {
  try {
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'Play gentle reminder chime'
    });
    
    chrome.runtime.sendMessage({ action: 'playSound', volume: settings.sound.volume });
    
    // Close offscreen document after a delay
    setTimeout(() => {
      chrome.offscreen.closeDocument();
    }, 2000);
  } catch (error) {
    console.log('Offscreen document already exists or error:', error);
    chrome.runtime.sendMessage({ action: 'playSound', volume: settings.sound.volume });
  }
}

// Show overlay on specified tab
async function showOverlay(tabId, eventName) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (eventName) => {
        window.postMessage({ 
          type: 'SHOW_EYE_REMINDER', 
          eventName,
          timestamp: Date.now()
        }, '*');
      },
      args: [eventName]
    });
  } catch (error) {
    console.log('Could not inject overlay:', error);
  }
}

// Mark event as done
async function markEventDone(eventName) {
  const now = Date.now();
  
  // Increment count
  state.counts[eventName] = (state.counts[eventName] || 0) + 1;
  
  // Schedule next occurrence
  await scheduleNextEvent(eventName, now);
  
  // Clear current due event
  if (currentDueEvent === eventName) {
    currentDueEvent = null;
  }
  
  // Show checkmark briefly
  chrome.action.setBadgeText({ text: '✓' });
  chrome.action.setBadgeBackgroundColor({ color: '#22c55e' });
  
  setTimeout(() => {
    updateBadge();
  }, 1000);
  
  await saveState();
}

// Snooze event
async function snoozeEvent(eventName, minutesToSnooze) {
  const now = Date.now();
  state.due[eventName] = now + (minutesToSnooze * 60000);
  
  if (currentDueEvent === eventName) {
    currentDueEvent = null;
  }
  
  await saveState();
}

// Schedule next event occurrence
async function scheduleNextEvent(eventName, fromTime) {
  let nextInterval;
  
  switch (eventName) {
    case 'rule20':
      nextInterval = settings.intervals.rule20Min;
      break;
    case 'blink':
      nextInterval = settings.intervals.blinkMin;
      break;
    case 'palming':
      nextInterval = settings.intervals.palmingMin;
      break;
    case 'nearfar':
      state.idx.nearfar = (state.idx.nearfar + 1) % settings.intervals.nearFarSeqMin.length;
      nextInterval = settings.intervals.nearFarSeqMin[state.idx.nearfar];
      break;
    case 'motions':
      state.idx.motions = (state.idx.motions + 1) % settings.intervals.motionsSeqMin.length;
      nextInterval = settings.intervals.motionsSeqMin[state.idx.motions];
      break;
  }
  
  state.due[eventName] = fromTime + (nextInterval * 60000);
}

// Find nearest upcoming event
function findNearestEvent() {
  const now = Date.now();
  let nearestTime = Infinity;
  let nearestEvent = null;
  
  for (const [eventName, dueTime] of Object.entries(state.due)) {
    if (dueTime > now && dueTime < nearestTime) {
      nearestTime = dueTime;
      nearestEvent = eventName;
    }
  }
  
  return nearestEvent;
}

// Update badge with time to next event or current due event
async function updateBadge() {
  const now = Date.now();
  
  // If there's a current due event, show its code
  if (currentDueEvent && SCHEDULES[currentDueEvent]) {
    chrome.action.setBadgeText({ text: SCHEDULES[currentDueEvent].code });
    chrome.action.setBadgeBackgroundColor({ color: SCHEDULES[currentDueEvent].color });
    return;
  }
  
  // Otherwise show minutes to nearest event
  let nearestTime = Infinity;
  let nearestEvent = null;
  
  for (const [eventName, dueTime] of Object.entries(state.due)) {
    if (dueTime > now && dueTime < nearestTime) {
      nearestTime = dueTime;
      nearestEvent = eventName;
    }
  }
  
  if (nearestEvent) {
    const minutesLeft = Math.ceil((nearestTime - now) / 60000);
    chrome.action.setBadgeText({ text: minutesLeft.toString() });
    chrome.action.setBadgeBackgroundColor({ color: SCHEDULES[nearestEvent].color });
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

// Handle tab updates for comfort view injection
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://')) {
    await injectComfortView(tabId, tab.url);
  }
});

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  if (tab.url && !tab.url.startsWith('chrome://')) {
    await injectComfortView(activeInfo.tabId, tab.url);
  }
});

// Inject comfort view CSS filter
async function injectComfortView(tabId, url) {
  if (!settings.cssFilter.enabled) return;
  
  try {
    const hostname = new URL(url).hostname;
    if (settings.siteExceptions.includes(hostname)) return;
    
    const filterRule = `
      html {
        filter: brightness(${settings.cssFilter.brightness}%) 
                contrast(${settings.cssFilter.contrast}%) 
                sepia(${settings.cssFilter.sepia}%) 
                hue-rotate(${settings.cssFilter.hue}deg) 
                saturate(${settings.cssFilter.saturation}%) !important;
      }
    `;
    
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (filterRule) => {
        // Remove existing filter
        const existing = document.getElementById('__eye_filter__');
        if (existing) existing.remove();
        
        // Add new filter
        const style = document.createElement('style');
        style.id = '__eye_filter__';
        style.textContent = filterRule;
        document.head.appendChild(style);
      },
      args: [filterRule]
    });
  } catch (error) {
    console.log('Could not inject comfort view:', error);
  }
}

// Listen for settings updates from options page
chrome.storage.onChanged.addListener(async (changes) => {
  if (changes.settings) {
    settings = changes.settings.newValue;
    await scheduleAllEvents();
  }
});