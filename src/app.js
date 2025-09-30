const Keyboard = require('./index'); // fixed import path

const device = process.argv[2] || 'event0';
console.log(`Listening on /dev/input/${device}`);

const k = new Keyboard(device);
k.on('keyup', console.log);
k.on('keydown', console.log);
k.on('keypress', console.log);
k.on('error', console.error);
