const express = require('express');
const contactController = require('../controllers/contactController');

const router = express.Router();

router.get('/contact', contactController.showContactPage);
router.post('/contact', contactController.createMessage);

module.exports = router;
