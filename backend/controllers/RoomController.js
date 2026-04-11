// 引入房间模型
import Room from '../models/Room.js';
import { Op } from 'sequelize';

class RoomController {
  // 获取房间列表
  static async getRoomList(req, res) {
    try {
      const {
        page = 1,
        pageSize = 10,
        keyword = '',
        status = '',
        roomType = ''
      } = req.query;

      // 构建查询条件
      const where = {};
      
      // 搜索关键词
      if (keyword) {
        where[Op.or] = [
          { roomNumber: { [Op.like]: `%${keyword}%` } },
          { description: { [Op.like]: `%${keyword}%` } }
        ];
      }
      
      // 状态筛选
      if (status) {
        where.status = status;
      }
      
      // 房间类型筛选
      if (roomType) {
        where.roomType = roomType;
      }

      // 查询数据
      const { count, rows } = await Room.findAndCountAll({
        where,
        limit: parseInt(pageSize),
        offset: (parseInt(page) - 1) * parseInt(pageSize),
        order: [['id', 'DESC']]
      });

      res.status(200).json({
        code: 200,
        message: '获取房间列表成功',
        data: {
          current: parseInt(page),
          size: parseInt(pageSize),
          total: count,
          records: rows
        }
      });
    } catch (error) {
      console.error('获取房间列表失败:', error);
      res.status(500).json({
        code: 500,
        message: '获取房间列表失败',
        error: error.message
      });
    }
  }

  // 创建房间
  static async createRoom(req, res) {
    try {
      const roomData = req.body;
      
      // 检查房间号是否已存在
      const existingRoom = await Room.findOne({
        where: { roomNumber: roomData.roomNumber }
      });
      
      if (existingRoom) {
        return res.status(400).json({
          code: 400,
          message: '房间号已存在'
        });
      }

      const newRoom = await Room.create(roomData);
      
      res.status(200).json({
        code: 200,
        message: '创建房间成功',
        data: newRoom
      });
    } catch (error) {
      console.error('创建房间失败:', error);
      res.status(500).json({
        code: 500,
        message: '创建房间失败',
        error: error.message
      });
    }
  }

  // 更新房间
  static async updateRoom(req, res) {
    try {
      const { id } = req.params;
      const roomData = req.body;
      
      // 检查房间是否存在
      const room = await Room.findByPk(id);
      if (!room) {
        return res.status(404).json({
          code: 404,
          message: '房间不存在'
        });
      }

      // 如果更新房间号，检查是否重复
      if (roomData.roomNumber && roomData.roomNumber !== room.roomNumber) {
        const existingRoom = await Room.findOne({
          where: { roomNumber: roomData.roomNumber, id: { [Op.ne]: id } }
        });
        
        if (existingRoom) {
          return res.status(400).json({
            code: 400,
            message: '房间号已存在'
          });
        }
      }

      await room.update(roomData);
      
      res.status(200).json({
        code: 200,
        message: '更新房间成功',
        data: room
      });
    } catch (error) {
      console.error('更新房间失败:', error);
      res.status(500).json({
        code: 500,
        message: '更新房间失败',
        error: error.message
      });
    }
  }

  // 删除房间
  static async deleteRoom(req, res) {
    try {
      const { id } = req.params;
      
      const room = await Room.findByPk(id);
      if (!room) {
        return res.status(404).json({
          code: 404,
          message: '房间不存在'
        });
      }

      await room.destroy();
      
      res.status(200).json({
        code: 200,
        message: '删除房间成功'
      });
    } catch (error) {
      console.error('删除房间失败:', error);
      res.status(500).json({
        code: 500,
        message: '删除房间失败',
        error: error.message
      });
    }
  }

  // 更改房间状态
  static async changeRoomStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const room = await Room.findByPk(id);
      if (!room) {
        return res.status(404).json({
          code: 404,
          message: '房间不存在'
        });
      }

      await room.update({ status });
      
      res.status(200).json({
        code: 200,
        message: '更改房间状态成功',
        data: room
      });
    } catch (error) {
      console.error('更改房间状态失败:', error);
      res.status(500).json({
        code: 500,
        message: '更改房间状态失败',
        error: error.message
      });
    }
  }

  // 获取房间状态列表（用于房间状态页面）
  static async getRoomStatusList(req, res) {
    try {
      const rooms = await Room.findAll({
        order: [['floor', 'ASC'], ['roomNumber', 'ASC']]
      });

      // 为每个房间添加前端页面需要的状态字段
      const roomsWithStatus = rooms.map(room => ({
        id: room.id,
        roomNumber: room.roomNumber,
        roomType: room.roomType,
        status: room.status === '空闲' ? 'free' : room.status === '已入住' ? 'occupied' : room.status === '维修中' ? 'maintenance' : room.status === '已预订' ? 'booked' : room.status,
        floor: room.floor,
        price: room.price,
        capacity: room.capacity,
        description: room.description,
        area: room.area,
        amenities: room.amenities,
        // 添加前端页面需要的额外状态字段
        isCardInserted: room.status === '已入住', // 模拟：已入住房间默认为已插卡
        doorAbnormal: false, // 模拟数据
        deviceFault: false, // 模拟数据
        alerts: [], // 模拟数据
        gatewayStatus: 'online', // 模拟网关在线状态
        createTime: room.createdAt,
        updateTime: room.updatedAt
      }));

      res.status(200).json({
        code: 200,
        message: '获取房间状态列表成功',
        data: roomsWithStatus
      });
    } catch (error) {
      console.error('获取房间状态列表失败:', error);
      res.status(500).json({
        code: 500,
        message: '获取房间状态列表失败',
        error: error.message
      });
    }
  }
}

export default RoomController;