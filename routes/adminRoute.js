const express = require('express');
const adminController = require('../controllers/adminController');
const { isAuthenticated, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use('/admin', isAuthenticated, authorizeRoles('admin'));

router.get('/admin/dashboard', adminController.dashboard);
router.get('/admin/users', adminController.listUsers);
router.get('/admin/users/new', adminController.showNewUser);
router.post('/admin/users', adminController.createUser);
router.get('/admin/workouts', adminController.listWorkouts);
router.get('/admin/messages', adminController.listMessages);
router.delete('/admin/messages/:id', adminController.deleteMessage);

module.exports = router;
