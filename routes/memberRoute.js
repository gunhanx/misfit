const express = require('express');
const memberController = require('../controllers/memberController');
const { isAuthenticated, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get(
  '/member/dashboard',
  isAuthenticated,
  authorizeRoles('member'),
  memberController.showDashboard,
);

module.exports = router;
