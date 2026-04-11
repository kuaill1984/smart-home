// 日志记录中间件
import Log from '../models/Log.js';
import { Sequelize } from 'sequelize';

// 格式化时间戳
function formatTimestamp() {
  return new Date().toISOString();
}

// 添加一个标志来控制是否禁用数据库日志记录
let disableDatabaseLogging = false;

// 记录日志
async function log(message, level = 'info', metadata = {}) {
  try {
    const timestamp = formatTimestamp();
    
    // 只有在不禁用数据库日志记录时才保存到数据库
    if (!disableDatabaseLogging) {
      // 保存到数据库
      await Log.create({
        timestamp,
        level,
        message,
        metadata
      });
    }
    
    // 同时输出到控制台
    const consoleMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
    
    switch (level) {
      case 'error':
        console.error(consoleMessage);
        break;
      case 'warn':
        console.warn(consoleMessage);
        break;
      case 'debug':
        if (process.env.NODE_ENV === 'development') {
          console.debug(consoleMessage);
        }
        break;
      default:
        console.log(consoleMessage);
    }
  } catch (error) {
    console.error('记录日志失败:', error);
  }
}

// 获取日志列表
async function getLogs(options = {}) {
  // 临时禁用数据库日志记录，避免查询日志时产生新日志
  disableDatabaseLogging = true;
  
  try {
    const { 
      level, 
      startTime, 
      endTime, 
      limit = 100, 
      offset = 0 
    } = options;
    
    // 构建查询条件
    const where = {};
    
    // 按级别过滤
    if (level) {
      where.level = level;
    }
    
    // 按时间范围过滤
    if (startTime) {
      where.timestamp = {
        ...where.timestamp,
        [Sequelize.Op.gte]: new Date(startTime)
      };
    }
    
    if (endTime) {
      where.timestamp = {
        ...where.timestamp,
        [Sequelize.Op.lte]: new Date(endTime)
      };
    }
    
    // 查询总数
    const total = await Log.count({ where });
    
    // 查询分页数据
    const logs = await Log.findAll({
      where,
      order: [['timestamp', 'DESC']], // 按时间倒序排列
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10)
    });
    
    return {
      total,
      logs,
      limit,
      offset
    };
  } catch (error) {
    console.error('获取日志失败:', error);
    return {
      total: 0,
      logs: [],
      limit: options.limit || 100,
      offset: options.offset || 0
    };
  } finally {
    // 确保无论如何都会重新启用数据库日志记录
    disableDatabaseLogging = false;
  }
}

// 清理日志
async function clearLogs() {
  try {
    await Log.destroy({ where: {} });
    await log('日志已清理');
  } catch (error) {
    console.error('清理日志失败:', error);
  }
}

// 根据URL获取页面名称
function getPageName(url) {
  if (!url) return '';
  
  const urlLower = url.toLowerCase();
  
  // API端点对应的页面名称映射
  const pageMap = {
    // 房间相关页面
    '/api/room/list': '房间管理',
    '/room/list': '房间管理',
    '/api/room/detail': '房间详情',
    '/room/detail': '房间详情',
    '/api/room/create': '创建房间',
    '/room/create': '创建房间',
    '/api/room/update': '更新房间',
    '/room/update': '更新房间',
    '/api/room/delete': '删除房间',
    '/room/delete': '删除房间',
    '/api/room/status': '房间状态',
    '/room/status': '房间状态',
    
    // 角色管理相关页面
    '/api/role/list': '角色管理',
    '/role/list': '角色管理',
    '/api/role/create': '创建角色',
    '/role/create': '创建角色',
    '/api/role/update': '更新角色',
    '/role/update': '更新角色',
    '/api/role/delete': '删除角色',
    '/role/delete': '删除角色',
    '/api/role/batch': '批量删除角色',
    '/role/batch': '批量删除角色',
    
    // 用户相关页面
    '/api/auth/login': '用户登录',
    '/auth/login': '用户登录',
    '/api/auth/logout': '用户登出',
    '/auth/logout': '用户登出',
    '/api/user/info': '用户信息',
    '/user/info': '用户信息',
    '/api/user/create': '创建用户',
    '/user/create': '创建用户',
    
    // 集团相关页面
    '/api/group/list': '集团管理',
    '/group/list': '集团管理',
    '/api/group/detail': '集团详情',
    '/group/detail': '集团详情',
    
    // 日志相关页面
    '/api/log/list': '日志查询',
    '/log/list': '日志查询',
    '/api/log/stats': '日志统计',
    '/log/stats': '日志统计',
    
    // 系统相关页面
    '/api/health': '健康检查',
    '/health': '健康检查',
    '/api/db/status': '数据库状态'
  };
  
  // 精确匹配 - 使用精确路径匹配或基础路径匹配
  // 先尝试精确匹配
  if (pageMap[urlLower]) {
    return pageMap[urlLower];
  }
  
  // 如果没有精确匹配，尝试去掉查询参数后的匹配
  const urlWithoutParams = urlLower.split('?')[0];
  if (pageMap[urlWithoutParams]) {
    return pageMap[urlWithoutParams];
  }
  
  // 使用更严格的路径匹配（确保路径边界正确）
  for (const [path, name] of Object.entries(pageMap)) {
    // 匹配完整路径或以斜杠结尾的路径
    if (urlLower === path || urlLower.startsWith(path + '/') || urlLower.startsWith(path + '?')) {
      return name;
    }
  }
  
  // 通用匹配
  if (urlLower.includes('/room/')) {
    return '房间管理';
  }
  if (urlLower.includes('/auth/') || urlLower.includes('/user/')) {
    return '用户管理';
  }
  if (urlLower.includes('/group/')) {
    return '集团管理';
  }
  if (urlLower.includes('/log/')) {
    return '日志管理';
  }
  if (urlLower.includes('/role/')) {
    return '角色管理';
  }
  if (urlLower.includes('/api/db/')) {
    return '数据库操作';
  }
  
  return '未知页面';
}

