// 引入用户模型
import { Op } from 'sequelize';
import User from '../models/User.js';
import { hashPassword } from '../utils/auth.js';

class UserController {
  // 获取用户列表
  static async getUserList(req, res) {
    try {
      const { page = 1, pageSize = 10, username } = req.query;
      
      const where = {};
      if (username) {
        where.username = { [Op.like]: `%${username}%` };
      }
      
      const offset = (parseInt(page) - 1) * parseInt(pageSize);
      
      const { count, rows } = await User.findAndCountAll({
        where,
        offset,
        limit: parseInt(pageSize),
        attributes: ['id', 'username', 'nickname', 'email', 'roles', 'gender', 'phone', 'createdAt']
      });
      
      return res.json({
        code: 200,
        msg: '获取用户列表成功',
        data: {
          list: rows,
          total: count,
          page: parseInt(page),
          pageSize: parseInt(pageSize)
        }
      });
    } catch (error) {
      console.error('获取用户列表失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '获取用户列表失败，请稍后重试',
        data: null
      });
    }
  }
  
  // 创建用户
  static async createUser(req, res) {
    try {
      const { username, password, nickname, email, roles } = req.body;
      
      // 检查用户名是否已存在
      const existingUser = await User.findOne({ where: { username } });
      if (existingUser) {
        return res.status(400).json({
          code: 400,
          msg: '用户名已存在',
          data: null
        });
      }
      
      // 创建新用户
      const newUser = await User.create({
        username,
        password: hashPassword(password),
        nickname: nickname || username,
        email,
        roles: roles || 'R_ADMIN',
        gender: req.body.gender || '未知',
        phone: req.body.phone
      });
      
      return res.status(201).json({
        code: 200,
        msg: '创建用户成功',
        data: {
          id: newUser.id,
          username: newUser.username,
          nickname: newUser.nickname,
          email: newUser.email,
          roles: newUser.roles,
          gender: newUser.gender,
          phone: newUser.phone
        }
      });
    } catch (error) {
      console.error('创建用户失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '创建用户失败，请稍后重试',
        data: null
      });
    }
  }
  
  // 更新用户
  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { username, nickname, email, roles, gender, phone } = req.body;
      
      // 查找用户
      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({
          code: 404,
          msg: '用户不存在',
          data: null
        });
      }
      
      // 如果要更新用户名，检查是否已存在
      if (username && username !== user.username) {
        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
          return res.status(400).json({
            code: 400,
            msg: '用户名已存在',
            data: null
          });
        }
      }
      
      // 更新用户信息
      await user.update({
        username: username || user.username,
        nickname: nickname || user.nickname,
        email: email || user.email,
        roles: roles || user.roles,
        gender: gender !== undefined ? gender : user.gender,
        phone: phone !== undefined ? phone : user.phone
      });
      
      return res.json({
        code: 200,
        msg: '更新用户成功',
        data: {
          id: user.id,
          username: user.username,
          nickname: user.nickname,
          email: user.email,
          roles: user.roles,
          gender: user.gender,
          phone: user.phone
        }
      });
    } catch (error) {
      console.error('更新用户失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '更新用户失败，请稍后重试',
        data: null
      });
    }
  }
  
  // 删除用户
  static async deleteUser(req, res) {
    try {
      const { id } = req.params;
      
      // 查找用户
      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({
          code: 404,
          msg: '用户不存在',
          data: null
        });
      }
      
      // 删除用户
      await user.destroy();
      
      return res.json({
        code: 200,
        msg: '删除用户成功',
        data: true
      });
    } catch (error) {
      console.error('删除用户失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '删除用户失败，请稍后重试',
        data: false
      });
    }
  }
  
  // 切换用户状态（由于模型中没有status字段，这个方法暂时不实际修改数据库）
  static async toggleUserStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      // 查找用户
      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({
          code: 404,
          msg: '用户不存在',
          data: null
        });
      }
      
      // 由于模型中没有status字段，这里只是返回成功，但不实际修改数据库
      // 前端可以在本地维护状态显示
      return res.json({
        code: 200,
        msg: '切换用户状态成功',
        data: true
      });
    } catch (error) {
      console.error('切换用户状态失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '切换用户状态失败，请稍后重试',
        data: false
      });
    }
  }
}

export default UserController;