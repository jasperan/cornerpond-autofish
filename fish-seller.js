const robot = require('robotjs');
const screenshot = require('screenshot-desktop');
const Tesseract = require('tesseract.js');
const Jimp = require('jimp');
const fs = require('fs');
const path = require('path');

class FishSeller {
    constructor() {
        this.screenSize = robot.getScreenSize();
        this.fishCountRegion = {
            x: 2054, // Updated coordinates from live tracker
            y: 1237,
            width: 42,
            height: 20
        };
        this.blueFishButtonRegion = {
            x: 2068, // Exact coordinates from live tracker
            y: 1293,
            width: 60,
            height: 60
        };
        this.sellAllButtonRegion = {
            x: 2398, // Exact coordinates from live tracker
            y: 1074,
            width: 120,
            height: 40
        };
        this.closeButtonRegion = {
            x: 2503, // Exact coordinates from live tracker
            y: 1055,
            width: 40,
            height: 40
        };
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

    getTimestamp() {
        return new Date().toLocaleTimeString();
    }

    async extractFishCount(image) {
        try {
            // Crop the image to the fish count region
            const cropped = image.crop(
                this.fishCountRegion.x,
                this.fishCountRegion.y,
                this.fishCountRegion.width,
                this.fishCountRegion.height
            );

            // Save cropped image for debugging
            await cropped.writeAsync(path.join(__dirname, 'fish-count-region.png'));

            // Enhance image for better OCR
            const enhanced = cropped
                .scale(2) // Scale up for better OCR
                .contrast(0.5) // Increase contrast
                .brightness(0.1); // Slightly brighten

            // Use OCR to read the text
            const result = await Tesseract.recognize(
                await enhanced.getBufferAsync(Jimp.MIME_PNG),
                'eng',
                {
                    logger: m => {
                        // Only log progress messages, not user job IDs
                        if (m.status && !m.userJobId) {
                            console.log(`[${this.getTimestamp()}] ${m.status}: ${Math.round(m.progress * 100)}%`);
                        }
                    },
                    tessedit_char_whitelist: '0123456789/' // Only allow numbers and slash
                }
            );

            console.log(`[${this.getTimestamp()}] OCR Result: ${result.data.text}`);
            
            // Parse fish count from OCR result
            const text = result.data.text;
            
            // Try multiple patterns to handle OCR variations
            let match = text.match(/(\d+)\/\d+/); // Standard "X/Y" format
            
            if (!match) {
                // Try just finding a number (might be reading only the first part)
                match = text.match(/(\d+)/);
                if (match) {
                    const num = parseInt(match[1]);
                    // If it's a single digit 1-15, it's likely the fish count
                    if (num >= 1 && num <= 15) {
                        console.log(`[${this.getTimestamp()}] Detected fish count: ${num} (partial OCR)`);
                        return num;
                    }
                }
            }
            
            if (match) {
                const currentFish = parseInt(match[1]);
                console.log(`[${this.getTimestamp()}] Detected fish count: ${currentFish}`);
                return currentFish;
            } else {
                console.log('\x1b[31m%s\x1b[0m', `[${this.getTimestamp()}] Not detected`);
                return 0;
            }
        } catch (error) {
            console.error(`[${this.getTimestamp()}] Error extracting fish count:`, error);
            return 0;
        }
    }

    async clickBlueFishButton() {
        try {
            // Use exact coordinates, not center of bounding box
            const x = this.blueFishButtonRegion.x;
            const y = this.blueFishButtonRegion.y;
            
            console.log(`[${this.getTimestamp()}] Hovering blue fish button at (${x}, ${y})`);
            robot.moveMouse(x, y);
            
            // Wait 0.5 seconds after hovering
            await this.sleep(500);
            
            console.log(`[${this.getTimestamp()}] Clicking blue fish button`);
            robot.mouseClick();
            
            // Wait after clicking
            await this.sleep(1000);
        } catch (error) {
            console.error(`[${this.getTimestamp()}] Error clicking blue fish button:`, error);
        }
    }

    async clickSellAllButton() {
        try {
            // Use exact coordinates, not center of bounding box
            const x = this.sellAllButtonRegion.x;
            const y = this.sellAllButtonRegion.y;
            
            console.log(`[${this.getTimestamp()}] Hovering Sell All button at (${x}, ${y})`);
            robot.moveMouse(x, y);
            
            // Wait 0.5 seconds after hovering
            await this.sleep(500);
            
            console.log(`[${this.getTimestamp()}] Clicking Sell All button`);
            robot.mouseClick();
            
            // Wait after clicking
            await this.sleep(1000);
        } catch (error) {
            console.error(`[${this.getTimestamp()}] Error clicking Sell All button:`, error);
        }
    }

    async clickCloseButton() {
        try {
            // Use exact coordinates, not center of bounding box
            const x = this.closeButtonRegion.x;
            const y = this.closeButtonRegion.y;
            
            console.log(`[${this.getTimestamp()}] Hovering Close button at (${x}, ${y})`);
            robot.moveMouse(x, y);
            
            // Wait 0.5 seconds after hovering
            await this.sleep(500);
            
            console.log(`[${this.getTimestamp()}] Clicking Close button`);
            robot.mouseClick();
            
            // Wait after clicking
            await this.sleep(1000);
        } catch (error) {
            console.error(`[${this.getTimestamp()}] Error clicking Close button:`, error);
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async sellFish() {
        // Clear console for clean output
        console.clear();
        console.log(`[${this.getTimestamp()}] Starting fish selling automation...`);
        
        try {
            // Capture screen
            console.log(`[${this.getTimestamp()}] Capturing screen...`);
            const image = await this.captureScreen();
            
            // Extract fish count
            console.log(`[${this.getTimestamp()}] Extracting fish count...`);
            const fishCount = await this.extractFishCount(image);
            
            if (fishCount > 0) {
                console.log(`[${this.getTimestamp()}] Found ${fishCount} fish! Selling them...`);
                
                // Click blue fish button
                await this.clickBlueFishButton();
                
                // Click Sell All button
                await this.clickSellAllButton();
                
                // Click Close button
                await this.clickCloseButton();
                
                console.log(`[${this.getTimestamp()}] Fish sold successfully!`);
            } else {
                console.log(`[${this.getTimestamp()}] No fish to sell (count: 0)`);
            }
        } catch (error) {
            console.error(`[${this.getTimestamp()}] Error in sellFish:`, error);
        }
    }

    async runContinuous(intervalMs = 15000) {
        console.log(`[${this.getTimestamp()}] Starting continuous fish selling every ${intervalMs/1000} seconds...`);
        console.log(`[${this.getTimestamp()}] Press Ctrl+C to stop`);
        console.log('');
        
        while (true) {
            await this.sellFish();
            console.log(`[${this.getTimestamp()}] Waiting ${intervalMs/1000} seconds before next check...`);
            await this.sleep(intervalMs);
        }
    }
}

// Main execution
async function main() {
    const seller = new FishSeller();
    
    // Check command line arguments
    const args = process.argv.slice(2);
    
    if (args.includes('--continuous') || args.includes('-c')) {
        const interval = args.find(arg => arg.startsWith('--interval='))?.split('=')[1] || 15000;
        await seller.runContinuous(parseInt(interval));
    } else {
        // Single run
        await seller.sellFish();
    }
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = FishSeller; 