# CornerPond Fish Selling Automation

An automated script that monitors your idle fishing game and automatically sells fish when you have more than 0 fish in the pond.

## Features

- **Screen Capture**: Automatically captures your screen to monitor the game
- **OCR Detection**: Uses Tesseract.js to read fish count from the game interface
- **Automated Clicking**: Clicks the blue fish button and "Sell All" button automatically
- **Continuous Mode**: Can run continuously to check and sell fish at regular intervals
- **Test Mode**: Includes testing utilities to calibrate screen regions

## Prerequisites

- **Node.js** (version 16 or higher)
- **Windows 10/11** (tested on Windows)
- **Game Window**: Make sure your fishing game is visible and not minimized

## Installation

1. **Navigate to the cornerpond directory:**
   ```bash
   cd cornerpond
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Tesseract OCR (required for text recognition):**
   
   **Windows:**
   - Download from: https://github.com/UB-Mannheim/tesseract/wiki
   - Install to default location (usually `C:\Program Files\Tesseract-OCR`)
   - Add to PATH environment variable

   **Alternative (using Chocolatey):**
   ```bash
   choco install tesseract
   ```

## Usage

### Single Run
Run the script once to check and sell fish:
```bash
npm start
```

### Continuous Mode
Run the script continuously to check every 30 seconds:
```bash
npm start -- --continuous
```

### Custom Interval
Run with a custom check interval (in milliseconds):
```bash
npm start -- --continuous --interval=60000
```

### Testing and Calibration
Run the test script to verify everything is working:
```bash
npm test
```

## How It Works

1. **Screen Capture**: Takes a screenshot of your entire screen
2. **Fish Count Detection**: Crops the bottom-left area where fish count is displayed and uses OCR to read the "X/15" format
3. **Decision Making**: If fish count > 0, proceeds to sell
4. **Automation**: 
   - Clicks the blue fish button (bottom-left area)
   - Waits for menu to appear
   - Clicks "Sell All" button
   - Waits for sell animation

## Screen Regions

The script uses these screen regions (as percentages of screen size):

- **Fish Count**: Bottom-left area (5% from left, 85% from top)
- **Blue Fish Button**: Bottom-left area (5% from left, 90% from top)
- **Sell All Button**: Center area (30% from left, 40% from top)

## Testing and Calibration

### Step 1: Run Test Script
```bash
npm test
```

This will:
- Capture a full screenshot (`full-screenshot.png`)
- Extract the fish count region (`fish-count-region.png`)
- Move your mouse to each button position for verification

### Step 2: Verify Regions
1. Open `full-screenshot.png` to see the captured screen
2. Open `fish-count-region.png` to verify the OCR region
3. Watch the mouse movements during the test to ensure they match your game interface

### Step 3: Adjust Coordinates (if needed)
If the regions don't match your game, edit `fish-seller.js` and modify these values:

```javascript
this.fishCountRegion = {
    x: Math.floor(this.screenSize.width * 0.05), // Adjust percentage
    y: Math.floor(this.screenSize.height * 0.85), // Adjust percentage
    width: 100, // Adjust pixel width
    height: 50  // Adjust pixel height
};
```

## Troubleshooting

### Common Issues

1. **"Failed to capture screen"**
   - Ensure you have proper permissions
   - Try running as administrator
   - Check if antivirus is blocking screen capture

2. **OCR not reading fish count correctly**
   - Check `fish-count-region.png` to see if the region is correct
   - Adjust the region coordinates in `fish-seller.js`
   - Ensure Tesseract is properly installed and in PATH

3. **Mouse clicks not working**
   - Verify the game window is active and not minimized
   - Check if the button positions match your screen resolution
   - Run the test script to verify mouse positions

4. **"Could not parse fish count"**
   - The OCR might be reading the text incorrectly
   - Check the console output for the actual OCR result
   - Adjust the regex pattern in `fish-seller.js` if needed

### Debug Mode
To see more detailed output, the script already includes extensive logging. Check the console output for:
- Screen capture status
- OCR results
- Mouse click coordinates
- Fish count detection

## Safety Features

- **Error Handling**: Script continues running even if individual operations fail
- **Graceful Exit**: Press Ctrl+C to stop continuous mode
- **No Infinite Loops**: Continuous mode has proper delays between checks

## Customization

### Changing Check Interval
Modify the default interval in `fish-seller.js`:
```javascript
async runContinuous(intervalMs = 30000) { // Change 30000 to desired milliseconds
```

### Adding More Actions
Extend the `FishSeller` class to add more automation features:
```javascript
async additionalAction() {
    // Add your custom automation logic here
}
```

## License

MIT License - feel free to modify and distribute as needed.

## Disclaimer

This script is for educational and personal use only. Use at your own risk and ensure you comply with the terms of service of any games you automate. 