const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  petId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'],
    required: true
  },
  effects: {
    clickMultiplier: { type: Number, default: 0 },
    passiveMultiplier: { type: Number, default: 0 },
    luckBonus: { type: Number, default: 0 },
    critChanceBonus: { type: Number, default: 0 },
    critMultiplierBonus: { type: Number, default: 0 }
  },
  baseDropRate: {
    type: Number,
    required: true
  }
});

module.exports = mongoose.model('Pet', petSchema);
