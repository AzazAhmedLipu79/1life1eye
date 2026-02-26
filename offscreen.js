// Offscreen script for audio playback in 1Life1Eye Extension

const audio = document.getElementById('chime');

// Listen for messages from the service worker
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'playSound') {
    playChime(message.volume || 0.5);
  }
});

// Play the chime sound
function playChime(volume) {
  if (audio) {
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.currentTime = 0;
    
    audio.play().catch(error => {
      console.log('Could not play audio:', error);
    });
  }
}

// Preload audio when offscreen document loads
document.addEventListener('DOMContentLoaded', () => {
  if (audio) {
    audio.volume = 0.5;
    audio.load();
  }
});