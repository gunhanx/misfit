const mongoose = require('mongoose');
const User = require('../models/User');
const Workout = require('../models/Workout');

const findOwnedWorkout = (workoutId, trainerId) => {
  if (!mongoose.isValidObjectId(workoutId)) {
    return null;
  }

  return Workout.findOne({ _id: workoutId, trainer: trainerId });
};

const renderMembersPage = async (res, workout, errors = [], status = 200) => {
  await workout.populate('members', 'name email');

  const assignedMemberIds = workout.members.map((member) => member._id);
  const availableMembers = await User.find({
    role: 'member',
    _id: { $nin: assignedMemberIds },
  })
    .select('name email')
    .sort({ name: 1 });

  return res.status(status).render('trainer/workout-members', {
    title: `Manage Members | ${workout.title} | Misfit`,
    currentPage: 'trainer-dashboard',
    workout,
    availableMembers,
    errors,
  });
};

const showWorkoutMembers = async (req, res, next) => {
  try {
    const workout = await findOwnedWorkout(req.params.id, req.session.userId);

    if (!workout) {
      return res.status(404).send('Workout not found.');
    }

    return renderMembersPage(res, workout);
  } catch (error) {
    return next(error);
  }
};

const assignMember = async (req, res, next) => {
  try {
    const workout = await findOwnedWorkout(req.params.id, req.session.userId);

    if (!workout) {
      return res.status(404).send('Workout not found.');
    }

    const memberId = req.body.memberId;

    if (!mongoose.isValidObjectId(memberId)) {
      return renderMembersPage(res, workout, ['Please select a valid member.'], 400);
    }

    const member = await User.findOne({ _id: memberId, role: 'member' }).select('_id');

    if (!member) {
      return renderMembersPage(res, workout, ['The selected account is not an available member.'], 400);
    }

    const result = await Workout.updateOne(
      {
        _id: workout._id,
        trainer: req.session.userId,
        members: { $ne: member._id },
      },
      { $addToSet: { members: member._id } },
    );

    if (result.modifiedCount === 0) {
      return renderMembersPage(res, workout, ['This member is already assigned to the workout.'], 409);
    }

    return res.redirect(`/trainer/workouts/${workout._id}/members`);
  } catch (error) {
    return next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const workout = await findOwnedWorkout(req.params.id, req.session.userId);

    if (!workout) {
      return res.status(404).send('Workout not found.');
    }

    if (!mongoose.isValidObjectId(req.params.memberId)) {
      return res.status(400).send('Invalid member.');
    }

    const result = await Workout.updateOne(
      { _id: workout._id, trainer: req.session.userId, members: req.params.memberId },
      { $pull: { members: req.params.memberId } },
    );

    if (result.modifiedCount === 0) {
      return res.status(404).send('Assigned member not found.');
    }

    return res.redirect(`/trainer/workouts/${workout._id}/members`);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  showWorkoutMembers,
  assignMember,
  removeMember,
};
