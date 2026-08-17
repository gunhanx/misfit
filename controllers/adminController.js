const mongoose = require('mongoose');
const User = require('../models/User');
const Workout = require('../models/Workout');
const Message = require('../models/Message');

const allowedRoles = ['member', 'trainer', 'admin'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getStringValue = (value) => (typeof value === 'string' ? value.trim() : '');

const getUserInput = (body) => ({
  name: getStringValue(body.name),
  email: getStringValue(body.email).toLowerCase(),
  password: typeof body.password === 'string' ? body.password : '',
  passwordConfirm: typeof body.passwordConfirm === 'string' ? body.passwordConfirm : '',
  role: getStringValue(body.role).toLowerCase(),
});

const validateUserInput = (formData) => {
  const errors = [];

  if (!formData.name || !formData.email || !formData.password || !formData.passwordConfirm || !formData.role) {
    errors.push('All fields are required.');
  }

  if (formData.email && !emailPattern.test(formData.email)) {
    errors.push('Please enter a valid email address.');
  }

  if (formData.password && formData.password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (
    formData.password
    && formData.passwordConfirm
    && formData.password !== formData.passwordConfirm
  ) {
    errors.push('Password confirmation does not match.');
  }

  if (formData.role && !allowedRoles.includes(formData.role)) {
    errors.push('Role must be member, trainer, or admin.');
  }

  return errors;
};

const renderNewUser = (res, errors = [], formData = {}, status = 200) =>
  res.status(status).render('admin/new-user', {
    title: 'Create User | Admin | Misfit',
    currentPage: 'admin-dashboard',
    errors,
    formData: {
      name: formData.name || '',
      email: formData.email || '',
      role: formData.role || 'member',
    },
  });

const dashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalMembers, totalTrainers, totalAdmins, totalWorkouts, totalMessages] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: 'member' }),
        User.countDocuments({ role: 'trainer' }),
        User.countDocuments({ role: 'admin' }),
        Workout.countDocuments(),
        Message.countDocuments(),
      ]);

    return res.render('admin/dashboard', {
      title: 'Admin Dashboard | Misfit',
      currentPage: 'admin-dashboard',
      stats: {
        totalUsers,
        totalMembers,
        totalTrainers,
        totalAdmins,
        totalWorkouts,
        totalMessages,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await User.find({})
      .select('name email role createdAt')
      .sort({ createdAt: -1 });

    return res.render('admin/users', {
      title: 'Users | Admin | Misfit',
      currentPage: 'admin-dashboard',
      users,
    });
  } catch (error) {
    return next(error);
  }
};

const showNewUser = (req, res) => renderNewUser(res);

const createUser = async (req, res, next) => {
  const formData = getUserInput(req.body);
  const errors = validateUserInput(formData);

  if (errors.length > 0) {
    return renderNewUser(res, errors, formData, 400);
  }

  try {
    const existingUser = await User.exists({ email: formData.email });

    if (existingUser) {
      return renderNewUser(res, ['An account with this email already exists.'], formData, 409);
    }

    await User.create({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
    });

    return res.redirect('/admin/users');
  } catch (error) {
    if (error?.code === 11000) {
      return renderNewUser(res, ['An account with this email already exists.'], formData, 409);
    }

    if (error.name === 'ValidationError') {
      return renderNewUser(
        res,
        Object.values(error.errors).map((item) => item.message),
        formData,
        400,
      );
    }

    return next(error);
  }
};

const listWorkouts = async (req, res, next) => {
  try {
    const workouts = await Workout.find({})
      .populate('trainer', 'name')
      .sort({ createdAt: -1 });

    return res.render('admin/workouts', {
      title: 'Workouts | Admin | Misfit',
      currentPage: 'admin-dashboard',
      workouts,
    });
  } catch (error) {
    return next(error);
  }
};

const listMessages = async (req, res, next) => {
  try {
    const messages = await Message.find({}).sort({ createdAt: -1 });

    return res.render('admin/messages', {
      title: 'Messages | Admin | Misfit',
      currentPage: 'admin-dashboard',
      messages,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteMessage = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send('Message not found.');
    }

    const message = await Message.findByIdAndDelete(req.params.id);

    if (!message) {
      return res.status(404).send('Message not found.');
    }

    return res.redirect('/admin/messages');
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  dashboard,
  listUsers,
  showNewUser,
  createUser,
  listWorkouts,
  listMessages,
  deleteMessage,
};
