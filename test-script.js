const FishSeller = require('./fish-seller');
const robot = require('robotjs');
const path = require('path');

class TestScript {
    constructor() {
        this.seller = new FishSeller();
    }

    async testScreenCapture() {
        console.log('=== Testing Screen Capture ===');
        try {
            const image = await this.seller.captureScreen();
            console.log('Screen captured successfully');
            console.log('Image dimensions:', image.getWidth(), 'x', image.getHeight());
            
            // Save full screenshot for inspection
            await image.writeAsync(path.join(__dirname, 'full-screenshot.png'));
            console.log('Full screenshot saved as full-screenshot.png');
        } catch (error) {
            console.error('Screen capture test failed:', error);
        }
    }

    async testFishCountExtraction() {
        console.log('\n=== Testing Fish Count Extraction ===');
        try {
            const image = await this.seller.captureScreen();
            const fishCount = await this.seller.extractFishCount(image);
            console.log('Fish count extraction completed');
            console.log('Extracted count:', fishCount);
            
            // Show the region being analyzed
            console.log('Fish count region being analyzed:');
            console.log('  X:', this.seller.fishCountRegion.x);
            console.log('  Y:', this.seller.fishCountRegion.y);
            console.log('  Width:', this.seller.fishCountRegion.width);
            console.log('  Height:', this.seller.fishCountRegion.height);
            console.log('  Center point:', {
                x: this.seller.fishCountRegion.x + this.seller.fishCountRegion.width / 2,
                y: this.seller.fishCountRegion.y + this.seller.fishCountRegion.height / 2
            });
        } catch (error) {
            console.error('Fish count extraction test failed:', error);
        }
    }

    async testMousePositions() {
        console.log('\n=== Testing Mouse Positions ===');
        const screenSize = robot.getScreenSize();
        console.log('Screen size:', screenSize.width, 'x', screenSize.height);
        
        console.log('Fish count region:', this.seller.fishCountRegion);
        console.log('Blue fish button region:', this.seller.blueFishButtonRegion);
        console.log('Sell All button region:', this.seller.sellAllButtonRegion);
        console.log('Close button region:', this.seller.closeButtonRegion);
        
        // Move mouse to each position for visual verification
        console.log('\nMoving mouse to fish count region center...');
        const fishCountCenter = {
            x: this.seller.fishCountRegion.x + this.seller.fishCountRegion.width / 2,
            y: this.seller.fishCountRegion.y + this.seller.fishCountRegion.height / 2
        };
        robot.moveMouse(fishCountCenter.x, fishCountCenter.y);
        await this.seller.sleep(2000);
        
        console.log('Moving mouse to blue fish button center...');
        const blueFishCenter = {
            x: this.seller.blueFishButtonRegion.x + this.seller.blueFishButtonRegion.width / 2,
            y: this.seller.blueFishButtonRegion.y + this.seller.blueFishButtonRegion.height / 2
        };
        robot.moveMouse(blueFishCenter.x, blueFishCenter.y);
        await this.seller.sleep(2000);
        
        console.log('Moving mouse to Sell All button center...');
        const sellAllCenter = {
            x: this.seller.sellAllButtonRegion.x + this.seller.sellAllButtonRegion.width / 2,
            y: this.seller.sellAllButtonRegion.y + this.seller.sellAllButtonRegion.height / 2
        };
        robot.moveMouse(sellAllCenter.x, sellAllCenter.y);
        await this.seller.sleep(2000);
        
        console.log('Moving mouse to Close button center...');
        const closeCenter = {
            x: this.seller.closeButtonRegion.x + this.seller.closeButtonRegion.width / 2,
            y: this.seller.closeButtonRegion.y + this.seller.closeButtonRegion.height / 2
        };
        robot.moveMouse(closeCenter.x, closeCenter.y);
        await this.seller.sleep(2000);
        
        console.log('Mouse position test completed');
    }

    async runAllTests() {
        console.log('Starting CornerPond Automation Tests...\n');
        
        await this.testScreenCapture();
        await this.testFishCountExtraction();
        await this.testMousePositions();
        
        console.log('\n=== Test Summary ===');
        console.log('1. Check full-screenshot.png to verify screen capture');
        console.log('2. Check fish-count-region.png to verify OCR region');
        console.log('3. Verify mouse positions match your game interface');
        console.log('4. If regions are incorrect, run: node coordinate-grabber.js');
        console.log('5. Use the coordinates from coordinate-grabber.js to update fish-seller.js');
    }
}

// Run tests
async function main() {
    const tester = new TestScript();
    await tester.runAllTests();
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = TestScript; 