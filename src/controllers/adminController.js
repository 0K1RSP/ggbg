const User = require('../models/User');
const GameData = require('../models/GameData');
const Event = require('../models/Event');
const { PHONES, PETS } = require('../utils/gameConstants');

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const gameData = await GameData.findOne({ userId: user._id });
    res.json({ success: true, user, gameData });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { currency, prestigePoints, ascensionPoints, isBanned } = req.body;
    const gd = await GameData.findOne({ userId: req.params.id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    if (typeof currency === 'number') gd.currency = currency;
    if (typeof prestigePoints === 'number') gd.prestigePoints = prestigePoints;
    if (typeof ascensionPoints === 'number') gd.ascensionPoints = ascensionPoints;

    await gd.save();

    if (typeof isBanned === 'boolean') {
      const user = await User.findById(req.params.id);
      if (user) {
        user.isBanned = isBanned;
        await user.save();
      }
    }

    res.json({ success: true, message: 'User updated' });
  } catch (err) {
    next(err);
  }
};

const givePet = async (req, res, next) => {
  try {
    const { petId } = req.body;
    const petDef = PETS.find(p => p.petId === petId);
    if (!petDef) return res.status(400).json({ success: false, message: 'Invalid pet' });

    const gd = await GameData.findOne({ userId: req.params.id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    if (gd.petsOwned.some(p => p.petId === petId)) return res.status(400).json({ success: false, message: 'Pet already owned' });

    gd.petsOwned.push({ petId: petDef.petId, name: petDef.name, rarity: petDef.rarity, effects: petDef.effects, level: 1 });
    await gd.save();

    res.json({ success: true, message: 'Pet given' });
  } catch (err) {
    next(err);
  }
};

const givePhone = async (req, res, next) => {
  try {
    const { phoneId } = req.body;
    const phoneDef = PHONES.find(p => p.phoneId === phoneId);
    if (!phoneDef) return res.status(400).json({ success: false, message: 'Invalid phone' });

    const gd = await GameData.findOne({ userId: req.params.id });
    if (!gd) return res.status(404).json({ success: false, message: 'Game data not found' });

    if (gd.phonesOwned.some(p => p.phoneId === phoneId)) return res.status(400).json({ success: false, message: 'Phone already owned' });

    gd.phonesOwned.push({
      phoneId: phoneDef.phoneId, name: phoneDef.name, rarity: phoneDef.rarity,
      baseClickPower: phoneDef.baseClickPower, basePassiveIncome: phoneDef.basePassiveIncome,
      unlockCost: phoneDef.unlockCost, mutations: []
    });
    await gd.save();

    res.json({ success: true, message: 'Phone given' });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await GameData.findOneAndDelete({ userId: req.params.id });
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

const getAllEvents = async (req, res, next) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json({ success: true, data: events });
  } catch (err) {
    next(err);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const { name, type, multiplier, durationMinutes, isGlobal } = req.body;

    const validTypes = ['clickBoost', 'idleBoost', 'luckBoost', 'currencyRain', 'globalMultiplier'];
    if (!validTypes.includes(type)) return res.status(400).json({ success: false, message: 'Invalid event type' });

    const event = new Event({
      name, type, multiplier: multiplier || 1,
      startAt: new Date(),
      endAt: new Date(Date.now() + (durationMinutes || 30) * 60000),
      isGlobal: isGlobal || false,
      isActive: true,
      createdBy: req.user._id
    });

    await event.save();
    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
};

const toggleEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    event.isActive = !event.isActive;
    await event.save();

    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllUsers, getUserById, updateUser, givePet, givePhone, deleteUser,
  getAllEvents, createEvent, toggleEvent
};
