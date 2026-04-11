
// 使用我们自己的模拟实现代替真实的Sequelize
import { sequelize, Model, DataTypes } from '../config/database.js';

// 角色模型定义
const Role = sequelize.define('Role', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  roleCode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    comment: '角色编码'
  },
  roleName: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '角色名称'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '角色描述'
  },
  permissions: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: 'dashboard',
    comment: '角色权限（多个权限用逗号分隔）'
  },
  status: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: '角色状态：1启用 0禁用'
  }
}, {
  tableName: 'roles',
  timestamps: true
});

export default Role;