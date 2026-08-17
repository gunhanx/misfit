const mongoose = require('mongoose');
const User = require('../models/User');
const Workout = require('../models/Workout');

const trainerImages = ['/images/tra.jpg', '/images/tra0.jpg', '/images/tra1.jpg'];

const getTrainerImage = (index) => trainerImages[index % trainerImages.length];

const getPublicTrainers = async (limit = null) => {
  let query = User.find({ role: 'trainer' }).select('name').sort({ _id: 1 });

  if (limit) {
    query = query.limit(limit);
  }

  const trainers = await query.lean();
  const trainerIds = trainers.map((trainer) => trainer._id);
  const workoutCounts = trainerIds.length
    ? await Workout.aggregate([
        { $match: { trainer: { $in: trainerIds } } },
        { $group: { _id: '$trainer', count: { $sum: 1 } } },
      ])
    : [];
  const countByTrainer = new Map(
    workoutCounts.map((item) => [item._id.toString(), item.count]),
  );

  return trainers.map((trainer, index) => ({
    _id: trainer._id,
    name: trainer.name,
    image: getTrainerImage(index),
    workoutCount: countByTrainer.get(trainer._id.toString()) || 0,
  }));
};

const showHomePage = async (req, res, next) => {
  try {
    const trainers = await getPublicTrainers(3);

    return res.render('index', {
      title: 'Misfit',
      currentPage: 'home',
      trainers,
    });
  } catch (error) {
    return next(error);
  }
};

const listTrainers = async (req, res, next) => {
  try {
    const trainers = await getPublicTrainers();

    return res.render('trainer', {
      title: 'Trainers | Misfit',
      currentPage: 'trainers',
      trainers,
    });
  } catch (error) {
    return next(error);
  }
};

const showTrainerProfile = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send('Trainer not found.');
    }

    const trainer = await User.findOne({
      _id: req.params.id,
      role: 'trainer',
    })
      .select('name')
      .lean();

    if (!trainer) {
      return res.status(404).send('Trainer not found.');
    }

    const [workouts, trainerIndex] = await Promise.all([
      Workout.find({ trainer: trainer._id })
        .select('title description category duration level')
        .sort({ createdAt: -1 })
        .lean(),
      User.countDocuments({ role: 'trainer', _id: { $lt: trainer._id } }),
    ]);

    return res.render('trainer-detail', {
      title: `${trainer.name} | Trainers | Misfit`,
      currentPage: 'trainers',
      trainer: {
        _id: trainer._id,
        name: trainer.name,
        image: getTrainerImage(trainerIndex),
      },
      workouts,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  showHomePage,
  listTrainers,
  showTrainerProfile,
};
