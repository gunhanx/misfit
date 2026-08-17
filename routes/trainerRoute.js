const express = require('express');
const trainerController = require('../controllers/trainerController');

const router = express.Router();

router.get('/', trainerController.showHomePage);
router.get('/trainers', trainerController.listTrainers);
router.get('/trainers/:id', trainerController.showTrainerProfile);

module.exports = router;
