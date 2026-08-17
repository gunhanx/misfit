require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const methodOverride = require('method-override');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoute');
const workoutRoutes = require('./routes/workoutRoute');
const memberRoutes = require('./routes/memberRoute');
const contactRoutes = require('./routes/contactRoute');
const adminRoutes = require('./routes/adminRoute');
const trainerRoutes = require('./routes/trainerRoute');
const { loadCurrentUser } = require('./middlewares/authMiddleware');

const app = express();
const PORT = process.env.PORT || 3000;
const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  throw new Error('SESSION_SECRET is not defined in the environment');
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(methodOverride('_method'));
app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);
app.use(loadCurrentUser);
app.use('/', authRoutes);
app.use('/', workoutRoutes);
app.use('/', memberRoutes);
app.use('/', contactRoutes);
app.use('/', adminRoutes);
app.use('/', trainerRoutes);

app.get('/about', (req, res) => {
  res.render('about', { title: 'About | Misfit', currentPage: 'about' });
});

app.get('/gallery', (req, res) => {
  res.render('gallery', { title: 'Gallery | Misfit', currentPage: 'gallery' });
});

app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Page Not Found | Misfit',
    currentPage: '',
  });
});

app.use((error, req, res, next) => {
  console.error(`Request error: ${error.message}`);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).send('Something went wrong. Please try again.');
});

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Application startup failed: ${error.message}`);
    process.exit(1);
  }
};

startServer();
