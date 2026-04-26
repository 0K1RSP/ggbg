const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getUserData, updateGame, buyPhone, equipPhone, buyUpgrade, buyPetCrate,
  prestige, ascend, claimQuest, getLeaderboard
} = require('../controllers/gameController');

router.get('/data', authMiddleware, getUserData);
router.post('/update', authMiddleware, updateGame);
router.post('/buy/phone', authMiddleware, buyPhone);
router.post('/equip/phone', authMiddleware, equipPhone);
router.post('/buy/upgrade', authMiddleware, buyUpgrade);
router.post('/buy/pet-crate', authMiddleware, buyPetCrate);
router.post('/prestige', authMiddleware, prestige);
router.post('/ascend', authMiddleware, ascend);
router.post('/claim-quest', authMiddleware, claimQuest);
router.get('/leaderboard', getLeaderboard);

module.exports = router;
