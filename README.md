# 👁️ 1Life1Eye - Gentle Eye Care Extension

A minimal Chrome extension for programmers that provides gentle eye care reminders with customizable schedules, comfort view filters, and subtle on-page overlays.

## 🎯 Features

### Eye Care Reminders
- **20-20-20 Rule**: Look at something 20 feet away for 20 seconds (customizable: 10-45 min intervals)
- **Near-Far Focus**: Alternating focus exercises (sequence: 2h → 3h → 2h, repeating)
- **Eye Motions**: Up/down and left/right eye movements (sequence: 2h → 1h → 2h → 2h, repeating)
- **Blink Reminders**: Gentle blinking cues every 15 minutes (adjustable: 5-30 min)
- **Palming Exercise**: Deep relaxation with palm coverage every 4 hours (adjustable)

### Comfort Features
- **Comfort View**: Global CSS filter to reduce eye strain with adjustable:
  - Brightness (50-120%)
  - Contrast (50-120%)  
  - Sepia tone (0-100%)
  - Hue shift (-45° to +45°)
  - Saturation (50-150%)
- **Per-site exceptions**: Disable comfort view on specific websites
- **Page reload tip**: Brief "Close eyes briefly" reminder on page loads

### User Experience
- **Gentle notifications**: Soft chime sounds (volume adjustable)
- **Subtle overlays**: Small, animated reminders that auto-dismiss
- **Badge indicators**: Shows minutes to next reminder or event code (20, NF, UD, BL, PL)
- **One-click completion**: Left-click extension icon to mark reminder as done
- **Easy snoozing**: Right-click for context menu to snooze 5 minutes
- **Dashboard tracking**: View daily completion counts and next due times

## 🚀 Installation

### Method 1: Load Unpacked (Development)
1. Download or clone this repository
2. Replace placeholder assets:
   - Add actual PNG icon files in `icons/` folder (16px, 48px, 128px)
   - Add a gentle chime MP3 file in `audio/chime.mp3`
3. Open Chrome and go to `chrome://extensions/`
4. Enable "Developer mode" (toggle in top-right)
5. Click "Load unpacked" and select the extension folder
6. Pin the extension to your toolbar for easy access

### Method 2: Chrome Web Store (Coming Soon)
*Extension will be available on Chrome Web Store after review*

## 🔧 Usage

### First Setup
1. **Pin the extension**: Click the puzzle piece icon in Chrome toolbar, then pin 1Life1Eye
2. **Configure settings**: Right-click the extension icon → Options, or go to `chrome://extensions` and click "Options"
3. **Adjust schedules**: Set your preferred reminder intervals
4. **Enable comfort view**: Toggle and adjust color filters
5. **Add site exceptions**: Disable comfort view on specific sites if needed

### Daily Use
- **Badge shows**: Minutes until next reminder (e.g., "15") or event code when due (e.g., "BL" for blink)
- **When reminder appears**: 
  - Soft chime plays
  - Small overlay shows in top-right with animation and timer
  - Badge shows event code
- **Complete reminder**: Left-click extension icon (shows ✓ confirmation)
- **Snooze reminder**: Right-click extension icon → "Snooze 5 minutes"
- **Dismiss overlay**: Click the × button or wait for auto-dismiss

### Understanding the Schedules

#### Sequence Patterns
- **Near-Far Focus**: 2h → 3h → 2h → (repeat)
- **Eye Motions**: 2h → 1h → 2h → 2h → (repeat)

#### Badge Codes
- **20**: 20-20-20 Rule reminder
- **NF**: Near-Far Focus exercise  
- **UD**: Up/Down/Side eye motions
- **BL**: Blink reminder
- **PL**: Palming exercise

## ⚙️ Configuration

### Reminder Intervals
All reminder schedules are fully customizable in the Options page:

