// Content Script for 1Life1Eye Extension
// Handles overlay display, animations, and page reload tips

// Event names and their display info
const EVENT_INFO = {
  rule20: {
    title: '20-20-20 Rule',
    message: 'Look at something 20 feet away for 20 seconds',
    duration: 20000,
    animation: 'focus-animation'
  },
  nearfar: {
    title: 'Near-Far Focus',
    message: 'Alternate between near and far objects',
    duration: 15000,
    animation: 'nearfar-animation'
  },
  motions: {
    title: 'Eye Motions',
    message: 'Move eyes up/down, then left/right',
    duration: 15000,
    animation: 'motions-animation'
  },
  blink: {
    title: 'Blink Reminder',
    message: 'Blink slowly and deliberately',
    duration: 10000,
    animation: 'blink-animation'
  },
  palming: {
    title: 'Palming Exercise',
    message: 'Cover eyes with palms, breathe deeply',
    duration: 20000,
    animation: 'palming-animation'
  }
};

let currentOverlay = null;

// Listen for messages from background script
window.addEventListener('message', (event) => {
  if (event.source !== window) return;
  
  if (event.data.type === 'SHOW_EYE_REMINDER') {
    showOverlay(event.data.eventName);
  }
});

// Show page reload tip
document.addEventListener('DOMContentLoaded', () => {
  // Only show on actual page loads, not extension pages
  if (window.location.protocol !== 'chrome-extension:') {
    showReloadTip();
  }
});

// Show reload tip
function showReloadTip() {
  const tip = createReloadTip();
  document.body.appendChild(tip);
  
  // Auto-remove after 3 seconds
  setTimeout(() => {
    if (tip && tip.parentNode) {
      tip.remove();
    }
  }, 3000);
}

// Create reload tip element
function createReloadTip() {
  const tip = document.createElement('div');
  tip.className = 'eye-reload-tip';
  tip.innerHTML = `
    <div class="reload-tip-content">
      <span class="reload-tip-icon">👁️</span>
      <span class="reload-tip-text">Close eyes briefly</span>
    </div>
  `;
  
  return tip;
}

// Show overlay for specific event
function showOverlay(eventName) {
  // Remove existing overlay
  if (currentOverlay) {
    currentOverlay.remove();
    currentOverlay = null;
  }
  
  const eventData = EVENT_INFO[eventName];
  if (!eventData) return;
  
  currentOverlay = createOverlay(eventData, eventName);
  document.body.appendChild(currentOverlay);
  
  // Auto-remove after duration
  setTimeout(() => {
    if (currentOverlay && currentOverlay.parentNode) {
      currentOverlay.remove();
      currentOverlay = null;
    }
  }, eventData.duration);
}

// Create overlay element
function createOverlay(eventData, eventName) {
  const overlay = document.createElement('div');
  overlay.className = `eye-reminder-overlay ${eventData.animation}`;
  
  const timeLeft = Math.ceil(eventData.duration / 1000);
  
  overlay.innerHTML = `
    <div class="overlay-content">
      <div class="overlay-header">
        <span class="overlay-title">${eventData.title}</span>
        <button class="overlay-close" onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
      </div>
      <div class="overlay-message">${eventData.message}</div>
      <div class="overlay-timer">${timeLeft}s</div>
      <div class="overlay-animation">
        ${getAnimationElement(eventName)}
      </div>
    </div>
  `;
  
  // Add timer countdown
  const timerElement = overlay.querySelector('.overlay-timer');
  let countdown = timeLeft;
  const timerInterval = setInterval(() => {
    countdown--;
    if (countdown > 0) {
      timerElement.textContent = `${countdown}s`;
    } else {
      clearInterval(timerInterval);
    }
  }, 1000);
  
  return overlay;
}

// Get animation element for each event type
function getAnimationElement(eventName) {
  switch (eventName) {
    case 'blink':
      return `
        <div class="blink-eye">
          <div class="eye-upper"></div>
          <div class="eye-lower"></div>
        </div>
      `;
    
    case 'nearfar':
      return `
        <div class="nearfar-container">
          <div class="focus-dot"></div>
        </div>
      `;
    
    case 'motions':
      return `
        <div class="motions-container">
          <div class="motion-dot"></div>
        </div>
      `;
    
    case 'palming':
      return `
        <div class="palming-container">
          <div class="palm palm-left"></div>
          <div class="palm palm-right"></div>
          <div class="breathing-circle"></div>
        </div>
      `;
    
    case 'rule20':
    default:
      return `
        <div class="focus-container">
          <div class="focus-target"></div>
          <div class="focus-ring"></div>
        </div>
      `;
  }
}

// Prevent overlay from interfering with page interaction
document.addEventListener('click', (event) => {
  if (event.target.closest('.eye-reminder-overlay')) {
    event.stopPropagation();
  }
}, true);