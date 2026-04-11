import { Router } from 'express';
import { sendSuccess, sendError, sendPaginated } from '../lib/response.js';
import { authMiddleware, roleCheck, AuthRequest } from '../middleware/auth.js';
import { CreateUserRoleRequest, UpdateUserRoleRequest, PaginationParams } from '../types.js';
import { db } from '../db/database.js';

const router = Router();

router.get('/', authMiddleware, roleCheck('super_admin', 'group_admin'), async (req: AuthRequest, res) => {
  try {
    const { page = 1, pageSize = 20, userId, groupId, projectId }: PaginationParams & { userId?: string; groupId?: string; projectId?: string } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);

    let where: any = {};
    if (userId) where.userId = userId;
    if (groupId) where.groupId = groupId;
    if (projectId) where.projectId = projectId;

    // 对于group_admin，只能查看自己集团的角色
    if (req.user) {
      const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin' && role.groupId);
      if (groupAdminRoles.length > 0) {
        const groupIds = groupAdminRoles.map(role => role.groupId);
        where.groupId = { $in: groupIds };
      }
    }

    // 使用自定义数据库查询
    let roles = db.findMany('user_roles', where);
    const total = roles.length;

    // 排序和分页
    roles = roles
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(skip, skip + Number(pageSize))
      .map(role => {
        // 获取用户信息
        const user = db.findOne('users', { id: role.userId });
        // 获取集团信息
        const group = db.findOne('groups', { id: role.groupId });
        // 获取项目信息
        const project = role.projectId ? db.findOne('projects', { id: role.projectId }) : null;

        return {
          ...role,
          user: user ? {
            id: user.id,
            username: user.username,
            email: user.email,
          } : null,
          group: group ? {
            id: group.id,
            name: group.name,
          } : null,
          project: project ? {
            id: project.id,
            name: project.name,
          } : null,
        };
      });

    return sendPaginated(res, roles, total, Number(page), Number(pageSize));
  } catch (error) {
    console.error('获取用户角色列表错误:', error);
    return sendError(res, '获取用户角色列表失败', 500);
  }
});

router.post('/', authMiddleware, roleCheck('super_admin', 'group_admin'), async (req: AuthRequest, res) => {
  try {
    const { userId, groupId, projectId, role }: CreateUserRoleRequest = req.body;

    // 检查用户是否存在
    let user = db.findOne('users', { id: userId });
    // 如果通过ID找不到，尝试通过用户名查找
    if (!user) {
      user = db.findOne('users', { username: userId });
    }
    if (!user) {
      return sendError(res, '用户不存在');
    }

    // 检查集团是否存在
    const group = db.findOne('groups', { id: groupId });
    if (!group) {
      return sendError(res, '集团不存在');
    }

    // 检查项目是否存在
    if (projectId) {
      const project = db.findOne('projects', { id: projectId });
      if (!project) {
        return sendError(res, '项目不存在');
      }
    }

    // 检查是否已存在相同的角色记录
    const existingRole = db.findOne('user_roles', { userId, groupId, projectId });
    if (existingRole) {
      return sendError(res, '该用户在此集团/项目中已存在角色');
    }

    // 对于group_admin，只能在自己的集团中添加角色
    if (req.user) {
      const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin' && role.groupId);
      if (groupAdminRoles.length > 0) {
        const userGroupIds = groupAdminRoles.map(r => r.groupId);
        if (!userGroupIds.includes(groupId)) {
          return sendError(res, '权限不足，只能在自己的集团中添加角色');
        }
      }
    }

    const userRole = db.create('user_roles', {
      userId: user.id,
      groupId,
      projectId,
      role,
    });

    return sendSuccess(res, userRole, '角色添加成功');
  } catch (error) {
    console.error('添加用户角色错误:', error);
    return sendError(res, '添加用户角色失败', 500);
  }
});

router.put('/:id', authMiddleware, roleCheck('super_admin', 'group_admin'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { role }: UpdateUserRoleRequest = req.body;

    const existingRole = db.findOne('user_roles', { id });
    if (!existingRole) {
      return sendError(res, '角色记录不存在', 404);
    }

    // 对于group_admin，只能修改自己集团的角色
    if (req.user) {
      const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin' && role.groupId);
      if (groupAdminRoles.length > 0) {
        const userGroupIds = groupAdminRoles.map(r => r.groupId);
        if (!userGroupIds.includes(existingRole.groupId)) {
          return sendError(res, '权限不足，只能修改自己集团的角色');
        }
      }
    }

    const updatedRole = db.update('user_roles', { id }, { role });

    if (!updatedRole) {
      return sendError(res, '更新角色失败', 500);
    }

    return sendSuccess(res, updatedRole, '角色更新成功');
  } catch (error) {
    console.error('更新用户角色错误:', error);
    return sendError(res, '更新用户角色失败', 500);
  }
});

router.delete('/:id', authMiddleware, roleCheck('super_admin', 'group_admin'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const existingRole = db.findOne('user_roles', { id });
    if (!existingRole) {
      return sendError(res, '角色记录不存在', 404);
    }

    // 对于group_admin，只能删除自己集团的角色
    if (req.user) {
      const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin' && role.groupId);
      if (groupAdminRoles.length > 0) {
        const userGroupIds = groupAdminRoles.map(r => r.groupId);
        if (!userGroupIds.includes(existingRole.groupId)) {
          return sendError(res, '权限不足，只能删除自己集团的角色');
        }
      }
    }

    // 不删除角色记录，只删除集团和项目关联
    const updatedRole = db.update('user_roles', { id }, { 
      groupId: null, 
      projectId: null 
    });

    if (!updatedRole) {
      return sendError(res, '删除角色关联失败', 500);
    }

    return sendSuccess(res, updatedRole, '角色关联删除成功');
  } catch (error) {
    console.error('删除用户角色错误:', error);
    return sendError(res, '删除用户角色失败', 500);
  }
});

export default router;