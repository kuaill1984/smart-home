
import { Router } from 'express';
import { hashPassword } from '../lib/password.js';
import { sendSuccess, sendError, sendPaginated } from '../lib/response.js';
import { authMiddleware, roleCheck, AuthRequest } from '../middleware/auth.js';
import { CreateUserRequest, UpdateUserRequest, PaginationParams } from '../types.js';
import { db } from '../db/database.js';

const router = Router();

router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { page = 1, pageSize = 20 }: PaginationParams = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);

    // 使用自定义数据库查询
    let users = db.findMany('users');
    
    // 根据登录用户的权限过滤用户
    const currentUser = req.user;
    if (currentUser) {
      // 超级用户可以查看所有用户
      if (currentUser.roles.some(role => role.role === 'super_admin')) {
        // 超级用户可以查看所有用户
      } 
      // 集团管理员只能查看同一集团的用户，且不能查看超级管理员
      else if (currentUser.roles.some(role => role.role === 'group_admin')) {
        const groupIds = currentUser.roles
          .filter(role => role.role === 'group_admin')
          .map(role => role.groupId);
        
        // 查找同一集团的所有用户角色，排除超级管理员
        const userRolesInGroups = db.findMany('user_roles', { groupId: { $in: groupIds } });
        const userIdsInGroups = [...new Set(userRolesInGroups.map(role => role.userId))];
        
        // 过滤用户：只显示同一集团的用户，且不显示超级管理员
        users = users.filter(user => {
          // 检查用户是否在同一集团
          const userInGroup = userIdsInGroups.includes(user.id);
          
          // 检查用户是否是超级管理员
          const isSuperAdmin = db.findMany('user_roles', { userId: user.id, role: 'super_admin' }).length > 0;
          
          return userInGroup && !isSuperAdmin;
        });
      } else {
        // 普通用户看不到任何用户
        users = [];
      }
    }

    const total = users.length;

    // 排序和分页
    users = users
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(skip, skip + Number(pageSize))
      .map(user => {
        // 从user_roles表获取用户的所有角色
        const userRoles = db.findMany('user_roles', { userId: user.id });
        return {
          id: user.id,
          username: user.username,
          email: user.email,
          roles: userRoles,
          createdAt: user.createdAt,
        };
      });

    return sendPaginated(res, users, total, Number(page), Number(pageSize));
  } catch (error) {
    console.error('获取用户列表错误:', error);
    return sendError(res, '获取用户列表失败', 500);
  }
});

router.get('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    const user = db.findOne('users', { id });

    if (!user) {
      return sendError(res, '用户不存在', 404);
    }

    // 检查用户权限
    const currentUser = req.user;
    const isSuperAdmin = currentUser?.roles.some(role => role.role === 'super_admin');
    const isUserSelf = currentUser?.userId === id;
    
    let isGroupAdmin = false;
    if (currentUser) {
      // 检查是否是集团管理员，且用户在同一集团
      const groupAdminRoles = currentUser.roles.filter(role => role.role === 'group_admin');
      if (groupAdminRoles.length > 0) {
        const groupIds = groupAdminRoles.map(role => role.groupId);
        const userRolesInGroups = db.findMany('user_roles', { userId: id, groupId: { $in: groupIds } });
        isGroupAdmin = userRolesInGroups.length > 0;
      }
    }

    if (!isSuperAdmin && !isUserSelf && !isGroupAdmin) {
      return sendError(res, '权限不足', 403);
    }

    // 从user_roles表获取用户的所有角色
    const userRoles = db.findMany('user_roles', { userId: user.id });

    const formattedUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      roles: userRoles,
      createdAt: user.createdAt,
    };

    return sendSuccess(res, formattedUser);
  } catch (error) {
    console.error('获取用户详情错误:', error);
    return sendError(res, '获取用户详情失败', 500);
  }
});

router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { username, email, password, groupId, projectId }: CreateUserRequest = req.body;

    // 检查用户名是否已存在
    const existingUserByUsername = db.findOne('users', { username });
    if (existingUserByUsername) {
      return sendError(res, '用户名已存在');
    }

    // 检查邮箱是否已存在
    const existingUserByEmail = db.findOne('users', { email });
    if (existingUserByEmail) {
      return sendError(res, '邮箱已存在');
    }

    const passwordHash = await hashPassword(password);

    const user = db.create('users', {
      username,
      email,
      passwordHash,
    });

    // 从user_roles表获取用户的所有角色
    const userRoles = db.findMany('user_roles', { userId: user.id });

    const formattedUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      roles: userRoles,
      createdAt: user.createdAt,
    };

    return sendSuccess(res, formattedUser, '用户创建成功');
  } catch (error) {
    console.error('创建用户错误:', error);
    return sendError(res, '创建用户失败', 500);
  }
});

router.put('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { username, email }: UpdateUserRequest = req.body;

    const existingUser = db.findOne('users', { id });
    if (!existingUser) {
      return sendError(res, '用户不存在', 404);
    }

    // 只有用户自己或管理员可以修改用户信息
    if (req.user?.userId !== id) {
      // 检查用户是否有管理员权限
      const userRoles = req.user?.roles.map(role => role.role) || [];
      const isAdmin = userRoles.includes('super_admin') || userRoles.includes('group_admin');
      if (!isAdmin) {
        return sendError(res, '权限不足', 403);
      }
    }

    const updateData: any = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;

    const user = db.update('users', { id }, updateData);

    if (!user) {
      return sendError(res, '更新用户失败', 500);
    }

    // 从user_roles表获取用户的所有角色
    const userRoles = db.findMany('user_roles', { userId: user.id });

    const formattedUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      roles: userRoles,
      createdAt: user.createdAt,
    };

    return sendSuccess(res, formattedUser, '用户更新成功');
  } catch (error) {
    console.error('更新用户错误:', error);
    return sendError(res, '更新用户失败', 500);
  }
});

router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const existingUser = db.findOne('users', { id });
    if (!existingUser) {
      return sendError(res, '用户不存在', 404);
    }

    // 检查是否是超级用户 kuaill，超级用户不能被删除
    if (existingUser.username === 'kuaill') {
      return sendError(res, '超级用户不能被删除', 403);
    }

    const success = db.delete('users', { id });

    if (!success) {
      return sendError(res, '删除用户失败', 500);
    }

    // 同时删除用户的所有角色记录
    const userRoles = db.findMany('user_roles', { userId: id });
    userRoles.forEach(role => {
      db.delete('user_roles', { id: role.id });
    });

    return sendSuccess(res, null, '用户删除成功');
  } catch (error) {
    console.error('删除用户错误:', error);
    return sendError(res, '删除用户失败', 500);
  }
});

export default router;

