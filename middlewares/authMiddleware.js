const User = require('../models/User');

const loadCurrentUser = async (req, res, next) => {
  res.locals.currentUser = null;
  req.user = null;

  if (!req.session.userId) {
    return next();
  }

  try {
    const user = await User.findById(req.session.userId).select('name email role');

    if (!user) {
      delete req.session.userId;
      return next();
    }

    const currentUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    req.user = currentUser;
    res.locals.currentUser = currentUser;
    return next();
  } catch (error) {
    return next(error);
  }
};

const isAuthenticated = (req, res, next) => {
  if (req.user) {
    return next();
  }

  return res.redirect('/login');
};

const isGuest = (req, res, next) => {
  if (!req.user) {
    return next();
  }

  return res.redirect('/profile');
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.redirect('/login');
  }

  if (!roles.includes(req.user.role)) {
    return res.status(403).send('Forbidden');
  }

  return next();
};

module.exports = {
  loadCurrentUser,
  isAuthenticated,
  isGuest,
  authorizeRoles,
};
