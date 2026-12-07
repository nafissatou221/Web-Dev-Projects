const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: { msg: 'Name is required.' } }
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: { isEmail: { msg: 'Enter a valid email address.' } },
      set(value) {
        this.setDataValue('email', String(value).trim().toLowerCase());
      }
    },
    passwordHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'password_hash'
    },
    currency: {
      type: DataTypes.ENUM('XOF', 'EUR', 'USD'),
      allowNull: false,
      defaultValue: 'XOF'
    },
    theme: {
      type: DataTypes.ENUM('Light', 'Dark'),
      allowNull: false,
      defaultValue: 'Light'
    },
    role: {
      type: DataTypes.ENUM('user', 'admin'),
      allowNull: false,
      defaultValue: 'user'
    }
  },
  { tableName: 'users' }
);

// Never expose the password hash (or any other sensitive field) in API responses.
User.prototype.toJSON = function toJSON() {
  const { passwordHash, ...safeValues } = this.get();
  return safeValues;
};

module.exports = User;
