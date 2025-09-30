'use strict';
const fs = require('fs');
const EventEmitter = require('events').EventEmitter;
const toKey = require('./keycodes'); // fixed path

const EVENT_TYPES = ['keyup', 'keypress', 'keydown'];
const EV_KEY = 1;

function Keyboard(dev) {
  this.dev = dev || 'event0';
  this.bufferSize = 24;
  this.buffer = Buffer.alloc(this.bufferSize); // fixed Buffer allocation
  this.data = fs.createReadStream(`/dev/input/${this.dev}`);
  this.onRead();
}

Keyboard.prototype = Object.create(EventEmitter.prototype, {
  constructor: { value: Keyboard }
});

Keyboard.prototype.onRead = function onRead() {
  const self = this;

  this.data.on('data', data => {
    // Ensure we have enough data for one event
    if (data.length < self.bufferSize) return;
    this.buffer = data.slice(0, self.bufferSize); // fixed slicing
    let event = parse(this, this.buffer);
    if (event) {
      event.dev = self.dev;
      self.emit(event.type, event);
    }
  });

  this.data.on('error', err => {
    self.emit('error', err);
    // Remove throw to avoid crashing the process
  });

}

function parse(input, buffer) {
  let event;
  if (buffer.readUInt16LE(16) === EV_KEY) {
    event = {
      timeS: buffer.readUInt32LE(0),
      timeMS: buffer.readUInt32LE(8),
      keyCode: buffer.readUInt16LE(18),
    };
    event.keyId = toKey[event.keyCode];
    event.type = EVENT_TYPES[buffer.readUInt32LE(20)];
  }
  return event;
}

Keyboard.Keys = toKey;

module.exports = Keyboard;
