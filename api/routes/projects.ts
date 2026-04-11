
import { Router } from 'express';
import { sendSuccess, sendError, sendPaginated } from '../lib/response.js';
import { authMiddleware, roleCheck, AuthRequest } from '../middleware/auth.js';
import { CreateProjectRequest, UpdateProjectRequest, PaginationParams } from '../types.js';
import { db } from '../db/database.js';

const router = Router();

router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { page = 1, pageSize = 20, groupId }: PaginationParams & { groupId?: string } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);

    let where: any = {};
    if (groupId) {
      where.groupId = groupId;
    } else if (req.user) {
      // 检查用户是否是集团管理员
      const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin' && role.groupId);
      if (groupAdminRoles.length > 0) {
        where.groupId = { $in: groupAdminRoles.map(role => role.groupId) };
      } 
      // 检查用户是否是项目管理员
      else {
        const projectAdminRoles = req.user.roles.filter(role => role.role === 'project_admin' && role.projectId);
        if (projectAdminRoles.length > 0) {
          where.id = { $in: projectAdminRoles.map(role => role.projectId) };
        }
      }
    }

    // 使用自定义数据库查询
    let projects = db.findMany('projects', where);
    const total = projects.length;

    // 排序和分页
    projects = projects
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(skip, skip + Number(pageSize))
      .map(project => {
        // 获取集团信息
        const group = db.findOne('groups', { id: project.groupId });
        // 统计房间数量
        const roomsCount = db.findMany('rooms', { projectId: project.id }).length;

        return {
          ...project,
          group: group ? {
            id: group.id,
            name: group.name,
          } : null,
          _count: {
            rooms: roomsCount,
          },
        };
      });

    return sendPaginated(res, projects, total, Number(page), Number(pageSize));
  } catch (error) {
    console.error('获取项目列表错误:', error);
    return sendError(res, '获取项目列表失败', 500);
  }
});

router.get('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const project = db.findOne('projects', { id });

    if (!project) {
      return sendError(res, '项目不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      const userRoles = db.findMany('user_roles', { 
        userId: req.user!.userId, 
        $or: [
          { groupId: project.groupId },
          { projectId: project.id }
        ]
      });
      if (userRoles.length === 0) {
        return sendError(res, '权限不足', 403);
      }
    }

    // 获取集团信息
    const group = db.findOne('groups', { id: project.groupId });
    // 获取房间列表
    const rooms = db.findMany('rooms', { projectId: project.id }).map(room => {
      // 统计设备数量
      const devicesCount = db.findMany('devices', { roomId: room.id }).length;
      return {
        ...room,
        _count: {
          devices: devicesCount,
        },
      };
    });
    // 统计房间数量
    const roomsCount = rooms.length;

    const formattedProject = {
      ...project,
      group: group ? {
        id: group.id,
        name: group.name,
      } : null,
      rooms,
      _count: {
        rooms: roomsCount,
      },
    };

    return sendSuccess(res, formattedProject);
  } catch (error) {
    console.error('获取项目详情错误:', error);
    return sendError(res, '获取项目详情失败', 500);
  }
});

router.post('/', authMiddleware, roleCheck('super_admin', 'group_admin'), async (req: AuthRequest, res) => {
  try {
    const { name, description, groupId, address }: CreateProjectRequest = req.body;

    let targetGroupId = groupId;
    if (req.user) {
      // 检查用户是否是集团管理员
      const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin' && role.groupId);
      if (groupAdminRoles.length > 0) {
        targetGroupId = groupAdminRoles[0].groupId;
      }
    }
    
    if (!targetGroupId) {
      return sendError(res, '请指定集团');
    }

    const group = db.findOne('groups', { id: targetGroupId });
    if (!group) {
      return sendError(res, '集团不存在');
    }

    const project = db.create('projects', {
      name,
      description,
      groupId: targetGroupId,
      address,
    });

    // 获取集团信息
    const projectGroup = db.findOne('groups', { id: project.groupId });

    const formattedProject = {
      ...project,
      group: projectGroup ? {
        id: projectGroup.id,
        name: projectGroup.name,
      } : null,
    };

    return sendSuccess(res, formattedProject, '项目创建成功');
  } catch (error) {
    console.error('创建项目错误:', error);
    return sendError(res, '创建项目失败', 500);
  }
});

router.put('/:id', authMiddleware, roleCheck('super_admin', 'group_admin', 'project_admin'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { name, description, address }: UpdateProjectRequest = req.body;

    const existingProject = db.findOne('projects', { id });
    if (!existingProject) {
      return sendError(res, '项目不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      const userRoles = db.findMany('user_roles', { 
        userId: req.user!.userId, 
        $or: [
          { groupId: existingProject.groupId, role: 'group_admin' },
          { projectId: existingProject.id, role: 'project_admin' }
        ]
      });
      if (userRoles.length === 0) {
        return sendError(res, '权限不足', 403);
      }
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (address !== undefined) updateData.address = address;

    const project = db.update('projects', { id }, updateData);

    if (!project) {
      return sendError(res, '更新项目失败', 500);
    }

    // 获取集团信息
    const group = db.findOne('groups', { id: project.groupId });

    const formattedProject = {
      ...project,
      group: group ? {
        id: group.id,
        name: group.name,
      } : null,
    };

    return sendSuccess(res, formattedProject, '项目更新成功');
  } catch (error) {
    console.error('更新项目错误:', error);
    return sendError(res, '更新项目失败', 500);
  }
});

router.delete('/:id', authMiddleware, roleCheck('super_admin', 'group_admin'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const existingProject = db.findOne('projects', { id });
    if (!existingProject) {
      return sendError(res, '项目不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      const userRoles = db.findMany('user_roles', { 
        userId: req.user!.userId, 
        groupId: existingProject.groupId, 
        role: 'group_admin'
      });
      if (userRoles.length === 0) {
        return sendError(res, '权限不足', 403);
      }
    }

    const success = db.delete('projects', { id });

    if (!success) {
      return sendError(res, '删除项目失败', 500);
    }

    // 更新相关角色的项目关联为 null
    const userRoles = db.findMany('user_roles', { projectId: id });
    userRoles.forEach(role => {
      db.update('user_roles', { id: role.id }, { projectId: null });
    });

    return sendSuccess(res, null, '项目删除成功');
  } catch (error) {
    console.error('删除项目错误:', error);
    return sendError(res, '删除项目失败', 500);
  }
});

export default router;
