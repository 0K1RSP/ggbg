const GameData = require('../models/GameData');
const Leaderboard = require('../models/Leaderboard');
const Event = require('../models/Event');
const { PHONES, PETS, QUESTS, PRESTIGE_THRESHOLD, ASCENSION_PRESTIGE_REQ, ASCENSION_CURRENCY_REQ, PET_CRATE_COST } = require('../utils/gameConstants');
const { clampNumber } = require('../utils/validators');
const { getUpgradeCost, computeStats, recalcQuests } = require('../utils/gameUtils');

const getUserData = async (req, res, next) => {
  try {
    let gd = await GameData.findOne({ userId: req.user._id });
    if (!gd) {
      return res.status(404).json({ success: false, message: 'Game data not found' });
    }

    recalcQuests(gd);
    const stats = computeStats(gd);

    gd = gd.toObject();
    gd.computed = stats;
    gd.availablePhones = PHONES.filter(p => !gd.phonesOwned.some(o => o.phoneId === p.phoneId));
    gd.upgradeCosts = {
      globalClick: getUpgradeCost('globalClick', gd.upgrades.globalClickLevel),
      globalIdle: getUpgradeCost('globalIdle', gd.upgrades.globalIdleLevel),
      luck: getUpgradeCost('luck', gd.upgrades.luckLevel),
      critChance: getUpgradeCost('critChance', gd.upgrades.critChanceLevel),
      critMult: getUpgradeCost('critMult', gd.upgrades.critMultLevel)
    };
    gd.prestigePointsEarned = Math.floor(Math.sqrt(gd.totalCurrencyEarned / PRESTIGE_THRESHOLD));
    gd.canPrestige = gd.totalCurrencyEarned >= PRESTIGE_THRESHOLD;
    gd.canAscend = gd.totalPrestiges >= ASCENSION_PRESTIGE_REQ && gd.totalCurrencyEarned >= ASCENSION_CURRENCY_REQ;

    const activeEvents = await Event.find({ isActive: true, endAt: { $gt: new Date() } });
    gd.activeEvents = activeEvents;

    res.json({ success: true, data: gd });
  } catch (err) {
    next(err);
  }
};

