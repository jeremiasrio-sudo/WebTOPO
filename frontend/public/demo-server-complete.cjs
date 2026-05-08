const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Log requests
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);

  // Handle requests
  let filePath = path.join(__dirname, req.url === '/' ? 'index-complete.html' : req.url);
  
  // Security: prevent directory traversal
  if (filePath.includes('..')) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  // Get file extension
  const ext = path.extname(filePath).toLowerCase();
  const contentType = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
  }[ext] || 'text/plain';

  // Read file
  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        console.log(`File not found: ${filePath}`);
        res.writeHead(404);
        res.end('File not found');
      } else {
        console.error(`Error reading file: ${err.message}`);
        res.writeHead(500);
        res.end('Server error');
      }
    } else {
      console.log(`Serving: ${filePath} (${content.length} bytes)`);
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

const PORT = 8081;
server.listen(PORT, () => {
  console.log(`🚀 WebTOPO Complete Demo Server running at http://localhost:${PORT}`);
  console.log(`📁 Serving from: ${__dirname}`);
  console.log(`🌐 Open your browser and navigate to: http://localhost:${PORT}`);
  console.log(`📄 Main file: index-complete.html`);
  console.log(`🔧 Debug mode: Press Ctrl+Shift+D in browser`);
});

// Auto-open browser (Windows)
const { exec } = require('child_process');
if (process.platform === 'win32') {
  setTimeout(() => {
    exec(`start http://localhost:${PORT}`, (error) => {
      if (error) {
        console.log('Could not open browser automatically');
        console.log(`Please open: http://localhost:${PORT}`);
      } else {
        console.log('✅ Browser opened automatically');
      }
    });
  }, 1000);
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  server.close(() => {
    console.log('✅ Server stopped');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM, shutting down...');
  server.close(() => {
    console.log('✅ Server stopped');
    process.exit(0);
  });
});
