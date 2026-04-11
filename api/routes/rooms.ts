
import { Router } from 'express';
import { sendSuccess, sendError, sendPaginated } from '../lib/response.js';
import { authMiddleware, roleCheck, AuthRequest } from '../middleware/auth.js';
import { CreateRoomRequest, UpdateRoomRequest, PaginationParams } from '../types.js';
import { db } from '../db/database.js';

const router = Router();

router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { page = 1, pageSize = 20, projectId }: PaginationParams & { projectId?: string } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);

    let rooms = [];
    
    if (projectId) {
      // 查询指定项目的房间
      rooms = db.findMany('rooms', { projectId });
    } else if (req.user) {
      // 检查用户是否是项目管理员
      const projectAdminRoles = req.user.roles.filter(role => role.role === 'project_admin' && role.projectId);
      if (projectAdminRoles.length > 0) {
        // 项目管理员查询自己项目的房间
        const projectIds = projectAdminRoles.map(role => role.projectId);
        rooms = db.findMany('rooms').filter(room => projectIds.includes(room.projectId));
      } 
      // 检查用户是否是集团管理员
      else {
        const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin' && role.groupId);
        if (groupAdminRoles.length > 0) {
          // 集团管理员查询集团下所有项目的房间
          const groupIds = groupAdminRoles.map(role => role.groupId);
          const projects = db.findMany('projects').filter(project => groupIds.includes(project.groupId));
          const projectIds = projects.map(p => p.id);
          rooms = db.findMany('rooms').filter(room => projectIds.includes(room.projectId));
        } else {
          // 超级管理员查询所有房间
          rooms = db.findMany('rooms');
        }
      }
    }

    const total = rooms.length;

    // 排序和分页
    rooms = rooms
      .sort((a, b) => {
        // 先按楼层排序
        if (a.floor !== b.floor) {
          return a.floor - b.floor;
        }
        // 再按房间号排序
        return a.number.localeCompare(b.number);
      })
      .slice(skip, skip + Number(pageSize))
      .map(room => {
        // 获取项目信息
        const project = db.findOne('projects', { id: room.projectId });
        // 统计设备数量
        const devicesCount = db.findMany('devices', { roomId: room.id }).length;

        return {
          ...room,
          project: project ? {
            id: project.id,
            name: project.name,
          } : null,
          _count: {
            devices: devicesCount,
          },
        };
      });

    return sendPaginated(res, rooms, total, Number(page), Number(pageSize));
  } catch (error) {
    console.error('获取房间列表错误:', error);
    return sendError(res, '获取房间列表失败', 500);
  }
});

router.get('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const room = db.findOne('rooms', { id });

    if (!room) {
      return sendError(res, '房间不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      const project = db.findOne('projects', { id: room.projectId });
      if (project) {
        // 检查用户是否是集团管理员
        const groupAdminRoles = req.user!.roles.filter(role => role.role === 'group_admin' && role.groupId === project.groupId);
        if (groupAdminRoles.length === 0) {
          // 检查用户是否是项目管理员
          const projectAdminRoles = req.user!.roles.filter(role => role.role === 'project_admin' && role.projectId === room.projectId);
          if (projectAdminRoles.length === 0) {
            return sendError(res, '权限不足', 403);
          }
        }
      }
    }

    // 获取项目信息
    const project = db.findOne('projects', { id: room.projectId });
    // 获取集团信息
    const group = project ? db.findOne('groups', { id: project.groupId }) : null;
    // 获取设备列表
    const devices = db.findMany('devices', { roomId: room.id });
    // 统计设备数量
    const devicesCount = devices.length;

    const formattedRoom = {
      ...room,
      project: project ? {
        id: project.id,
        name: project.name,
        group: group ? {
          id: group.id,
          name: group.name,
        } : null,
      } : null,
      devices,
      _count: {
        devices: devicesCount,
      },
    };

    return sendSuccess(res, formattedRoom);
  } catch (error) {
    console.error('获取房间详情错误:', error);
    return sendError(res, '获取房间详情失败', 500);
  }
});

