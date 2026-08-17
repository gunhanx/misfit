const mongoose = require('mongoose');
const Workout = require('../models/Workout');

const allowedLevels = ['beginner', 'intermediate', 'advanced'];

const getWorkoutInput = (body) => ({
  title: body.title?.trim() || '',
  description: body.description?.trim() || '',
  category: body.category?.trim() || '',
  duration: body.duration?.toString().trim() || '',
  level: body.level?.trim().toLowerCase() || '',
});

const validateWorkout = (formData) => {
  const errors = [];

  if (!formData.title) {
    errors.push('Title is required.');
  }

  if (!formData.description) {
    errors.push('Description is required.');
  }

  if (!formData.category) {
    errors.push('Category is required.');
  }

  if (!formData.duration) {
    errors.push('Duration is required.');
  } else if (!Number.isFinite(Number(formData.duration))) {
    errors.push('Duration must be numeric.');
  } else if (Number(formData.duration) <= 0) {
    errors.push('Duration must be greater than zero.');
  }

  if (!formData.level) {
    errors.push('Level is required.');
  } else if (!allowedLevels.includes(formData.level)) {
    errors.push('Level must be beginner, intermediate, or advanced.');
  }

  return errors;
};

const findOwnedWorkout = (workoutId, trainerId) => {
  if (!mongoose.isValidObjectId(workoutId)) {
    return null;
  }

  return Workout.findOne({ _id: workoutId, trainer: trainerId });
};

const renderNewForm = (res, errors = [], formData = {}, status = 200) =>
  res.status(status).render('trainer/new-workout', {
    title: 'New Workout | Misfit',
    currentPage: 'trainer-dashboard',
    errors,
    formData: { level: 'beginner', ...formData },
  });

const renderEditForm = (res, workout, errors = [], formData = null, status = 200) =>
  res.status(status).render('trainer/edit-workout', {
    title: 'Edit Workout | Misfit',
    currentPage: 'trainer-dashboard',
    errors,
    workout,
    formData: formData || {
      title: workout.title,
      description: workout.description,
      category: workout.category,
      duration: workout.duration,
      level: workout.level,
    },
  });

const showDashboard = async (req, res, next) => {
  try {
    const workouts = await Workout.find({ trainer: req.session.userId }).sort({ createdAt: -1 });

    return res.render('trainer/dashboard', {
      title: 'Trainer Dashboard | Misfit',
      currentPage: 'trainer-dashboard',
      workouts,
    });
  } catch (error) {
    return next(error);
  }
};

const showNewWorkout = (req, res) => renderNewForm(res);

const createWorkout = async (req, res, next) => {
  const formData = getWorkoutInput(req.body);
  const errors = validateWorkout(formData);

  if (errors.length > 0) {
    return renderNewForm(res, errors, formData, 400);
  }

  try {
    await Workout.create({
      title: formData.title,
      description: formData.description,
      category: formData.category,
      duration: Number(formData.duration),
      level: formData.level,
      trainer: req.session.userId,
    });

    return res.redirect('/trainer/dashboard');
  } catch (error) {
    if (error.name === 'ValidationError') {
      return renderNewForm(res, Object.values(error.errors).map((item) => item.message), formData, 400);
    }

    return next(error);
  }
};

const showEditWorkout = async (req, res, next) => {
  try {
    const workout = await findOwnedWorkout(req.params.id, req.session.userId);

    if (!workout) {
      return res.status(404).send('Workout not found.');
    }

    return renderEditForm(res, workout);
  } catch (error) {
    return next(error);
  }
};

const updateWorkout = async (req, res, next) => {
  const formData = getWorkoutInput(req.body);
  const errors = validateWorkout(formData);

  try {
    const workout = await findOwnedWorkout(req.params.id, req.session.userId);

    if (!workout) {
      return res.status(404).send('Workout not found.');
    }

    if (errors.length > 0) {
      return renderEditForm(res, workout, errors, formData, 400);
    }

    workout.title = formData.title;
    workout.description = formData.description;
    workout.category = formData.category;
    workout.duration = Number(formData.duration);
    workout.level = formData.level;
    await workout.save();

    return res.redirect('/trainer/dashboard');
  } catch (error) {
    if (error.name === 'ValidationError') {
      const workout = await findOwnedWorkout(req.params.id, req.session.userId);
      return renderEditForm(
        res,
        workout,
        Object.values(error.errors).map((item) => item.message),
        formData,
        400,
      );
    }

    return next(error);
  }
};

const deleteWorkout = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send('Workout not found.');
    }

    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      trainer: req.session.userId,
    });

    if (!workout) {
      return res.status(404).send('Workout not found.');
    }

    return res.redirect('/trainer/dashboard');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  showDashboard,
  showNewWorkout,
  createWorkout,
  showEditWorkout,
  updateWorkout,
  deleteWorkout,
};
