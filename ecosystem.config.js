module.exports = {
  apps : [{
    name: 'pm2-monitor',
    script: 'dist/server/entry.mjs',
    env: {
      NODE_ENV: 'production',
      PORT: 4000,
    },
    out_file: "/dev/null", // or 'NULL' for Windows
    error_file: "/dev/null", // or 'NULL' for Windows
  }]
};