const updateGame = async (req, res, next) => {
  try {
    const { currency, totalCurrencyEarned } = req.body;

    if (typeof currency !== 'number' || typeof totalCurrencyEarned !== 'number') {
      return res.status(400).json({ success: false, message: 'Invalid data' });
    }

    const safeCurrency = clampNumber(currency, 0, 1e308);
    const safeTotal = clampNumber(totalCurrencyEarned, 0, 1e308);

    const gd = await GameData.findOne({ userId: req.user._id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    gd.currency = safeCurrency;
    gd.totalCurrencyEarned = Math.max(gd.totalCurrencyEarned, safeTotal);
    gd.lastSaveAt = new Date();

    await gd.save();

    await Leaderboard.findOneAndUpdate(
      { userId: req.user._id },
      {
        userId: req.user._id,
        username: req.user.username,
        bestCurrency: Math.max(gd.totalCurrencyEarned, safeTotal),
        bestPrestigePoints: gd.prestigePoints,
        bestAscensionPoints: gd.ascensionPoints,
        updatedAt: new Date()
      },
      { upsert: true }
    );

    res.json({ success: true, message: 'Game saved' });
  } catch (err) {
    next(err);
  }
};

const buyPhone = async (req, res, next) => {
  try {
    const { phoneId } = req.body;
    const phoneDef = PHONES.find(p => p.phoneId === phoneId);
    if (!phoneDef) return res.status(400).json({ success: false, message: 'Invalid phone' });

    const gd = await GameData.findOne({ userId: req.user._id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    if (gd.phonesOwned.some(p => p.phoneId === phoneId)) return res.status(400).json({ success: false, message: 'Phone already owned' });
    if (gd.currency < phoneDef.unlockCost) return res.status(400).json({ success: false, message: 'Not enough currency' });

    gd.currency -= phoneDef.unlockCost;
    gd.phonesOwned.push({
      phoneId: phoneDef.phoneId, name: phoneDef.name, rarity: phoneDef.rarity,
      baseClickPower: phoneDef.baseClickPower, basePassiveIncome: phoneDef.basePassiveIncome,
      unlockCost: phoneDef.unlockCost, mutations: []
    });

    recalcQuests(gd);
    await gd.save();

    const stats = computeStats(gd);
    res.json({ success: true, data: gd, computed: stats });
  } catch (err) {
    next(err);
  }
};

const equipPhone = async (req, res, next) => {
  try {
    const { phoneId } = req.body;
    const gd = await GameData.findOne({ userId: req.user._id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    if (!gd.phonesOwned.some(p => p.phoneId === phoneId)) return res.status(400).json({ success: false, message: 'Phone not owned' });

    gd.currentPhoneId = phoneId;
    await gd.save();

    const stats = computeStats(gd);
    res.json({ success: true, currentPhoneId: phoneId, computed: stats });
  } catch (err) {
    next(err);
  }
};

const buyUpgrade = async (req, res, next) => {
  try {
    const { type } = req.body;
    const validTypes = ['globalClick', 'globalIdle', 'luck', 'critChance', 'critMult'];
    if (!validTypes.includes(type)) return res.status(400).json({ success: false, message: 'Invalid upgrade type' });

    const gd = await GameData.findOne({ userId: req.user._id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    const currentLevel = gd.upgrades[type] || 0;
    const cost = getUpgradeCost(type, currentLevel);

    if (gd.currency < cost) return res.status(400).json({ success: false, message: 'Not enough currency' });

    gd.currency -= cost;
    gd.upgrades[type] = currentLevel + 1;
    await gd.save();

    const stats = computeStats(gd);
    res.json({ success: true, data: gd, computed: stats });
  } catch (err) {
    next(err);
  }
};

const buyPetCrate = async (req, res, next) => {
  try {
    const gd = await GameData.findOne({ userId: req.user._id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    if (gd.currency < PET_CRATE_COST) return res.status(400).json({ success: false, message: 'Not enough currency' });

    gd.currency -= PET_CRATE_COST;
    const luckMult = 1 + (gd.luck - 1) * 0.1;
    let roll = Math.random() / luckMult;

    let chosen = null;
    const sortedPets = [...PETS].sort((a, b) => b.baseDropRate - a.baseDropRate);
    let cumulative = 0;
    for (const pet of sortedPets) {
      cumulative += pet.baseDropRate;
      if (roll <= cumulative) { chosen = pet; break; }
    }
    if (!chosen) chosen = PETS[0];

    gd.petsOwned.push({ petId: chosen.petId, name: chosen.name, rarity: chosen.rarity, effects: chosen.effects, level: 1 });
    recalcQuests(gd);
    await gd.save();

    const stats = computeStats(gd);
    res.json({ success: true, pet: chosen, data: gd, computed: stats });
  } catch (err) {
    next(err);
  }
};

const prestige = async (req, res, next) => {
  try {
    const gd = await GameData.findOne({ userId: req.user._id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    if (gd.totalCurrencyEarned < PRESTIGE_THRESHOLD) return res.status(400).json({ success: false, message: 'Not enough earnings to prestige' });

    const earnedPoints = Math.floor(Math.sqrt(gd.totalCurrencyEarned / PRESTIGE_THRESHOLD));
    const starterPhone = PHONES.find(p => p.phoneId === 'phone_001');

    gd.prestigePoints += earnedPoints;
    gd.totalPrestiges += 1;
    gd.currency = 0;
    gd.totalCurrencyEarned = 0;
    gd.currentPhoneId = 'phone_001';
    gd.phonesOwned = [{
      phoneId: starterPhone.phoneId, name: starterPhone.name, rarity: starterPhone.rarity,
      baseClickPower: starterPhone.baseClickPower, basePassiveIncome: starterPhone.basePassiveIncome,
      unlockCost: starterPhone.unlockCost, mutations: []
    }];
    gd.clickPower = starterPhone.baseClickPower;
    gd.passiveIncome = starterPhone.basePassiveIncome;
    gd.upgrades = { globalClickLevel: 0, globalIdleLevel: 0, luckLevel: 0, critChanceLevel: 0, critMultLevel: 0 };
    gd.petsOwned = [];

    await gd.save();
    const stats = computeStats(gd);
    res.json({ success: true, prestigePointsEarned: earnedPoints, data: gd, computed: stats });
  } catch (err) {
    next(err);
  }
};

const ascend = async (req, res, next) => {
  try {
    const gd = await GameData.findOne({ userId: req.user._id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    if (gd.totalPrestiges < ASCENSION_PRESTIGE_REQ || gd.totalCurrencyEarned < ASCENSION_CURRENCY_REQ) {
      return res.status(400).json({ success: false, message: 'Requirements not met for ascension' });
    }

    const earnedPoints = Math.floor(Math.sqrt(gd.totalCurrencyEarned / ASCENSION_CURRENCY_REQ));
    const starterPhone = PHONES.find(p => p.phoneId === 'phone_001');

    gd.ascensionPoints += earnedPoints;
    gd.totalAscensions += 1;
    gd.prestigePoints = 0;
    gd.totalPrestiges = 0;
    gd.currency = 0;
    gd.totalCurrencyEarned = 0;
    gd.currentPhoneId = 'phone_001';
    gd.phonesOwned = [{
      phoneId: starterPhone.phoneId, name: starterPhone.name, rarity: starterPhone.rarity,
      baseClickPower: starterPhone.baseClickPower, basePassiveIncome: starterPhone.basePassiveIncome,
      unlockCost: starterPhone.unlockCost, mutations: []
    }];
    gd.clickPower = starterPhone.baseClickPower;
    gd.passiveIncome = starterPhone.basePassiveIncome;
    gd.upgrades = { globalClickLevel: 0, globalIdleLevel: 0, luckLevel: 0, critChanceLevel: 0, critMultLevel: 0 };
    gd.petsOwned = [];

    await gd.save();
    const stats = computeStats(gd);
    res.json({ success: true, ascensionPointsEarned: earnedPoints, data: gd, computed: stats });
  } catch (err) {
    next(err);
  }
};

const claimQuest = async (req, res, next) => {
  try {
    const { questId } = req.body;
    const gd = await GameData.findOne({ userId: req.user._id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    const quest = gd.questsProgress.find(q => q.questId === questId);
    if (!quest) return res.status(404).json({ success: false, message: 'Quest not found' });
    if (!quest.completed) return res.status(400).json({ success: false, message: 'Quest not completed' });
    if (quest.claimed) return res.status(400).json({ success: false, message: 'Quest already claimed' });

    const def = QUESTS.find(q => q.questId === questId);
    quest.claimed = true;

    if (def.rewardCurrency) gd.currency += def.rewardCurrency;
    if (def.rewardPrestigePoints) gd.prestigePoints += def.rewardPrestigePoints;
    if (def.rewardAscensionPoints) gd.ascensionPoints += def.rewardAscensionPoints;

    await gd.save();
    const stats = computeStats(gd);
    res.json({ success: true, data: gd, computed: stats });
  } catch (err) {
    next(err);
  }
};

const getLeaderboard = async (req, res, next) => {
  try {
    const { type = 'currency', limit = 10 } = req.query;
    const validTypes = ['currency', 'prestige', 'ascension'];
    if (!validTypes.includes(type)) return res.status(400).json({ success: false, message: 'Invalid leaderboard type' });

    let sortField = 'bestCurrency';
    if (type === 'prestige') sortField = 'bestPrestigePoints';
    if (type === 'ascension') sortField = 'bestAscensionPoints';

    const leaderboard = await Leaderboard.find().sort({ [sortField]: -1 }).limit(parseInt(limit));
    res.json({ success: true, data: leaderboard });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUserData, updateGame, buyPhone, equipPhone, buyUpgrade, buyPetCrate,
  prestige, ascend, claimQuest, getLeaderboard
};
