import { exec } from 'child_process';

export async function GET() {
  return new Promise((resolve) => {
    exec('pm2 logs --nostream --lines 50', (error, stdout, stderr) => {
      const out = stdout || stderr || (error ? String(error) : 'Tidak ada log atau PM2 belum berjalan.');
      resolve(new Response(JSON.stringify({ logs: out }), { headers: { 'Content-Type': 'application/json' } }));
    });
  });
}
