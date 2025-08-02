const robot = require('robotjs');
const screenshot = require('screenshot-desktop');
const Jimp = require('jimp');
const path = require('path');

class CoordinateGrabber {
    constructor() {
        this.screenSize = robot.getScreenSize();
        this.isRunning = false;
    }

    async captureScreen() {
        try {
            const img = await screenshot();
            return await Jimp.read(img);
        } catch (error) {
            console.error('Failed to capture screen:', error);
            throw error;
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async startCoordinateGrabber() {
        console.log('=== Coordinate Grabber ===');
        console.log('Screen size:', this.screenSize.width, 'x', this.screenSize.height);
        console.log('');
        console.log('Instructions:');
        console.log('1. Move your mouse to the fish count display (the "0/15" area)');
        console.log('2. Press Ctrl+C to capture the coordinates');
        console.log('3. The script will save a screenshot and show you the coordinates');
        console.log('');

        // Set up signal handler for Ctrl+C
        process.on('SIGINT', async () => {
            console.log('\nCapturing coordinates...');
            await this.captureCoordinates();
            process.exit(0);
        });

        console.log('Move your mouse to the fish count area and press Ctrl+C...');
        
        // Keep the script running
        while (true) {
            await this.sleep(1000);
        }
    }

    async captureCoordinates() {
        try {
            // Get current mouse position
            const mousePos = robot.getMousePos();
            console.log('Mouse position:', mousePos);

            // Capture screen
            const image = await this.captureScreen();
            
            // Define region around mouse (100x50 pixels)
            const regionSize = { width: 100, height: 50 };
            const region = {
                x: Math.max(0, mousePos.x - regionSize.width / 2),
                y: Math.max(0, mousePos.y - regionSize.height / 2),
                width: regionSize.width,
                height: regionSize.height
            };

            // Crop the region
            const cropped = image.crop(region.x, region.y, region.width, region.height);
            
            // Save both full screenshot and cropped region
            await image.writeAsync(path.join(__dirname, 'coordinate-grabber-full.png'));
            await cropped.writeAsync(path.join(__dirname, 'coordinate-grabber-region.png'));

            console.log('');
            console.log('=== Results ===');
            console.log('Full screenshot saved as: coordinate-grabber-full.png');
            console.log('Cropped region saved as: coordinate-grabber-region.png');
            console.log('');
            console.log('Suggested coordinates for fish-seller.js:');
            console.log('```javascript');
            console.log(`this.fishCountRegion = {`);
            console.log(`    x: ${region.x},`);
            console.log(`    y: ${region.y},`);
            console.log(`    width: ${region.width},`);
            console.log(`    height: ${region.height}`);
            console.log(`};`);
            console.log('```');
            console.log('');
            console.log('Or as percentages of screen size:');
            console.log('```javascript');
            console.log(`this.fishCountRegion = {`);
            console.log(`    x: Math.floor(this.screenSize.width * ${(region.x / this.screenSize.width).toFixed(3)}),`);
            console.log(`    y: Math.floor(this.screenSize.height * ${(region.y / this.screenSize.height).toFixed(3)}),`);
            console.log(`    width: ${region.width},`);
            console.log(`    height: ${region.height}`);
            console.log(`};`);
            console.log('```');

        } catch (error) {
            console.error('Error capturing coordinates:', error);
        }
    }
}

// Main execution
async function main() {
    const grabber = new CoordinateGrabber();
    await grabber.startCoordinateGrabber();
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = CoordinateGrabber; 