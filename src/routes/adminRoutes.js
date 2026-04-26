const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {
  getAllUsers, getUserById, updateUser, givePet, givePhone, deleteUser,
  getAllEvents, createEvent, toggleEvent
} = require('../controllers/adminController');

router.use(authMiddleware, adminMiddleware);

router.get('/users', getAllUsers);
router.get('/user/:id', getUserById);
router.put('/user/:id', updateUser);
router.post('/user/:id/give-pet', givePet);
router.post('/user/:id/give-phone', givePhone);
router.delete('/user/:id', deleteUser);

router.get('/events', getAllEvents);
router.post('/events', createEvent);
router.post('/events/:id/toggle', toggleEvent);

module.exports = router;
