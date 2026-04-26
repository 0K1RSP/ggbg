const mongoose = require('mongoose');

const petSchema = new mongoose.Schema({
  petId: String,
  name: String,
  rarity: String,
  effects: {
    clickMultiplier: { type: Number, default: 0 },
    passiveMultiplier: { type: Number, default: 0 },
    luckBonus: { type: Number, default: 0 },
    critChanceBonus: { type: Number, default: 0 },
    critMultiplierBonus: { type: Number, default: 0 }
  },
  level: { type: Number, default: 1 }
});

const mutationSchema = new mongoose.Schema({
  mutationId: String,
  name: String,
  description: String,
  effects: {
    clickMultiplier: { type: Number, default: 1 },
    passiveMultiplier: { type: Number, default: 1 },
    upgradeCostMultiplier: { type: Number, default: 1 },
    critChanceMultiplier: { type: Number, default: 1 },
    critMultiplier: { type: Number, default: 1 }
  },
  isPermanent: { type: Boolean, default: true }
});

const phoneOwnedSchema = new mongoose.Schema({
  phoneId: String,
  name: String,
  rarity: String,
  baseClickPower: Number,
  basePassiveIncome: Number,
  unlockCost: Number,
  mutations: [mutationSchema]
});

const questProgressSchema = new mongoose.Schema({
  questId: String,
  current: { type: Number, default: 0 },
  target: Number,
  completed: { type: Boolean, default: false },
  claimed: { type: Boolean, default: false }
});

const gameDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  currentPhoneId: {
    type: String,
    default: 'phone_001'
  },
  phonesOwned: [phoneOwnedSchema],
  currency: {
    type: Number,
    default: 0
  },
  totalCurrencyEarned: {
    type: Number,
    default: 0
  },
  clickPower: {
    type: Number,
    default: 1
  },
  passiveIncome: {
    type: Number,
    default: 0
  },
  prestigePoints: {
    type: Number,
    default: 0
  },
  totalPrestiges: {
    type: Number,
    default: 0
  },
  ascensionPoints: {
    type: Number,
    default: 0
  },
  totalAscensions: {
    type: Number,
    default: 0
  },
  luck: {
    type: Number,
    default: 1
  },
  critChance: {
    type: Number,
    default: 0.05
  },
  critMultiplier: {
    type: Number,
    default: 2
  },
  petsOwned: [petSchema],
  upgrades: {
    globalClickLevel: { type: Number, default: 0 },
    globalIdleLevel: { type: Number, default: 0 },
    luckLevel: { type: Number, default: 0 },
    critChanceLevel: { type: Number, default: 0 },
    critMultLevel: { type: Number, default: 0 }
  },
  questsProgress: [questProgressSchema],
  lastSaveAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('GameData', gameDataSchema);
