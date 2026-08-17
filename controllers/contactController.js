const Message = require('../models/Message');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getStringValue = (value) => (typeof value === 'string' ? value.trim() : '');

const getContactInput = (body) => ({
  name: getStringValue(body.name),
  email: getStringValue(body.email).toLowerCase(),
  phone: getStringValue(body.phone),
  subject: getStringValue(body.subject),
  message: getStringValue(body.message),
});

const validateContactInput = (formData) => {
  const errors = [];

  if (!formData.name) errors.push('Name is required.');
  if (formData.name.length > 100) errors.push('Name must be 100 characters or fewer.');

  if (!formData.email) {
    errors.push('Email is required.');
  } else if (!emailPattern.test(formData.email)) {
    errors.push('Please enter a valid email address.');
  } else if (formData.email.length > 254) {
    errors.push('Email must be 254 characters or fewer.');
  }

  if (formData.phone.length > 30) errors.push('Phone must be 30 characters or fewer.');

  if (!formData.subject) errors.push('Subject is required.');
  if (formData.subject.length > 150) errors.push('Subject must be 150 characters or fewer.');

  if (!formData.message) errors.push('Message is required.');
  if (formData.message.length > 2000) errors.push('Message must be 2000 characters or fewer.');

  return errors;
};

const renderContactPage = (res, { errors = [], formData = {}, sent = false, status = 200 } = {}) =>
  res.status(status).render('contact', {
    title: 'Contact | Misfit',
    currentPage: 'contact',
    errors,
    formData,
    sent,
  });

const showContactPage = (req, res) =>
  renderContactPage(res, { sent: req.query.sent === '1' });

const createMessage = async (req, res, next) => {
  const formData = getContactInput(req.body);
  const errors = validateContactInput(formData);

  if (errors.length > 0) {
    return renderContactPage(res, { errors, formData, status: 400 });
  }

  try {
    await Message.create({
      name: formData.name,
      email: formData.email,
      phone: formData.phone || undefined,
      subject: formData.subject,
      message: formData.message,
    });

    return res.redirect('/contact?sent=1');
  } catch (error) {
    if (error.name === 'ValidationError') {
      return renderContactPage(res, {
        errors: ['Please check the submitted information and try again.'],
        formData,
        status: 400,
      });
    }

    return next(error);
  }
};

module.exports = {
  showContactPage,
  createMessage,
};
