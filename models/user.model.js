const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Assignment requirement: define the Users model using sequelize.define().
const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: { msg: 'Please provide a valid email address.' },
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        checkPasswordLength() {
          if (typeof this.password !== 'string' || this.password.length <= 6) {
            throw new Error('Password must be greater than 6 characters.');
          }
        },
      },
    },
    role: {
      type: DataTypes.ENUM('user', 'admin'),
      allowNull: false,
      defaultValue: 'user',
    },
  },
  {
    tableName: 'users',
    timestamps: true,
    hooks: {
      // Assignment requirement: checkNameLength is called from beforeCreate.
      beforeCreate(user) {
        user.checkNameLength();
      },
    },
  }
);

User.prototype.checkNameLength = function checkNameLength() {
  if (typeof this.name !== 'string' || this.name.trim().length <= 2) {
    throw new Error('Name must be greater than 2 characters.');
  }
};

module.exports = User;
