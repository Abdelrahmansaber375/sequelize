const { User } = require('../models/associations');
const { UniqueConstraintError, ValidationError } = require('sequelize');

// POST /users/signup
const signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const user = User.build({ name, email, password, role });
    await user.save();

    return res.status(201).json({ message: 'User added successfully.' });
  } catch (error) {
    if (error instanceof ValidationError || error.name === 'SequelizeValidationError') {
      const validationMessages = Array.isArray(error.errors) && error.errors.length
        ? error.errors.map((item) => item.message)
        : [error.message];
      return res.status(400).json({
        message: 'Validation error.',
        errors: validationMessages,
      });
    }
    if (error.message === 'Name must be greater than 2 characters.') {
      return res.status(400).json({
        message: 'Validation error.',
        errors: [error.message],
      });
    }
    if (error instanceof UniqueConstraintError || error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Email already exists.' });
    }
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// PUT /users/:id
const createOrUpdateUser = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'A valid user id is required.' });
    }

    const { name, email, password, role } = req.body;
    await User.upsert(
      { id, name, email, password, role },
      { validate: false }
    );

    return res.status(200).json({ message: 'User created or updated successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// GET /users/by-email?email=...
const getUserByEmail = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email query parameter is required.' });

    const user = await User.findOne({
      where: { email },
      attributes: { exclude: ['password'] },
    });
    if (!user) return res.status(404).json({ message: 'no user found' });

    return res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET /user/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['role', 'password'] },
    });
    if (!user) return res.status(404).json({ message: 'no user found' });

    return res.status(200).json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

module.exports = { signup, createOrUpdateUser, getUserByEmail, getUserById };
