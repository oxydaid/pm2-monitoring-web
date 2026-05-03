module.exports = {
  apps : [{
    name: 'pm2-monitor',
    script: 'server.js',
    out_file: "/dev/null", // or 'NULL' for Windows
    error_file: "/dev/null", // or 'NULL' for Windows
  }]
};
