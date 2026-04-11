// 使用我们自己的模拟实现代替真实的Sequelize
import { sequelize, Model, DataTypes } from '../config/database.js';

class User extends Model {
  // 可以在这里添加实例方法或类方法
}

User.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  nickname: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  // 修改roles字段类型为STRING，允许存储多个角色，以逗号分隔
  roles: {
    type: DataTypes.STRING(255),
    allowNull: true,
    // 将默认值修改为大写的角色编码
    defaultValue: 'R_USER'
  },
  avatar: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  gender: {
    type: DataTypes.STRING(10),
    allowNull: true,
    defaultValue: '未知'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  // status字段暂时注释，等待数据库迁移
  // status: {
  //   type: DataTypes.INTEGER,
  //   allowNull: true,
  //   defaultValue: 1 // 1表示启用，0表示禁用
  // },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  sequelize,
  modelName: 'User',
  tableName: 'users',
  timestamps: true
});

export default User;