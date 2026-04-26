const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['clickBoost', 'idleBoost', 'luckBoost', 'currencyRain', 'globalMultiplier'],
    required: true
  },
  multiplier: {
    type: Number,
    default: 1
  },
  startAt: {
    type: Date,
    default: Date.now
  },
  endAt: {
    type: Date,
    required: true
  },
  isGlobal: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

module.exports = mongoose.model('Event', eventSchema);
