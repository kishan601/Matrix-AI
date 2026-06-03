import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';
import { initDatabase } from './storage/db.js';
import { chatRouter } from './api/chat.js';
import { modelsRouter } from './api/models.js';
import { connectionRouter } from './api/connection.js';
import { conversationsRouter } from './api/conversations.js';
import { projectsRouter } from './api/projects.js';
import { artifactsRouter } from './api/artifacts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '4000', 10);
const HOST = '0.0.0.0';

// Middlewares
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '20mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// API Routes
app.use('/api/chat', chatRouter);
app.use('/api/models', modelsRouter);
app.use('/api/connection', connectionRouter);
app.use('/api/conversations', conversationsRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/artifacts', artifactsRouter);

// Production Static Serving
const distPath = path.resolve(__dirname, '../../dist');
app.use(express.static(distPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
          <head><title>Matrix AI Server</title></head>
          <body style="background:#000;color:#F0894A;font-family:sans-serif;padding:40px;text-align:center;">
            <h1>Matrix AI Server is Running</h1>
            <p>Frontend build not yet detected in dist/. Run <code>npm run dev</code> for development mode.</p>
          </body>
        </html>
      `);
    }
  });
});

// Helper to get local Wi-Fi / LAN IP addresses
function getLocalNetworkIps(): string[] {
  const interfaces = os.networkInterfaces();
  const ips: string[] = [];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

// Start Server
async function start() {
  try {
    await initDatabase();

    app.listen(PORT, HOST, () => {
      const lanIps = getLocalNetworkIps();
      console.log('\n' + '━'.repeat(55));
      console.log('⚡ Matrix AI Server is live!');
      console.log(`📡 Local Host:       http://localhost:${PORT}`);
      lanIps.forEach((ip) => {
        console.log(`📱 Mobile LAN URL:   http://${ip}:${PORT}`);
      });
      console.log('━'.repeat(55) + '\n');
    });
  } catch (err) {
    console.error('❌ Failed to start Matrix AI Server:', err);
    process.exit(1);
  }
}

start();
