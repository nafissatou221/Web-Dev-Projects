const sequelize = require('../config/database');
const User = require('./user');
const Task = require('./task');
const Transaction = require('./transaction');

User.hasMany(Task, {
  foreignKey: { name: 'userId', allowNull: false },
  onDelete: 'CASCADE'
});
Task.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Transaction, {
  foreignKey: { name: 'userId', allowNull: false },
  onDelete: 'CASCADE'
});
Transaction.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, Task, Transaction };
