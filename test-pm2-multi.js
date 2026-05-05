const pm2 = require('pm2');
pm2.connect(true, (err) => {
  console.log("Connect 1", err);
  pm2.connect(true, (err2) => {
      console.log("Connect 2", err2);
      pm2.list((err3, list) => console.log("List 2", !!list));
  });
  pm2.list((err3, list) => console.log("List 1", !!list));
});
