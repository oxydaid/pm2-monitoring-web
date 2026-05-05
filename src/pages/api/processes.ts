import { getPM2 } from '../../lib/pm2Client';

export async function GET() {
  try {
    const pm2 = await getPM2();
    return new Promise((resolve) => {
      pm2.list((errList, list) => {
        if (errList) {
          resolve(new Response(JSON.stringify({ error: errList.message }), { status: 500, headers: { 'Content-Type': 'application/json' } }));
          return;
        }
        const formatted = list.map((p: any) => ({
          id: p.pm_id,
          name: p.name,
          status: p.pm2_env.status,
          cpu: p.monit ? p.monit.cpu : 0,
          ram: p.monit ? Math.round(p.monit.memory / 1024 / 1024) : 0,
          uptime: p.pm2_env.pm_uptime || 0,
          restarts: p.pm2_env.restart_time,
          mode: p.pm2_env.exec_mode
        }));
        resolve(new Response(JSON.stringify(formatted), { headers: { 'Content-Type': 'application/json' } }));
      });
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
