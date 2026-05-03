require('dotenv').config();
const http = require('http');
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');
const { exec } = require('child_process');
const pm2 = require('pm2');

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'pm2_gui';

let db;
MongoClient.connect(MONGO_URL).then(client => {
    db = client.db(DB_NAME);
    console.log("Terhubung ke MongoDB");
}).catch(err => console.error("Gagal terhubung ke MongoDB:", err));

function formatUptime(timestamp) {
    if (!timestamp) return '0s';
    const diff = Date.now() - timestamp;
    const s = Math.floor(diff / 1000);
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ${m % 60}m`;
    const d = Math.floor(h / 24);
    return `${d}d ${h % 24}h`;
}

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json'
};

const server = http.createServer(async (req, res) => {
    console.log(`${req.method} ${req.url}`);
    
    // Minimal API Routing
    if (req.url === '/api/settings' && req.method === 'GET') {
        if (!db) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'DB disconnect' }));
        }
        try {
            const settings = await db.collection('settings').findOne({ _id: 'gui_settings' }) || {};
            res.writeHead(200, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify(settings));
        } catch (e) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: e.message }));
        }
    }
    
    if (req.url === '/api/settings' && req.method === 'POST') {
        if (!db) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'DB disconnect' }));
        }
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', async () => {
            try {
                const data = JSON.parse(body);
                await db.collection('settings').updateOne(
                    { _id: 'gui_settings' },
                    { $set: data },
                    { upsert: true }
                );
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, saved: data }));
            } catch (e) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: e.message || 'Invalid JSON' }));
            }
        });
        return;
    }

    if (req.url === '/api/logs' && req.method === 'GET') {
        exec('npx pm2 logs --nostream --lines 50', (error, stdout, stderr) => {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ logs: stdout || stderr || "Tidak ada log atau PM2 belum berjalan." }));
        });
        return;
    }

    // Endpoint System Info & Proses PM2
    if (req.url === '/api/system' && req.method === 'GET') {
        pm2.connect((err) => {
            if (err) {
                const systemInfo = {
                    node: process.version,
                    pm2: 'Unknown',
                    serverUptime: Math.floor(process.uptime())
                };
                res.writeHead(200, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify(systemInfo));
            }
            pm2.getVersion((errVersion, pmVersion) => {
                pm2.disconnect();
                const systemInfo = {
                    node: process.version,
                    pm2: pmVersion || 'Unknown',
                    serverUptime: Math.floor(process.uptime())
                };
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(systemInfo));
            });
        });
        return;
    }

    if (req.url === '/api/processes' && req.method === 'GET') {
        pm2.connect((err) => {
            if (err) {
                res.writeHead(500).end(JSON.stringify({ error: err.message }));
                return;
            }
            pm2.list((err, list) => {
                pm2.disconnect();
                if (err) {
                    res.writeHead(500).end(JSON.stringify({ error: err.message }));
                    return;
                }
                const formattedList = list.map(p => ({
                    id: p.pm_id,
                    name: p.name,
                    status: p.pm2_env.status, // online, stopped, errored
                    cpu: p.monit ? p.monit.cpu : 0,
                    ram: p.monit ? Math.round(p.monit.memory / 1024 / 1024) : 0, // In MB
                    uptime: p.pm2_env.pm_uptime || 0,
                    restarts: p.pm2_env.restart_time,
                    mode: p.pm2_env.exec_mode
                }));
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(formattedList));
            });
        });
        return;
    }

    if (req.url.startsWith('/api/processes/action') && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            try {
                const { id, action } = JSON.parse(body);
                pm2.connect((err) => {
                    if (err) return res.writeHead(500).end(JSON.stringify({ error: err.message }));
                    
                    const cb = (err, proc) => {
                        pm2.disconnect();
                        if (err) return res.writeHead(500).end(JSON.stringify({ error: err.message }));
                        res.writeHead(200).end(JSON.stringify({ success: true }));
                    };

                    if (action === 'start') pm2.start(id, cb);
                    else if (action === 'stop') pm2.stop(id, cb);
                    else if (action === 'restart') pm2.restart(id, cb);
                    else if (action === 'delete') pm2.delete(id, cb);
                    else cb(new Error("Invalid action"));
                });
            } catch (e) {
                res.writeHead(400).end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
        return;
    }

    // Static Server Routing
    let filePath = '.' + req.url;
    if (filePath === './') filePath = './index.html';
    // Menghilangkan parameter query jika ada
    filePath = filePath.split('?')[0];

    const extname = path.extname(filePath);
    const contentType = MIME_TYPES[extname] || 'text/plain';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404);
                res.end('Halaman tidak ditemukan');
            } else {
                res.writeHead(500);
                res.end('Akses Ditolak: ' + err.code);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`Webserver native berjalan di http://localhost:${PORT}/`);
    console.log(`Pastikan MongoDB berjalan dan PM2 dapat diakses.`);
});
