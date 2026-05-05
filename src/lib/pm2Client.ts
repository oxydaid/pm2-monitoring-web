import pm2 from 'pm2';

// Jika berjalan di dalam PM2, hapus var env agar pm2 client tidak bingung.
const _env = { ...process.env };
delete process.env.pm_id;

let isConnected = false;

export function getPM2(): Promise<typeof pm2> {
  return new Promise((resolve, reject) => {
    if (isConnected) return resolve(pm2);
    
    pm2.connect(true, (err) => {
      if (err) {
        return reject(err);
      }
      isConnected = true;
      resolve(pm2);
    });
  });
}
