
import { Router } from 'express';
import { sendSuccess, sendError, sendPaginated } from '../lib/response.js';
import { authMiddleware, roleCheck, AuthRequest } from '../middleware/auth.js';
import { CreateDeviceRequest, UpdateDeviceRequest, DeviceCommand, PaginationParams } from '../types.js';
import { db } from '../db/database.js';

const router = Router();

router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { page = 1, pageSize = 20, roomId, type, status }: PaginationParams & { roomId?: string; type?: string; status?: string } = req.query;
    const skip = (Number(page) - 1) * Number(pageSize);

    // 先获取所有设备
    let devices = db.findMany('devices');

    // 应用过滤条件
    if (roomId) {
      devices = devices.filter(device => device.roomId === Number(roomId));
    }
    if (type) {
      devices = devices.filter(device => device.type === type);
    }
    if (status) {
      devices = devices.filter(device => device.status === status);
    }

    // 应用权限过滤
    if (req.user) {
      // 检查用户是否是项目管理员
      const projectAdminRoles = req.user.roles.filter(role => role.role === 'project_admin' && role.projectId);
      if (projectAdminRoles.length > 0) {
        // 项目管理员只能看到自己项目的设备
        const projectIds = projectAdminRoles.map(role => role.projectId);
        const rooms = db.findMany('rooms').filter(room => projectIds.includes(room.projectId));
        const roomIds = rooms.map(r => r.id);
        devices = devices.filter(device => roomIds.includes(device.roomId));
      } 
      // 检查用户是否是集团管理员
      else {
        const groupAdminRoles = req.user.roles.filter(role => role.role === 'group_admin' && role.groupId);
        if (groupAdminRoles.length > 0) {
          // 集团管理员只能看到自己集团的设备
          const groupIds = groupAdminRoles.map(role => role.groupId);
          const projects = db.findMany('projects').filter(project => groupIds.includes(project.groupId));
          const projectIds = projects.map(p => p.id);
          const rooms = db.findMany('rooms').filter(room => projectIds.includes(room.projectId));
          const roomIds = rooms.map(r => r.id);
          devices = devices.filter(device => roomIds.includes(device.roomId));
        }
      }
    }

    const total = devices.length;

    // 排序和分页
    devices = devices
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(skip, skip + Number(pageSize))
      .map(device => {
        // 获取房间信息
        const room = device.roomId ? db.findOne('rooms', { id: device.roomId }) : null;
        // 获取项目信息
        const project = room ? db.findOne('projects', { id: room.projectId }) : null;
        // 获取父设备信息
        const parentDevice = device.parentDeviceId ? db.findOne('devices', { id: device.parentDeviceId }) : null;
        // 获取子设备信息
        const childDevices = db.findMany('devices', { parentDeviceId: device.id }).map(child => ({
          id: child.id,
          name: child.name,
          type: child.type,
          status: child.status,
        }));

        return {
          ...device,
          room: room ? {
            id: room.id,
            name: room.name,
            number: room.number,
            project: project ? {
              id: project.id,
              name: project.name,
            } : null,
          } : null,
          parentDevice: parentDevice ? {
            id: parentDevice.id,
            name: parentDevice.name,
            type: parentDevice.type,
          } : null,
          childDevices,
        };
      });

    return sendPaginated(res, devices, total, Number(page), Number(pageSize));
  } catch (error) {
    console.error('获取设备列表错误:', error);
    return sendError(res, '获取设备列表失败', 500);
  }
});

router.get('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const device = db.findOne('devices', { id: Number(id) });

    if (!device) {
      return sendError(res, '设备不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      if (device.roomId) {
        const room = db.findOne('rooms', { id: device.roomId });
        if (room) {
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
      }
    }

    // 获取房间信息
    const room = device.roomId ? db.findOne('rooms', { id: device.roomId }) : null;
    // 获取项目信息
    const project = room ? db.findOne('projects', { id: room.projectId }) : null;
    // 获取集团信息
    const group = project ? db.findOne('groups', { id: project.groupId }) : null;
    // 获取父设备信息
    const parentDevice = device.parentDeviceId ? db.findOne('devices', { id: device.parentDeviceId }) : null;
    // 获取子设备信息
    const childDevices = db.findMany('devices', { parentDeviceId: device.id });

    const formattedDevice = {
      ...device,
      room: room ? {
        id: room.id,
        name: room.name,
        number: room.number,
        project: project ? {
          id: project.id,
          name: project.name,
          group: group ? {
            id: group.id,
            name: group.name,
          } : null,
        } : null,
      } : null,
      parentDevice,
      childDevices,
    };

    return sendSuccess(res, formattedDevice);
  } catch (error) {
    console.error('获取设备详情错误:', error);
    return sendError(res, '获取设备详情失败', 500);
  }
});

