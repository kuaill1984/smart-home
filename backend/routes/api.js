// 内置后端服务API路由
import express from 'express';
const router = express.Router();
import authMiddleware from '../middleware/auth.js';
import AuthController from '../controllers/AuthController.js';
import UserController from '../controllers/UserController.js';
import RoomController from '../controllers/RoomController.js';
import LogController from '../controllers/LogController.js';
import ProjectController from '../controllers/ProjectController.js';
import GroupController from '../controllers/GroupController.js';
import StoreController from '../controllers/StoreController.js';
import ServerController from '../controllers/ServerController.js';
import RoleController from '../controllers/RoleController.js';

// 认证相关路由（无需认证）
router.post('/auth/login', AuthController.login);

// 无需认证的路由（用于开发测试和公开数据）
// 用户信息路由（无需认证，便于前端获取用户基本信息）
router.get('/user/info', AuthController.getUserInfo);

// 角色列表路由（无需认证，便于前端获取角色信息）
router.get('/role/list', RoleController.getRoleList);

// 项目和集团查询路由（无需认证）
router.get('/project/list', ProjectController.getProjectList);
router.get('/project/:id', ProjectController.getProjectDetail);
router.get('/group/list', GroupController.getGroupList);
router.get('/group/:id', GroupController.getGroupDetail);
router.get('/group/:id/projects', GroupController.getGroupProjects);
// 门店查询路由（无需认证）
router.get('/group/:id/stores', StoreController.getStoreList);
router.get('/store/:id', StoreController.getStoreDetail);



// 房间管理路由（仅查询接口无需认证）
router.get('/room/list', RoomController.getRoomList);
router.get('/room/status', RoomController.getRoomStatusList);

// 数据库状态检查路由（无需认证，便于监控）
import DatabaseController from '../controllers/DatabaseController.js';
import os from 'os';

router.get('/db/status', DatabaseController.getDatabaseStatus);
router.post('/database/export', DatabaseController.exportDatabase);
router.post('/database/import', DatabaseController.importDatabase);
router.post('/database/import-sqlserver', DatabaseController.importSqlServerDatabase);

// 日志管理路由（无需认证，便于监控）
router.get('/log/list', LogController.getLogList);
router.get('/log/login', LogController.getLoginLogs); // 新增登录日志API
router.delete('/log/clear', LogController.clearLogData);
router.get('/log/stats', LogController.getLogStats);

// 服务器管理路由（无需认证，便于监控）
router.get('/server/list', ServerController.getServerList);
router.post('/server/start', ServerController.startServer);
router.post('/server/stop', ServerController.stopServer);
router.post('/server/restart', ServerController.restartServer);

// 前端服务器管理路由（无需认证，便于监控）
router.get('/server/frontend/list', ServerController.getFrontendServerList);
router.post('/server/frontend/start', ServerController.startFrontendServer);
router.post('/server/frontend/stop', ServerController.stopFrontendServer);
router.post('/server/frontend/restart', ServerController.restartFrontendServer);

// 后端服务器管理路由（无需认证，便于监控）
router.get('/server/backend/list', ServerController.getBackendServerList);
router.post('/server/backend/start', ServerController.startBackendServer);
router.post('/server/backend/stop', ServerController.stopBackendServer);
router.post('/server/backend/restart', ServerController.restartBackendServer);

// 需要认证的路由
router.use(authMiddleware);

// 项目管理的写操作路由（需要认证）
router.post('/project', ProjectController.createProject);
router.put('/project/:id', ProjectController.updateProject);
router.delete('/project/:id', ProjectController.deleteProject);
router.put('/project/:id/status', ProjectController.updateProjectStatus);

// 集团管理的写操作路由（需要认证）
router.post('/group', GroupController.createGroup);
router.put('/group/:id', GroupController.updateGroup);
router.delete('/group/:id', GroupController.deleteGroup);
router.post('/group/:id/projects', GroupController.assignProjectToGroup);
router.delete('/group/:id/projects/:projectId', GroupController.removeProjectFromGroup);

// 用户管理路由（需要认证）
router.get('/user/list', UserController.getUserList);
// 支持两种创建用户的路由格式，保持向后兼容
router.post('/user', UserController.createUser);
router.post('/user/create', UserController.createUser);
// 更新用户
router.put('/user/:id', UserController.updateUser);
// 删除用户
router.delete('/user/:id', UserController.deleteUser);
// 切换用户状态
router.put('/user/:id/status', UserController.toggleUserStatus);

// 房间管理的写操作路由（需要认证）
router.post('/room/create', RoomController.createRoom);
router.put('/room/:id', RoomController.updateRoom);
router.delete('/room/:id', RoomController.deleteRoom);
router.put('/room/:id/status', RoomController.changeRoomStatus);



// 门店管理的写操作路由（需要认证）
router.post('/group/:id/stores', StoreController.createStore);
router.put('/store/:id', StoreController.updateStore);
router.delete('/store/:id', StoreController.deleteStore);
router.delete('/store/batch', StoreController.batchDeleteStores);

// 角色管理的写操作路由（需要认证）
router.post('/role', RoleController.createRole);
router.put('/role/:id', RoleController.updateRole);
router.delete('/role/:id', RoleController.deleteRole);
router.post('/role/batch', RoleController.deleteRole); // 支持POST批量删除

// 健康检查路由
router.get('/health', (req, res) => {
  res.json({
    code: 200,
    msg: '服务运行正常',
    data: {
      timestamp: new Date().toISOString(),
      nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development',
      memoryUsage: {
        rss: `${(process.memoryUsage().rss / 1024 / 1024).toFixed(2)} MB`,
        heapUsed: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`,
        heapTotal: `${(process.memoryUsage().heapTotal / 1024 / 1024).toFixed(2)} MB`
      },
      uptime: `${Math.floor(process.uptime() / 3600)}h ${Math.floor((process.uptime() % 3600) / 60)}m ${Math.floor(process.uptime() % 60)}s`,
      hostname: os.hostname(),
      platform: os.platform(),
      apiMonitorUrl: '/api-monitor.html'
    }
  });
});

export default router;