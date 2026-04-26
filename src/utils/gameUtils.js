const { PHONES, PETS, UPGRADE_BASE_COSTS } = require('./gameConstants');

const getUpgradeCost = (type, level) => {
  const base = UPGRADE_BASE_COSTS[type] || 50;
  return Math.floor(base * Math.pow(1.15, level));
};

const computeStats = (gd) => {
  const phone = PHONES.find(p => p.phoneId === gd.currentPhoneId) || PHONES[0];
  let clickPower = phone.baseClickPower;
  let passiveIncome = phone.basePassiveIncome;
  let luck = 1;
  let critChance = 0.05;
  let critMultiplier = 2;

  // Global upgrades
  clickPower *= (1 + gd.upgrades.globalClickLevel * 0.10);
  passiveIncome *= (1 + gd.upgrades.globalIdleLevel * 0.10);
  luck += gd.upgrades.luckLevel * 0.05;
  critChance += gd.upgrades.critChanceLevel * 0.02;
  critMultiplier += gd.upgrades.critMultLevel * 0.10;

  // Pets
  for (const pet of gd.petsOwned) {
    if (pet.effects.clickMultiplier) clickPower *= (1 + pet.effects.clickMultiplier);
    if (pet.effects.passiveMultiplier) passiveIncome *= (1 + pet.effects.passiveMultiplier);
    if (pet.effects.luckBonus) luck += pet.effects.luckBonus;
    if (pet.effects.critChanceBonus) critChance += pet.effects.critChanceBonus;
    if (pet.effects.critMultiplierBonus) critMultiplier += pet.effects.critMultiplierBonus;
  }

  // Mutations on current phone
  const currentPhoneOwned = gd.phonesOwned.find(p => p.phoneId === gd.currentPhoneId);
  if (currentPhoneOwned && currentPhoneOwned.mutations) {
    for (const mut of currentPhoneOwned.mutations) {
      if (mut.effects.clickMultiplier) clickPower *= mut.effects.clickMultiplier;
      if (mut.effects.passiveMultiplier) passiveIncome *= mut.effects.passiveMultiplier;
      if (mut.effects.critChanceMultiplier) critChance *= mut.effects.critChanceMultiplier;
      if (mut.effects.critMultiplier) critMultiplier *= mut.effects.critMultiplier;
    }
  }

  // Ascension bonus
  if (gd.totalAscensions > 0) {
    clickPower *= (1 + gd.totalAscensions * 0.25);
    passiveIncome *= (1 + gd.totalAscensions * 0.25);
  }

  return {
    clickPower: Math.max(1, Math.floor(clickPower)),
    passiveIncome: Math.max(0, Math.floor(passiveIncome)),
    luck: Math.max(1, parseFloat(luck.toFixed(2))),
    critChance: Math.min(1, Math.max(0, parseFloat(critChance.toFixed(4)))),
    critMultiplier: Math.max(1.5, parseFloat(critMultiplier.toFixed(2)))
  };
};

const recalcQuests = (gd) => {
  const { QUESTS } = require('./gameConstants');
  for (const quest of gd.questsProgress) {
    const def = QUESTS.find(q => q.questId === quest.questId);
    if (!def || quest.completed) continue;

    let current = 0;
    switch (def.type) {
      case 'currency': current = gd.totalCurrencyEarned; break;
      case 'phonesOwned': current = gd.phonesOwned.length; break;
      case 'prestiges': current = gd.totalPrestiges; break;
      case 'ascensions': current = gd.totalAscensions; break;
      case 'petsOwned': current = gd.petsOwned.length; break;
    }
    quest.current = current;
    if (current >= quest.target) {
      quest.completed = true;
    }
  }
};

module.exports = { getUpgradeCost, computeStats, recalcQuests };