router.post('/', authMiddleware, roleCheck('super_admin', 'group_admin', 'project_admin'), async (req: AuthRequest, res) => {
  try {
    const { name, type, subtype, protocol, roomId, parentDeviceId, config }: CreateDeviceRequest = req.body;

    if (roomId) {
      const room = db.findOne('rooms', { id: Number(roomId) });
      if (!room) {
        return sendError(res, '房间不存在');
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
    }

    if (parentDeviceId) {
      const parentDevice = db.findOne('devices', { id: Number(parentDeviceId) });
      if (!parentDevice) {
        return sendError(res, '父设备不存在');
      }
    }

    const device = db.create('devices', {
      name,
      type,
      subtype,
      protocol,
      roomId: roomId ? Number(roomId) : undefined,
      parentDeviceId: parentDeviceId ? Number(parentDeviceId) : undefined,
      config: config || {},
      status: 'offline',
      state: {},
    });

    // 获取房间信息
    const deviceRoom = device.roomId ? db.findOne('rooms', { id: device.roomId }) : null;
    // 获取父设备信息
    const deviceParentDevice = device.parentDeviceId ? db.findOne('devices', { id: device.parentDeviceId }) : null;

    const formattedDevice = {
      ...device,
      room: deviceRoom ? {
        id: deviceRoom.id,
        name: deviceRoom.name,
      } : null,
      parentDevice: deviceParentDevice ? {
        id: deviceParentDevice.id,
        name: deviceParentDevice.name,
      } : null,
    };

    return sendSuccess(res, formattedDevice, '设备创建成功');
  } catch (error) {
    console.error('创建设备错误:', error);
    return sendError(res, '创建设备失败', 500);
  }
});

router.put('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { name, subtype, roomId, parentDeviceId, config, status, state }: UpdateDeviceRequest = req.body;

    const existingDevice = db.findOne('devices', { id: Number(id) });
    if (!existingDevice) {
      return sendError(res, '设备不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      if (existingDevice.roomId) {
        const room = db.findOne('rooms', { id: existingDevice.roomId });
        if (room) {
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
      }
    }

    if (roomId && roomId !== existingDevice.roomId) {
      const room = db.findOne('rooms', { id: Number(roomId) });
      if (!room) {
        return sendError(res, '房间不存在');
      }
    }

    if (parentDeviceId && parentDeviceId !== existingDevice.parentDeviceId) {
      const parentDevice = db.findOne('devices', { id: Number(parentDeviceId) });
      if (!parentDevice) {
        return sendError(res, '父设备不存在');
      }
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (subtype !== undefined) updateData.subtype = subtype;
    if (roomId !== undefined) updateData.roomId = Number(roomId);
    if (parentDeviceId !== undefined) updateData.parentDeviceId = Number(parentDeviceId);
    if (config) updateData.config = config;
    if (status) updateData.status = status;
    if (state) updateData.state = state;

    const device = db.update('devices', { id: Number(id) }, updateData);

    if (!device) {
      return sendError(res, '更新设备失败', 500);
    }

    // 获取房间信息
    const deviceRoom = device.roomId ? db.findOne('rooms', { id: device.roomId }) : null;
    // 获取父设备信息
    const deviceParentDevice = device.parentDeviceId ? db.findOne('devices', { id: device.parentDeviceId }) : null;

    const formattedDevice = {
      ...device,
      room: deviceRoom ? {
        id: deviceRoom.id,
        name: deviceRoom.name,
      } : null,
      parentDevice: deviceParentDevice ? {
        id: deviceParentDevice.id,
        name: deviceParentDevice.name,
      } : null,
    };

    return sendSuccess(res, formattedDevice, '设备更新成功');
  } catch (error) {
    console.error('更新设备错误:', error);
    return sendError(res, '更新设备失败', 500);
  }
});

router.delete('/:id', authMiddleware, roleCheck('super_admin', 'group_admin', 'project_admin'), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const existingDevice = db.findOne('devices', { id: Number(id) });
    if (!existingDevice) {
      return sendError(res, '设备不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      if (existingDevice.roomId) {
        const room = db.findOne('rooms', { id: existingDevice.roomId });
        if (room) {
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
      }
    }

    const success = db.delete('devices', { id: Number(id) });

    if (!success) {
      return sendError(res, '删除设备失败', 500);
    }

    return sendSuccess(res, null, '设备删除成功');
  } catch (error) {
    console.error('删除设备错误:', error);
    return sendError(res, '删除设备失败', 500);
  }
});

router.post('/command', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { deviceId, action, params }: DeviceCommand = req.body;

    const device = db.findOne('devices', { id: Number(deviceId) });
    if (!device) {
      return sendError(res, '设备不存在', 404);
    }

    // 检查用户权限
    const isSuperAdmin = req.user!.roles.some(role => role.role === 'super_admin');
    if (!isSuperAdmin) {
      if (device.roomId) {
        const room = db.findOne('rooms', { id: device.roomId });
        if (room) {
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
      }
    }

    const updatedState = {
      ...(device.state || {}),
      ...params,
      lastCommand: action,
      lastCommandTime: new Date().toISOString(),
    };

    const updatedDevice = db.update('devices', { id: Number(deviceId) }, {
      state: updatedState,
    });

    if (!updatedDevice) {
      return sendError(res, '发送设备命令失败', 500);
    }

    return sendSuccess(res, {
      device: updatedDevice,
      command: { action, params },
      message: '命令已发送',
    }, '设备命令发送成功');
  } catch (error) {
    console.error('发送设备命令错误:', error);
    return sendError(res, '发送设备命令失败', 500);
  }
});

export default router;
