import pm2 from 'pm2';

export async function GET() {
  return new Promise((resolve) => {
    pm2.connect((err) => {
      if (err) {
        const systemInfo = {
          node: process.version,
          pm2: 'Unknown',
          serverUptime: Math.floor(process.uptime())
        };
        resolve(new Response(JSON.stringify(systemInfo), { headers: { 'Content-Type': 'application/json' } }));
        return;
      }
      pm2.getVersion((errVersion, pmVersion) => {
        pm2.disconnect();
        const systemInfo = {
          node: process.version,
          pm2: pmVersion || 'Unknown',
          serverUptime: Math.floor(process.uptime())
        };
        resolve(new Response(JSON.stringify(systemInfo), { headers: { 'Content-Type': 'application/json' } }));
      });
    });
  });
}
