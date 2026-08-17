const Workout = require('../models/Workout');

const showDashboard = async (req, res, next) => {
  try {
    const workouts = await Workout.find({ members: req.session.userId })
      .populate('trainer', 'name')
      .sort({ createdAt: -1 });

    return res.render('member/dashboard', {
      title: 'Member Dashboard | Misfit',
      currentPage: 'member-dashboard',
      workouts,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { showDashboard };
