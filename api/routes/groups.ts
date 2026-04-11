
import { Router } from 'express';
import { sendSuccess, sendError, sendPaginated } from '../lib/response.js';
import { authMiddleware, roleCheck, AuthRequest } from '../middleware/auth.js';
import { CreateGroupRequest, UpdateGroupRequest, PaginationParams } from '../types.js';
import { db } from '../db/database.js';

const router = Router();

router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { page = 1, pageSize = 20 }: PaginationParams = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);

    let where: any = {};
    if (req.user) {
      // 检查用户是否是超级管理员
      const isSuperAdmin = req.user.roles.some(role => role.role === 'super_admin');
      if (isSuperAdmin) {
        // 超级管理员可以查看所有集团
      } 
      // 检查用户是否是集团管理员
      else {
        const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin');
        if (groupAdminRoles.length > 0) {
          // 集团管理员只能查看自己管理的集团
          where = { id: { $in: groupAdminRoles.map(role => role.groupId) } };
        } else {
          // 普通用户看不到任何集团
          where = { id: 'nonexistent' };
        }
      }
    }

    // 使用自定义数据库查询
    let groups = db.findMany('groups', where);
    const total = groups.length;

    // 排序和分页
    groups = groups
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(skip, skip + Number(pageSize))
      .map(group => {
        // 获取管理员信息
        const admin = db.findOne('users', { id: group.adminId });
        // 统计项目数量
        const projectsCount = db.findMany('projects', { groupId: group.id }).length;
        // 统计用户数量
        const usersCount = db.findMany('user_roles', { groupId: group.id }).length;

        return {
          ...group,
          admin: admin ? {
            id: admin.id,
            username: admin.username,
            email: admin.email,
          } : null,
          _count: {
            projects: projectsCount,
            users: usersCount,
          },
        };
      });

    return sendPaginated(res, groups, total, Number(page), Number(pageSize));
  } catch (error) {
    console.error('获取集团列表错误:', error);
    return sendError(res, '获取集团列表失败', 500);
  }
});

router.get('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const group = db.findOne('groups', { id });

    if (!group) {
      return sendError(res, '集团不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      const userRoles = db.findMany('user_roles', { userId: req.user!.userId, groupId: id });
      if (userRoles.length === 0) {
        return sendError(res, '权限不足', 403);
      }
    }

    // 获取管理员信息
    const admin = db.findOne('users', { id: group.adminId });
    // 获取项目列表
    const projects = db.findMany('projects', { groupId: group.id }).map(project => {
      // 统计房间数量
      const roomsCount = db.findMany('rooms', { projectId: project.id }).length;
      return {
        ...project,
        _count: {
          rooms: roomsCount,
        },
      };
    });
    // 统计项目数量
    const projectsCount = projects.length;
    // 统计用户数量
    const usersCount = db.findMany('user_roles', { groupId: group.id }).length;

    const formattedGroup = {
      ...group,
      admin: admin ? {
        id: admin.id,
        username: admin.username,
        email: admin.email,
      } : null,
      projects,
      _count: {
        projects: projectsCount,
        users: usersCount,
      },
    };

    return sendSuccess(res, formattedGroup);
  } catch (error) {
    console.error('获取集团详情错误:', error);
    return sendError(res, '获取集团详情失败', 500);
  }
});

router.post('/', authMiddleware, roleCheck('super_admin'), async (req: AuthRequest, res) => {
  try {
    const { name, description, adminId }: CreateGroupRequest = req.body;

    // 尝试通过ID查找用户
    let admin = db.findOne('users', { id: adminId });
    // 如果通过ID找不到，尝试通过用户名查找
    if (!admin) {
      admin = db.findOne('users', { username: adminId });
    }
    if (!admin) {
      return sendError(res, '管理员用户不存在');
    }

    const group = db.create('groups', {
      name,
      description,
      adminId: admin.id,
    });

    // 创建用户角色关联
    db.create('user_roles', {
      userId: admin.id,
      groupId: group.id,
      projectId: null,
      role: 'group_admin',
    });

    // 获取管理员信息
    const updatedAdmin = db.findOne('users', { id: admin.id });

    const formattedGroup = {
      ...group,
      admin: updatedAdmin ? {
        id: updatedAdmin.id,
        username: updatedAdmin.username,
        email: updatedAdmin.email,
      } : null,
    };

    return sendSuccess(res, formattedGroup, '集团创建成功');
  } catch (error) {
    console.error('创建集团错误:', error);
    return sendError(res, '创建集团失败', 500);
  }
});

router.put('/:id', authMiddleware, roleCheck('super_admin', 'group_admin'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { name, description, adminId }: UpdateGroupRequest = req.body;

    const existingGroup = db.findOne('groups', { id });
    if (!existingGroup) {
      return sendError(res, '集团不存在', 404);
    }

    if (req.user) {
      // 检查用户是否是集团管理员，且只能更新自己管理的集团
      const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin');
      if (groupAdminRoles.length > 0 && !groupAdminRoles.some(role => role.groupId === id)) {
        return sendError(res, '权限不足', 403);
      }
    }

    if (adminId && req.user?.roles.some(role => role.role === 'super_admin')) {
      const admin = db.findOne('users', { id: adminId });
      if (!admin) {
        return sendError(res, '管理员用户不存在');
      }
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (adminId && req.user?.roles.some(role => role.role === 'super_admin')) {
      updateData.adminId = adminId;
    }

    const group = db.update('groups', { id }, updateData);

    if (!group) {
      return sendError(res, '更新集团失败', 500);
    }

    if (adminId && req.user?.roles.some(role => role.role === 'super_admin')) {
      // 不需要更新用户表，因为角色信息存储在 user_roles 表中
    }

    // 获取管理员信息
    const admin = db.findOne('users', { id: group.adminId });

    const formattedGroup = {
      ...group,
      admin: admin ? {
        id: admin.id,
        username: admin.username,
        email: admin.email,
      } : null,
    };

    return sendSuccess(res, formattedGroup, '集团更新成功');
  } catch (error) {
    console.error('更新集团错误:', error);
    return sendError(res, '更新集团失败', 500);
  }
});

router.delete('/:id', authMiddleware, roleCheck('super_admin'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const existingGroup = db.findOne('groups', { id });
    if (!existingGroup) {
      return sendError(res, '集团不存在', 404);
    }

    const success = db.delete('groups', { id });

    if (!success) {
      return sendError(res, '删除集团失败', 500);
    }

    // 更新相关角色的集团关联为 null
    const userRoles = db.findMany('user_roles', { groupId: id });
    userRoles.forEach(role => {
      db.update('user_roles', { id: role.id }, { groupId: null, projectId: null });
    });

    return sendSuccess(res, null, '集团删除成功');

  } catch (error) {
    console.error('删除集团错误:', error);
    return sendError(res, '删除集团失败', 500);
  }
});

export default router;
