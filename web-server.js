const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Serve static files from the current directory
app.use(express.static(__dirname));

// Main page showing all available images
app.get('/', (req, res) => {
    const files = fs.readdirSync(__dirname)
        .filter(file => file.match(/\.(png|jpg|jpeg|gif)$/i))
        .sort((a, b) => {
            // Sort by modification time, newest first
            const statA = fs.statSync(path.join(__dirname, a));
            const statB = fs.statSync(path.join(__dirname, b));
            return statB.mtime.getTime() - statA.mtime.getTime();
        });

    let html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Fish Detection Images</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
            body { 
                font-family: Arial, sans-serif; 
                margin: 20px; 
                background: #f0f0f0;
            }
            .container { 
                max-width: 800px; 
                margin: 0 auto; 
                background: white; 
                padding: 20px; 
                border-radius: 10px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            h1 { 
                color: #333; 
                text-align: center; 
                margin-bottom: 30px;
            }
            .image-section { 
                margin-bottom: 30px; 
                padding: 20px; 
                border: 1px solid #ddd; 
                border-radius: 8px;
                background: #fafafa;
            }
            .image-section h2 { 
                color: #555; 
                margin-bottom: 15px;
                font-size: 18px;
            }
            img { 
                max-width: 100%; 
                height: auto; 
                border: 2px solid #ddd; 
                border-radius: 5px;
                display: block;
                margin: 0 auto;
            }
            .timestamp { 
                color: #666; 
                font-size: 12px; 
                margin-top: 10px;
                text-align: center;
            }
            .refresh-btn {
                display: block;
                width: 200px;
                margin: 20px auto;
                padding: 10px 20px;
                background: #007bff;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
            }
            .refresh-btn:hover {
                background: #0056b3;
            }
            .auto-refresh {
                text-align: center;
                margin: 20px 0;
            }
            .auto-refresh label {
                margin-right: 10px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🐟 Fish Detection Images</h1>
            
            <div class="auto-refresh">
                <label>
                    <input type="checkbox" id="autoRefresh" onchange="toggleAutoRefresh()"> 
                    Auto-refresh every 5 seconds
                </label>
            </div>
            
            <button class="refresh-btn" onclick="location.reload()">🔄 Refresh Images</button>
    `;

    // Add each image
    files.forEach(file => {
        const filePath = path.join(__dirname, file);
        const stats = fs.statSync(filePath);
        const timestamp = stats.mtime.toLocaleString();
        
        html += `
            <div class="image-section">
                <h2>📸 ${file}</h2>
                <img src="/${file}" alt="${file}" onerror="this.style.display='none'">
                <div class="timestamp">Last updated: ${timestamp}</div>
            </div>
        `;
    });

    html += `
        </div>
        <script>
            let autoRefreshInterval;
            
            function toggleAutoRefresh() {
                const checkbox = document.getElementById('autoRefresh');
                if (checkbox.checked) {
                    autoRefreshInterval = setInterval(() => {
                        location.reload();
                    }, 5000);
                } else {
                    if (autoRefreshInterval) {
                        clearInterval(autoRefreshInterval);
                    }
                }
            }
        </script>
    </body>
    </html>
    `;

    res.send(html);
});

// API endpoint to get latest image info
app.get('/api/images', (req, res) => {
    const files = fs.readdirSync(__dirname)
        .filter(file => file.match(/\.(png|jpg|jpeg|gif)$/i))
        .map(file => {
            const filePath = path.join(__dirname, file);
            const stats = fs.statSync(filePath);
            return {
                name: file,
                url: `/${file}`,
                timestamp: stats.mtime.toISOString(),
                size: stats.size
            };
        })
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json(files);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌐 Web server running at:`);
    console.log(`   Local: http://localhost:${PORT}`);
    console.log(`   Network: http://0.0.0.0:${PORT}`);
    console.log(`   📱 Access from your phone using your computer's IP address`);
    console.log(`   Example: http://192.168.1.100:${PORT}`);
});

// Get local IP address
const os = require('os');
const interfaces = os.networkInterfaces();
let localIP = 'localhost';

for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
        if (interface.family === 'IPv4' && !interface.internal) {
            localIP = interface.address;
            break;
        }
    }
    if (localIP !== 'localhost') break;
}

console.log(`📱 Phone access: http://${localIP}:${PORT}`); 