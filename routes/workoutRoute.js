const express = require('express');
const workoutController = require('../controllers/workoutController');
const memberAssignmentController = require('../controllers/memberAssignmentController');
const { isAuthenticated, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use('/trainer', isAuthenticated, authorizeRoles('trainer'));

router.get('/trainer/dashboard', workoutController.showDashboard);
router.get('/trainer/workouts/new', workoutController.showNewWorkout);
router.post('/trainer/workouts', workoutController.createWorkout);
router.get('/trainer/workouts/:id/members', memberAssignmentController.showWorkoutMembers);
router.post('/trainer/workouts/:id/members', memberAssignmentController.assignMember);
router.delete(
  '/trainer/workouts/:id/members/:memberId',
  memberAssignmentController.removeMember,
);
router.get('/trainer/workouts/:id/edit', workoutController.showEditWorkout);
router.put('/trainer/workouts/:id', workoutController.updateWorkout);
router.delete('/trainer/workouts/:id', workoutController.deleteWorkout);

module.exports = router;