- **20-20-20 Rule**: 10-45 minutes (default: 20 min)
- **Blink Reminder**: 5-30 minutes (default: 15 min)  
- **Palming**: 2-8 hours (default: 4 hours)
- **Near-Far Sequence**: Custom pattern in minutes (default: 120, 180, 120)
- **Eye Motions Sequence**: Custom pattern in minutes (default: 120, 60, 120, 120)

### Sound Settings
- Enable/disable reminder chimes
- Adjust volume (0-100%)

### Comfort View
- Global toggle for CSS filter
- Fine-tune color adjustments with sliders
- Add websites to exception list
- Quick "Disable on current site" button

### Dashboard
Monitor your eye care habits with:
- Daily completion counts for each reminder type
- Next due times
- Real-time updates

## 🔒 Privacy & Permissions

### Required Permissions
- `alarms`: Schedule reminder timers
- `storage`: Save settings and tracking data locally
- `scripting`: Inject comfort view CSS and overlay displays
- `offscreen`: Play audio notifications
- `notifications`: Show gentle reminders (optional)
- `tabs`: Apply comfort view to active tabs
- `contextMenus`: Right-click snooze option
- `host_permissions`: Apply comfort view on all websites

### Privacy Promise
- **100% local storage**: All data stays on your device
- **No analytics**: No tracking or data collection
- **No network requests**: No external API calls
- **Open source**: Full transparency in code

## 🛠️ Technical Details

### File Structure
```
1life1eye/
├── manifest.json           # Extension configuration
├── bg.js                  # Service worker (scheduling, badge)
├── content.js             # Content script (overlays, reload tips)
├── overlay.css            # Overlay styles and animations
├── options.html           # Settings page
├── options.js             # Settings page logic
├── options.css            # Settings page styles
├── offscreen.html         # Audio playback page
├── offscreen.js           # Audio handling
├── icons/                 # Extension icons (16, 48, 128px)
├── audio/                 # Chime sound file
└── README.md              # This file
```

### Technology Stack
- **Manifest V3**: Latest Chrome extension standard
- **Vanilla JavaScript**: No frameworks or dependencies
- **Pure CSS**: Animations using CSS keyframes
- **Local Storage**: Chrome storage API for persistence

### Browser Compatibility
- Chrome 88+ (Manifest V3 support)
- Chromium-based browsers (Edge, Brave, etc.)

## 🎨 Customization

### Animation Types
Each reminder has unique animations:
- **Blink**: Eyelid closing/opening animation
- **Near-Far**: Dot moving from center to edges
- **Eye Motions**: Dot following up/down, left/right pattern
- **Palming**: Palm icons with breathing circle
- **20-20-20**: Pulsing focus target with expanding ring

### Color Themes
The extension uses a calm color palette:
- **Primary**: Teal (#14b8a6)
- **Secondary**: Amber (#f59e0b)
- **Accent**: Blue (#3b82f6), Purple (#8b5cf6)

## 🐛 Troubleshooting

### Common Issues

**Badge not updating**
- Extension might be paused - check if pinned to toolbar
- Try refreshing the extension in `chrome://extensions`

**Overlays not showing**
- Check if site is in exception list
- Some secure pages (chrome://) don't allow content injection

**Audio not playing**
- Check volume settings in Options
- Browser might block autoplay - user interaction required first

**Comfort view not applying**
- Site might be in exception list
- Some secure pages block style injection
- Try toggling comfort view off/on in Options

**Schedule seems off**
- Sequences advance after each completion
- Check Options → Dashboard for next due times
- Reset settings if needed

### Reset Extension
1. Go to Options page
2. Click "Reset to Defaults" 
3. Or disable/re-enable extension in `chrome://extensions`

## 🤝 Contributing

This is a minimal, maintainable extension. Contributions welcome for:
- Bug fixes
- Accessibility improvements  
- New gentle reminder types
- UI/UX enhancements

## 📄 License

MIT License - feel free to modify and redistribute.

## 🏥 Health Disclaimer

This extension provides gentle reminders but is not medical advice. Consult an eye care professional for vision problems or persistent eye strain.

---

*Take care of your eyes - they're the only pair you have! 👁️✨*