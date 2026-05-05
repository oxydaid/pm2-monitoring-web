import { getPM2 } from '../../../lib/pm2Client';

export async function POST({ request }: { request: Request }) {
  try {
    const body = await request.json();
    const { id, action } = body;
    const pm2 = await getPM2();

    return new Promise((resolve) => {
      const cb = (err2: any) => {
        if (err2) return resolve(new Response(JSON.stringify({ error: err2.message }), { status: 500, headers: { 'Content-Type': 'application/json' } }));
        resolve(new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } }));
      };

      if (action === 'start') pm2.start(id, cb);
      else if (action === 'stop') pm2.stop(id, cb);
      else if (action === 'restart') pm2.restart(id, cb);
      else if (action === 'delete') pm2.delete(id, cb);
      else cb(new Error('Invalid action'));
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message || 'Invalid JSON' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
}
