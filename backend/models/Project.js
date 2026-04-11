// 使用我们自己的模拟实现代替真实的Sequelize
import { sequelize, Model, DataTypes } from '../config/database.js';
import Group from './Group.js';

const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  projectName: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'active'
  },
  groupId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Group,
      key: 'id'
    }
  },
  createdBy: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    onUpdate: DataTypes.NOW
  }
}, {
  tableName: 'projects',
  timestamps: true
});

// 关联关系
Project.belongsTo(Group, { foreignKey: 'groupId', as: 'group' });

export default Project;