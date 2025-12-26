const EventEmitter = require('events');

class MentalHealthEventBus extends EventEmitter { }

const eventBus = new MentalHealthEventBus();

module.exports = eventBus;