router.post('/', authMiddleware, roleCheck('super_admin', 'group_admin', 'project_admin'), async (req: AuthRequest, res) => {
  try {
    const { name, number, floor, projectId, type }: CreateRoomRequest = req.body;

    let targetProjectId = projectId;
    if (req.user) {
      // 检查用户是否是项目管理员
      const projectAdminRoles = req.user.roles.filter(role => role.role === 'project_admin' && role.projectId);
      if (projectAdminRoles.length > 0) {
        targetProjectId = projectAdminRoles[0].projectId;
      }
    }

    if (!targetProjectId) {
      return sendError(res, '请指定项目');
    }

    const project = db.findOne('projects', { id: targetProjectId });
    if (!project) {
      return sendError(res, '项目不存在');
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      // 检查用户是否是集团管理员
      const groupAdminRoles = req.user!.roles.filter(role => role.role === 'group_admin' && role.groupId === project.groupId);
      if (groupAdminRoles.length === 0) {
        // 检查用户是否是项目管理员
        const projectAdminRoles = req.user!.roles.filter(role => role.role === 'project_admin' && role.projectId === targetProjectId);
        if (projectAdminRoles.length === 0) {
          return sendError(res, '权限不足', 403);
        }
      }
    }

    const room = db.create('rooms', {
      name,
      number,
      floor,
      projectId: targetProjectId,
      type,
    });

    // 获取项目信息
    const roomProject = db.findOne('projects', { id: room.projectId });

    const formattedRoom = {
      ...room,
      project: roomProject ? {
        id: roomProject.id,
        name: roomProject.name,
      } : null,
    };

    return sendSuccess(res, formattedRoom, '房间创建成功');
  } catch (error) {
    console.error('创建房间错误:', error);
    return sendError(res, '创建房间失败', 500);
  }
});

router.put('/:id', authMiddleware, roleCheck('super_admin', 'group_admin', 'project_admin'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { name, number, floor, type }: UpdateRoomRequest = req.body;

    const existingRoom = db.findOne('rooms', { id });
    if (!existingRoom) {
      return sendError(res, '房间不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      const project = db.findOne('projects', { id: existingRoom.projectId });
      if (project) {
        // 检查用户是否是集团管理员
        const groupAdminRoles = req.user!.roles.filter(role => role.role === 'group_admin' && role.groupId === project.groupId);
        if (groupAdminRoles.length === 0) {
          // 检查用户是否是项目管理员
          const projectAdminRoles = req.user!.roles.filter(role => role.role === 'project_admin' && role.projectId === existingRoom.projectId);
          if (projectAdminRoles.length === 0) {
            return sendError(res, '权限不足', 403);
          }
        }
      }
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (number) updateData.number = number;
    if (floor !== undefined) updateData.floor = floor;
    if (type !== undefined) updateData.type = type;

    const room = db.update('rooms', { id }, updateData);

    if (!room) {
      return sendError(res, '更新房间失败', 500);
    }

    // 获取项目信息
    const project = db.findOne('projects', { id: room.projectId });

    const formattedRoom = {
      ...room,
      project: project ? {
        id: project.id,
        name: project.name,
      } : null,
    };

    return sendSuccess(res, formattedRoom, '房间更新成功');
  } catch (error) {
    console.error('更新房间错误:', error);
    return sendError(res, '更新房间失败', 500);
  }
});

router.delete('/:id', authMiddleware, roleCheck('super_admin', 'group_admin', 'project_admin'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const existingRoom = db.findOne('rooms', { id });
    if (!existingRoom) {
      return sendError(res, '房间不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      const project = db.findOne('projects', { id: existingRoom.projectId });
      if (project) {
        // 检查用户是否是集团管理员
        const groupAdminRoles = req.user!.roles.filter(role => role.role === 'group_admin' && role.groupId === project.groupId);
        if (groupAdminRoles.length === 0) {
          // 检查用户是否是项目管理员
          const projectAdminRoles = req.user!.roles.filter(role => role.role === 'project_admin' && role.projectId === existingRoom.projectId);
          if (projectAdminRoles.length === 0) {
            return sendError(res, '权限不足', 403);
          }
        }
      }
    }

    const success = db.delete('rooms', { id });

    if (!success) {
      return sendError(res, '删除房间失败', 500);
    }

    return sendSuccess(res, null, '房间删除成功');
  } catch (error) {
    console.error('删除房间错误:', error);
    return sendError(res, '删除房间失败', 500);
  }
});

export default router;
