# Misfit

Misfit is a role-based fitness web application built from an HTML fitness template. It provides public fitness content, secure account access, trainer workout management, member workout assignments, contact-message storage, and a small administrative area.

## Technologies

- Node.js and Express
- EJS templates
- MongoDB and Mongoose
- Express sessions
- bcrypt password hashing
- Bootstrap and the original Misfit static assets

## Features

- Public Home, About, Trainers, Gallery, and Contact pages
- Dynamic public trainer listing and trainer workout profiles
- Registration, login, logout, and protected profiles
- Public registration restricted to member accounts
- Trainer-owned workout creation, editing, and deletion
- Trainer-managed member workout assignments
- Member dashboard containing assigned workouts
- Contact-message validation and MongoDB storage
- Admin dashboard, user creation, workout listing, and message management

## User Roles

- **Member:** views assigned workouts
- **Trainer:** manages owned workouts and their member assignments
- **Admin:** reviews application statistics, users, workouts, and contact messages

## Local Installation

1. Install Node.js and ensure a MongoDB server is available.
2. Install the project dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and provide local values.
4. Start MongoDB if it is not already running.
5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:3000`.

For a normal production-style start, use `npm start`.

## Environment Variables

```env
MONGODB_URI=mongodb://127.0.0.1:27017/misfit
PORT=3000
SESSION_SECRET=replace_with_a_secure_secret
```

- `MONGODB_URI`: MongoDB connection string
- `PORT`: HTTP server port
- `SESSION_SECRET`: private value used to sign sessions

Never commit the real `.env` file or expose its secret values.

## Main Routes

### Public

- `/` — Home
- `/about` — About
- `/trainers` — Trainer listing
- `/trainers/:id` — Trainer profile
- `/gallery` — Gallery
- `/contact` — Contact form
- `/register` and `/login` — Account access

### Authenticated Areas

- `/member/dashboard` — Member assignments
- `/trainer/dashboard` — Trainer workouts
- `/admin/dashboard` — Administration overview

## Project Structure

```text
config/         MongoDB connection configuration
controllers/    Request and application logic
middlewares/    Authentication and role authorization
models/         Mongoose models
routes/         Express route definitions
public/         CSS, JavaScript, images, and fonts
views/          EJS pages and shared partials
app.js          Application entry point
```

Public registration always creates a user with the `member` role. Trainer and admin accounts must be created through an authorized administrative workflow or another controlled development process.
