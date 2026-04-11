// 使用我们自己的模拟实现代替真实的Sequelize
import { sequelize, Model, DataTypes } from '../config/database.js';

const Room = sequelize.define('Room', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  roomNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    comment: '房间号'
  },
  roomType: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: '房间类型'
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '空闲',
    comment: '房间状态'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
    comment: '房间价格'
  },
  floor: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: '楼层'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '房间描述'
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: '容纳人数'
  },
  area: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
    comment: '房间面积'
  },
  amenities: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: '房间设施'
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'rooms',
  timestamps: true
});

export default Room;