// API请求日志中间件
function requestLoggerMiddleware(req, res, next) {
  // 检查是否为监控页面请求，排除监控页面相关的API调用，避免日志循环增长
  // 这包括监控页面本身、所有日志相关的API、监控相关的请求以及Vite开发服务器请求
  const isMonitorRequest = 
    // 监控页面相关
    req.originalUrl.includes('/api-monitor') || 
    req.url.includes('/api-monitor') ||
    // 日志相关API (精确匹配，避免匹配login等包含log的路径)
    req.path === '/log/list' ||
    req.path === '/log' ||
    req.path === '/log/clear' ||
    req.path === '/log/stats' ||
    req.path.startsWith('/log/') ||
    req.path.startsWith('/logs/') ||
    req.originalUrl === '/api/log/list' ||
    req.originalUrl === '/api/log' ||
    req.originalUrl === '/api/log/clear' ||
    req.originalUrl === '/api/log/stats' ||
    req.originalUrl.startsWith('/api/log/') ||
    req.originalUrl.startsWith('/api/logs/') ||
    // 数据库状态监控请求（监控面板上的请求，不记录日志）
    req.path === '/api/db/status' ||
    req.path === '/db/status' ||
    req.originalUrl === '/api/db/status' ||
    req.originalUrl === '/db/status' ||
    // Vite开发服务器请求（不记录日志）
    req.url.includes('/@vite/') ||
    req.originalUrl.includes('/@vite/');
  
  // 如果是监控页面相关请求，直接跳过日志记录
  if (isMonitorRequest) {
    next();
    return;
  }
  
  // 对于非监控页面请求，正常记录日志
  const startTime = Date.now();
  const requestId = generateRequestId();
  
  // 记录请求信息（不记录密码等敏感信息）
  const requestBody = { ...req.body };
  if (requestBody.password) {
    requestBody.password = '******';
  }
  
  // 使用立即执行的异步函数记录请求
      (async () => {
        const pageName = getPageName(req.originalUrl);
        await log(`接受：前端 ${pageName} API 请求`, 'info', {
      requestId,
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      headers: {
        userAgent: req.headers['user-agent'],
        authorization: req.headers.authorization ? 'Bearer ***' : null
      },
      query: req.query,
      body: requestBody
    });
  })();
  
  // 保存原始响应方法
  const originalSend = res.send;
  
  // 重写响应方法以记录响应信息
  res.send = function(body) {
    const duration = Date.now() - startTime;
    
    // 构建响应元数据
    const responseMetadata = {
      requestId,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      responseSize: body.length
    };
    
    // 尝试解析响应体以获取实际数据
    try {
      // 只对JSON响应尝试解析
      if (body && (typeof body === 'string' || body instanceof Buffer)) {
        const contentType = res.getHeader('content-type');
        if (contentType && contentType.includes('application/json')) {
          const parsedBody = JSON.parse(body.toString());
          // 只记录响应数据，不包含code和msg等元信息
          if (parsedBody.data) {
            responseMetadata.responseData = parsedBody.data;
          } else {
            // 如果没有data字段，记录整个解析后的body
            responseMetadata.responseData = parsedBody;
          }
        }
      }
    } catch (error) {
      // 解析失败时不影响日志记录
      console.error('解析响应体失败:', error);
    }
    
    // 使用立即执行的异步函数记录响应
      (async () => {
        const pageName = getPageName(req.originalUrl);
        await log(`发送：后端 ${pageName} API 完成`, 'info', responseMetadata);
      })();
    
    // 调用原始的send方法
    return originalSend.call(this, body);
  };
  
  next();
}

// 生成请求ID
function generateRequestId() {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

// 设置disableDatabaseLogging的值
function setDisableDatabaseLogging(value) {
  disableDatabaseLogging = value;
}

// 获取disableDatabaseLogging的值
function getDisableDatabaseLogging() {
  return disableDatabaseLogging;
}

export {
  log,
  getLogs,
  clearLogs,
  requestLoggerMiddleware,
  setDisableDatabaseLogging,
  getDisableDatabaseLogging
};