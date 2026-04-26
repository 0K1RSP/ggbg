// Phone definitions
const PHONES = [
  { phoneId: 'phone_001', name: 'BrickPhone 2000', rarity: 'common', baseClickPower: 1, basePassiveIncome: 0, unlockCost: 0 },
  { phoneId: 'phone_002', name: 'Budget Droid', rarity: 'common', baseClickPower: 2, basePassiveIncome: 1, unlockCost: 100 },
  { phoneId: 'phone_003', name: 'Nokia Legend', rarity: 'common', baseClickPower: 3, basePassiveIncome: 2, unlockCost: 500 },
  { phoneId: 'phone_004', name: 'Galaxy Starter', rarity: 'common', baseClickPower: 5, basePassiveIncome: 3, unlockCost: 1500 },
  { phoneId: 'phone_005', name: 'Pixel Junior', rarity: 'rare', baseClickPower: 8, basePassiveIncome: 5, unlockCost: 5000 },
  { phoneId: 'phone_006', name: 'OnePlus Speed', rarity: 'rare', baseClickPower: 12, basePassiveIncome: 8, unlockCost: 15000 },
  { phoneId: 'phone_007', name: 'iPhone Classic', rarity: 'rare', baseClickPower: 18, basePassiveIncome: 12, unlockCost: 50000 },
  { phoneId: 'phone_008', name: 'Xiaomi Power', rarity: 'epic', baseClickPower: 30, basePassiveIncome: 20, unlockCost: 200000 },
  { phoneId: 'phone_009', name: 'ROG Gaming', rarity: 'epic', baseClickPower: 50, basePassiveIncome: 35, unlockCost: 750000 },
  { phoneId: 'phone_010', name: 'Fold Master', rarity: 'legendary', baseClickPower: 100, basePassiveIncome: 70, unlockCost: 3000000 },
  { phoneId: 'phone_011', name: 'Titan Ultra', rarity: 'legendary', baseClickPower: 200, basePassiveIncome: 150, unlockCost: 15000000 },
  { phoneId: 'phone_012', name: 'Quantum Phone', rarity: 'mythic', baseClickPower: 500, basePassiveIncome: 400, unlockCost: 100000000 }
];

// Pet definitions
const PETS = [
  { petId: 'pet_001', name: 'Pixel Cat', rarity: 'common', effects: { clickMultiplier: 0.05 }, baseDropRate: 0.40 },
  { petId: 'pet_002', name: 'Bit Dog', rarity: 'common', effects: { passiveMultiplier: 0.05 }, baseDropRate: 0.35 },
  { petId: 'pet_003', name: 'Data Bird', rarity: 'uncommon', effects: { clickMultiplier: 0.08, luckBonus: 0.02 }, baseDropRate: 0.15 },
  { petId: 'pet_004', name: 'Code Fox', rarity: 'uncommon', effects: { passiveMultiplier: 0.08, critChanceBonus: 0.01 }, baseDropRate: 0.12 },
  { petId: 'pet_005', name: 'Cyber Wolf', rarity: 'rare', effects: { clickMultiplier: 0.15, passiveMultiplier: 0.10 }, baseDropRate: 0.05 },
  { petId: 'pet_006', name: 'Neon Dragon', rarity: 'epic', effects: { clickMultiplier: 0.25, passiveMultiplier: 0.20, critMultiplierBonus: 0.2 }, baseDropRate: 0.02 },
  { petId: 'pet_007', name: 'Quantum Phoenix', rarity: 'legendary', effects: { clickMultiplier: 0.50, passiveMultiplier: 0.40, luckBonus: 0.05, critMultiplierBonus: 0.5 }, baseDropRate: 0.008 },
  { petId: 'pet_008', name: 'God Particle', rarity: 'mythic', effects: { clickMultiplier: 1.00, passiveMultiplier: 0.80, luckBonus: 0.10, critChanceBonus: 0.05, critMultiplierBonus: 1.0 }, baseDropRate: 0.002 }
];

// Quest definitions
const QUESTS = [
  { questId: 'quest_001', description: 'Reach 1,000 DataCoins', target: 1000, type: 'currency', rewardCurrency: 500 },
  { questId: 'quest_002', description: 'Reach 10,000 DataCoins', target: 10000, type: 'currency', rewardCurrency: 3000 },
  { questId: 'quest_003', description: 'Reach 1,000,000 DataCoins', target: 1000000, type: 'currency', rewardCurrency: 100000 },
  { questId: 'quest_004', description: 'Buy 3 phones', target: 3, type: 'phonesOwned', rewardCurrency: 1000 },
  { questId: 'quest_005', description: 'Buy 6 phones', target: 6, type: 'phonesOwned', rewardCurrency: 10000 },
  { questId: 'quest_006', description: 'Buy 10 phones', target: 10, type: 'phonesOwned', rewardCurrency: 100000 },
  { questId: 'quest_007', description: 'Perform 1 prestige', target: 1, type: 'prestiges', rewardPrestigePoints: 1 },
  { questId: 'quest_008', description: 'Perform 5 prestiges', target: 5, type: 'prestiges', rewardPrestigePoints: 5 },
  { questId: 'quest_009', description: 'Perform 1 ascension', target: 1, type: 'ascensions', rewardAscensionPoints: 1 },
  { questId: 'quest_010', description: 'Own 5 pets', target: 5, type: 'petsOwned', rewardCurrency: 50000 }
];

// Upgrade costs scale: base * (1.15 ^ level)
const UPGRADE_BASE_COSTS = {
  globalClick: 50,
  globalIdle: 50,
  luck: 200,
  critChance: 300,
  critMult: 500
};

// Prestige formula: floor(sqrt(totalCurrencyEarned / 1e6))
const PRESTIGE_THRESHOLD = 1000000;

// Ascension formula: available after 5 prestiges and 50M total earned
const ASCENSION_PRESTIGE_REQ = 5;
const ASCENSION_CURRENCY_REQ = 50000000;

// Pet crate cost
const PET_CRATE_COST = 5000;

module.exports = {
  PHONES,
  PETS,
  QUESTS,
  UPGRADE_BASE_COSTS,
  PRESTIGE_THRESHOLD,
  ASCENSION_PRESTIGE_REQ,
  ASCENSION_CURRENCY_REQ,
  PET_CRATE_COST
};
