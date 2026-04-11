// 角色管理控制器
import { Op } from 'sequelize';
import Role from '../models/Role.js';

class RoleController {
  // 获取角色列表
  static async getRoleList(req, res) {
    try {
      const { page = 1, pageSize = 10, roleCode, roleName } = req.query;
      
      const where = {};
      if (roleCode) {
        where.roleCode = { [Op.like]: `%${roleCode.toUpperCase()}%` };
      }
      if (roleName) {
        where.roleName = { [Op.like]: `%${roleName}%` };
      }
      
      const offset = (parseInt(page) - 1) * parseInt(pageSize);
      
      const { count, rows } = await Role.findAndCountAll({
        where,
        offset,
        limit: parseInt(pageSize),
        attributes: ['id', 'roleCode', 'roleName', 'description', 'permissions', 'status', 'createdAt', 'updatedAt']
      });
      
      return res.json({
        code: 200,
        msg: '获取角色列表成功',
        data: {
          list: rows,
          total: count,
          page: parseInt(page),
          pageSize: parseInt(pageSize)
        }
      });
    } catch (error) {
      console.error('获取角色列表失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '获取角色列表失败，请稍后重试',
        data: null
      });
    }
  }

  // 创建角色
  static async createRole(req, res) {
    try {
      let { roleCode, roleName, description, permissions, status } = req.body;
      
      // 转换角色编码为大写
      roleCode = roleCode.toUpperCase();
      
      // 检查角色编码是否已存在
      const existingRole = await Role.findOne({ where: { roleCode } });
      if (existingRole) {
        return res.status(400).json({
          code: 400,
          msg: '角色编码已存在',
          data: null
        });
      }
      
      // 创建新角色
      const newRole = await Role.create({
        roleCode,
        roleName,
        description: description || '',
        permissions: permissions || 'dashboard',
        status: status !== undefined ? status : 1
      });
      
      return res.json({
        code: 200,
        msg: '创建角色成功',
        data: {
          id: newRole.id,
          roleCode: newRole.roleCode,
          roleName: newRole.roleName,
          description: newRole.description,
          permissions: newRole.permissions,
          status: newRole.status
        }
      });
    } catch (error) {
      console.error('创建角色失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '创建角色失败，请稍后重试',
        data: null
      });
    }
  }

  // 更新角色
  static async updateRole(req, res) {
    try {
      const { id } = req.params;
      let { roleCode, roleName, description, permissions, status } = req.body;
      
      // 查找角色
      const role = await Role.findByPk(id);
      if (!role) {
        return res.status(404).json({
          code: 404,
          msg: '角色不存在',
          data: null
        });
      }
      
      // 转换角色编码为大写（如果提供了）
      if (roleCode) {
        roleCode = roleCode.toUpperCase();
        
        // 如果要更新角色编码，检查是否已存在
        if (roleCode !== role.roleCode) {
          const existingRole = await Role.findOne({ where: { roleCode } });
          if (existingRole) {
            return res.status(400).json({
              code: 400,
              msg: '角色编码已存在',
              data: null
            });
          }
        }
      }
      
      // 更新角色信息
      await role.update({
        roleCode: roleCode || role.roleCode,
        roleName: roleName || role.roleName,
        description: description !== undefined ? description : role.description,
        permissions: permissions || role.permissions,
        status: status !== undefined ? status : role.status
      });
      
      return res.json({
        code: 200,
        msg: '更新角色成功',
        data: {
          id: role.id,
          roleCode: role.roleCode,
          roleName: role.roleName,
          description: role.description,
          permissions: role.permissions,
          status: role.status
        }
      });
    } catch (error) {
      console.error('更新角色失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '更新角色失败，请稍后重试',
        data: null
      });
    }
  }

  // 删除角色
  static async deleteRole(req, res) {
    try {
      const { id } = req.params;
      
      // 查找角色
      const role = await Role.findByPk(id);
      if (!role) {
        return res.status(404).json({
          code: 404,
          msg: '角色不存在',
          data: null
        });
      }
      
      // 删除角色
      await role.destroy();
      
      return res.json({
        code: 200,
        msg: '删除角色成功',
        data: null
      });
    } catch (error) {
      console.error('删除角色失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '删除角色失败，请稍后重试',
        data: null
      });
    }
  }

  // 切换角色状态
  static async toggleRoleStatus(req, res) {
    try {
      const { id } = req.params;
      const { enable } = req.body;
      
      // 查找角色
      const role = await Role.findByPk(id);
      if (!role) {
        return res.status(404).json({
          code: 404,
          msg: '角色不存在',
          data: null
        });
      }
      
      // 更新状态
      await role.update({ status: enable ? 1 : 0 });
      
      return res.json({
        code: 200,
        msg: `角色${enable ? '启用' : '禁用'}成功`,
        data: {
          id: role.id,
          roleCode: role.roleCode,
          roleName: role.roleName,
          status: enable ? 1 : 0
        }
      });
    } catch (error) {
      console.error('切换角色状态失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '切换角色状态失败，请稍后重试',
        data: null
      });
    }
  }
}

export default RoleController;