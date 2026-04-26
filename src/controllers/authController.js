const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const GameData = require('../models/GameData');
const env = require('../config/env');
const { validateUsername, validatePassword, validateEmail } = require('../utils/validators');
const { PHONES, QUESTS } = require('../utils/gameConstants');

const createToken = (userId) => {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: '7d' });
};

const signup = async (req, res, next) => {
  try {
    const { username, password, email } = req.body;

    const usernameError = validateUsername(username);
    if (usernameError) return res.status(400).json({ success: false, message: usernameError });

    const passwordError = validatePassword(password);
    if (passwordError) return res.status(400).json({ success: false, message: passwordError });

    if (email) {
      const emailError = validateEmail(email);
      if (emailError) return res.status(400).json({ success: false, message: emailError });
    }

    const existingUser = await User.findOne({ username: username.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Username already taken' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = new User({
      username: username.toLowerCase(),
      email: email ? email.toLowerCase() : undefined,
      passwordHash
    });

    await user.save();

    // Create initial game data
    const starterPhone = PHONES.find(p => p.phoneId === 'phone_001');
    const initialQuests = QUESTS.map(q => ({
      questId: q.questId,
      target: q.target,
      current: 0,
      completed: false,
      claimed: false
    }));

    const gameData = new GameData({
      userId: user._id,
      currentPhoneId: 'phone_001',
      phonesOwned: [{
        phoneId: starterPhone.phoneId,
        name: starterPhone.name,
        rarity: starterPhone.rarity,
        baseClickPower: starterPhone.baseClickPower,
        basePassiveIncome: starterPhone.basePassiveIncome,
        unlockCost: starterPhone.unlockCost,
        mutations: []
      }],
      currency: 0,
      totalCurrencyEarned: 0,
      clickPower: starterPhone.baseClickPower,
      passiveIncome: starterPhone.basePassiveIncome,
      prestigePoints: 0,
      totalPrestiges: 0,
      ascensionPoints: 0,
      totalAscensions: 0,
      luck: 1,
      critChance: 0.05,
      critMultiplier: 2,
      petsOwned: [],
      upgrades: { globalClickLevel: 0, globalIdleLevel: 0, luckLevel: 0, critChanceLevel: 0, critMultLevel: 0 },
      questsProgress: initialQuests
    });

    await gameData.save();

    const token = createToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        isAdmin: user.isAdmin
      }
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }

    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.isBanned) {
      return res.status(403).json({ success: false, message: 'Account banned' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = createToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        username: user.username,
        isAdmin: user.isAdmin
      }
    });
  } catch (err) {
    next(err);
  }
};

const me = async (req, res, next) => {
  try {
    res.json({
      success: true,
      user: {
        id: req.user._id,
        username: req.user.username,
        isAdmin: req.user.isAdmin
      }
    });
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, login, me, logout };
