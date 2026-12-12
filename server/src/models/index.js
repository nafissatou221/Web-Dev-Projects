import sequelize from '../config/database.js';
import User from './user.js';
import Task from './task.js';
import Transaction from './transaction.js';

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

export { sequelize, User, Task, Transaction };
