const robot = require('robotjs');
const screenshot = require('screenshot-desktop');
const Jimp = require('jimp');
const path = require('path');

class LiveCoordinateTracker {
    constructor() {
        this.screenSize = robot.getScreenSize();
        this.isTracking = false;
        this.startPos = null;
        this.endPos = null;
        this.boundingBoxes = [];
        this.capturedCoordinates = [];
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async startLiveTracking() {
        console.log('=== Live Mouse Coordinate Tracker ===');
        console.log('Screen size:', this.screenSize.width, 'x', this.screenSize.height);
        console.log('');
        console.log('Instructions:');
        console.log('  - Move mouse to see live coordinates');
        console.log('  - Press SPACEBAR to capture current coordinate');
        console.log('  - Press "c" to capture current screen with coordinates');
        console.log('  - Press "q" to quit');
        console.log('');

        // Set up keyboard input
        const readline = require('readline');
        readline.emitKeypressEvents(process.stdin);
        process.stdin.setRawMode(true);

        process.stdin.on('keypress', async (str, key) => {
            if (key.name === 'q') {
                console.log('\nExiting...');
                process.exit(0);
            } else if (key.name === 'c') {
                await this.captureScreenWithBoxes();
            } else if (key.name === 'space') {
                // Space bar to capture current coordinate
                this.captureCoordinate();
            }
        });

        // Start coordinate tracking with mouse click detection
        this.isTracking = true;
        await this.trackCoordinatesWithClick();
    }

    calculateBoundingBox(start, end) {
        return {
            x: Math.min(start.x, end.x),
            y: Math.min(start.y, end.y),
            width: Math.abs(end.x - start.x),
            height: Math.abs(end.y - start.y)
        };
    }

    async trackCoordinatesWithClick() {
        let lastPos = { x: -1, y: -1 };
        
        console.log('Move your mouse and press SPACEBAR to capture coordinates...');
        
        while (this.isTracking) {
            const pos = robot.getMousePos();
            
            // Only update if position changed
            if (pos.x !== lastPos.x || pos.y !== lastPos.y) {
                // Clear line and show coordinates
                process.stdout.write(`\rMouse: (${pos.x}, ${pos.y}) | Screen: ${this.screenSize.width}x${this.screenSize.height} | Captured: ${this.capturedCoordinates.length}`);
                lastPos = pos;
            }
            
            await this.sleep(50); // Update 20 times per second
        }
    }

    getTimestamp() {
        return new Date().toLocaleTimeString();
    }

    captureCoordinate() {
        const pos = robot.getMousePos();
        this.capturedCoordinates.push({ x: pos.x, y: pos.y });
        console.log(`\n[${this.getTimestamp()}] Captured coordinate ${this.capturedCoordinates.length}: (${pos.x}, ${pos.y})`);
    }

    async captureScreenWithBoxes() {
        try {
            console.log('\nCapturing screen with bounding boxes...');
            
            // Capture screen
            const img = await screenshot();
            const image = await Jimp.read(img);
            
            // Draw bounding boxes on image
            for (let i = 0; i < this.boundingBoxes.length; i++) {
                const bbox = this.boundingBoxes[i];
                const color = this.getColorForIndex(i);
                
                // Draw rectangle around bounding box
                this.drawRectangle(image, bbox.x, bbox.y, bbox.width, bbox.height, color);
                
                // Add label
                const label = `Box ${i + 1}: ${bbox.x},${bbox.y} ${bbox.width}x${bbox.height}`;
                this.drawText(image, label, bbox.x, bbox.y - 20, color);
            }
            
            // Save image
            const filename = `screen-with-boxes-${Date.now()}.png`;
            await image.writeAsync(path.join(__dirname, filename));
            
            console.log(`Screen captured as: ${filename}`);
            console.log('\nCoordinates captured:');
            this.capturedCoordinates.forEach((coord, i) => {
                console.log(`Coordinate ${i + 1}: (${coord.x}, ${coord.y})`);
            });
            
            // Generate code suggestions
            console.log('\n=== Code Suggestions ===');
            console.log('For fish-seller.js:');
            if (this.capturedCoordinates.length >= 3) {
                console.log('// Button coordinates:');
                console.log(`this.blueFishButtonRegion = {`);
                console.log(`    x: ${this.capturedCoordinates[0].x},`);
                console.log(`    y: ${this.capturedCoordinates[0].y},`);
                console.log(`    width: 60,`);
                console.log(`    height: 60`);
                console.log(`};`);
                console.log('');
                console.log(`this.sellAllButtonRegion = {`);
                console.log(`    x: ${this.capturedCoordinates[1].x},`);
                console.log(`    y: ${this.capturedCoordinates[1].y},`);
                console.log(`    width: 120,`);
                console.log(`    height: 40`);
                console.log(`};`);
                console.log('');
                console.log(`this.closeButtonRegion = {`);
                console.log(`    x: ${this.capturedCoordinates[2].x},`);
                console.log(`    y: ${this.capturedCoordinates[2].y},`);
                console.log(`    width: 40,`);
                console.log(`    height: 40`);
                console.log(`};`);
            }
            
        } catch (error) {
            console.error('Error capturing screen:', error);
        }
    }

    drawRectangle(image, x, y, width, height, color) {
        // Draw top line
        for (let i = 0; i < width; i++) {
            image.setPixelColor(color, x + i, y);
            image.setPixelColor(color, x + i, y + height - 1);
        }
        
        // Draw side lines
        for (let i = 0; i < height; i++) {
            image.setPixelColor(color, x, y + i);
            image.setPixelColor(color, x + width - 1, y + i);
        }
    }

    drawText(image, text, x, y, color) {
        // Simple text drawing (basic implementation)
        // In a real implementation, you'd use a proper font library
        const fontSize = 12;
        for (let i = 0; i < text.length; i++) {
            const charX = x + (i * fontSize);
            if (charX < image.getWidth() && y < image.getHeight()) {
                image.setPixelColor(color, charX, y);
                image.setPixelColor(color, charX + 1, y);
                image.setPixelColor(color, charX, y + 1);
                image.setPixelColor(color, charX + 1, y + 1);
            }
        }
    }

    getColorForIndex(index) {
        const colors = [
            0xFF0000FF, // Red
            0x00FF00FF, // Green
            0x0000FFFF, // Blue
            0xFFFF00FF, // Yellow
            0xFF00FFFF, // Magenta
            0x00FFFFFF  // Cyan
        ];
        return colors[index % colors.length];
    }
}

// Main execution
async function main() {
    const tracker = new LiveCoordinateTracker();
    await tracker.startLiveTracking();
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = LiveCoordinateTracker; 