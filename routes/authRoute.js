const express = require('express');
const authController = require('../controllers/authController');
const { isAuthenticated, isGuest } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/register', isGuest, authController.showRegister);
router.post('/register', isGuest, authController.register);
router.get('/login', isGuest, authController.showLogin);
router.post('/login', isGuest, authController.login);
router.post('/logout', isAuthenticated, authController.logout);
router.get('/profile', isAuthenticated, authController.showProfile);

module.exports = router;
