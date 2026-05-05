import { getPM2 } from '../../lib/pm2Client';

export async function GET() {
  try {
    const pm2 = await getPM2();
    return new Promise((resolve) => {
      pm2.getVersion((errVersion, pmVersion) => {
        const systemInfo = {
          node: process.version,
          pm2: pmVersion || 'Unknown',
          serverUptime: Math.floor(process.uptime())
        };
        resolve(new Response(JSON.stringify(systemInfo), { headers: { 'Content-Type': 'application/json' } }));
      });
    });
  } catch (err) {
    const systemInfo = {
      node: process.version,
      pm2: 'Unknown',
      serverUptime: Math.floor(process.uptime())
    };
    return new Response(JSON.stringify(systemInfo), { headers: { 'Content-Type': 'application/json' } });
  }
}
