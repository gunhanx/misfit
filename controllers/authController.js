const User = require('../models/User');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const startUserSession = (req, userId) =>
  new Promise((resolve, reject) => {
    req.session.regenerate((regenerateError) => {
      if (regenerateError) {
        reject(regenerateError);
        return;
      }

      req.session.userId = userId.toString();
      req.session.save((saveError) => {
        if (saveError) {
          reject(saveError);
          return;
        }

        resolve();
      });
    });
  });

const renderRegister = (res, errors = [], formData = {}, status = 200) =>
  res.status(status).render('register', {
    title: 'Register | Misfit',
    currentPage: 'register',
    errors,
    formData,
  });

const renderLogin = (res, errors = [], formData = {}, status = 200) =>
  res.status(status).render('login', {
    title: 'Login | Misfit',
    currentPage: 'login',
    errors,
    formData,
  });

const showRegister = (req, res) => renderRegister(res);

const register = async (req, res, next) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;
  const passwordConfirm = req.body.passwordConfirm;
  const errors = [];
  const formData = { name: name || '', email: email || '' };

  if (!name || !email || !password || !passwordConfirm) {
    errors.push('All fields are required.');
  }

  if (email && !emailPattern.test(email)) {
    errors.push('Please enter a valid email address.');
  }

  if (password && password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (password && passwordConfirm && password !== passwordConfirm) {
    errors.push('Password confirmation does not match.');
  }

  if (errors.length > 0) {
    return renderRegister(res, errors, formData, 400);
  }

  try {
    const existingUser = await User.exists({ email });

    if (existingUser) {
      return renderRegister(res, ['An account with this email already exists.'], formData, 409);
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'member',
    });

    await startUserSession(req, user._id);
    return res.redirect('/profile');
  } catch (error) {
    if (error?.code === 11000) {
      return renderRegister(res, ['An account with this email already exists.'], formData, 409);
    }

    return next(error);
  }
};

const showLogin = (req, res) => renderLogin(res);

const login = async (req, res, next) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;
  const formData = { email: email || '' };

  if (!email || !password) {
    return renderLogin(res, ['Email and password are required.'], formData, 400);
  }

  try {
    const user = await User.findOne({ email }).select('+password');
    const passwordMatches = user ? await user.comparePassword(password) : false;

    if (!user || !passwordMatches) {
      return renderLogin(res, ['Invalid email or password.'], formData, 401);
    }

    await startUserSession(req, user._id);
    return res.redirect('/profile');
  } catch (error) {
    return next(error);
  }
};

const logout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) {
      next(error);
      return;
    }

    res.clearCookie('connect.sid');
    res.redirect('/');
  });
};

const showProfile = (req, res) => {
  res.render('profile', {
    title: 'Profile | Misfit',
    currentPage: 'profile',
  });
};

module.exports = {
  showRegister,
  register,
  showLogin,
  login,
  logout,
  showProfile,
};
