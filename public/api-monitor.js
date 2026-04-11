// API基础URL 设置为当前域名的API路径，确保能正确访问后端API
const API_BASE_URL = '/api';
let startTime = new Date();

// 本地文件路径和网络地址
const LOCAL_FILE_PATH = 'file:///E:/Visual-Studio-Code/%E5%9C%A8%E7%BA%BFPMS%E7%B3%BB%E7%BB%9F/Frontend-Server/public/api-monitor.html';
const NETWORK_URL = 'http://localhost:8080/api-monitor.html';

// 检查当前页面是否在本地文件路径
const isLocalFile = window.location.protocol === 'file:';

// 检查服务器是否在线
async function isServerOnline() {
  try {
    const response = await fetch('/api/db/status', {
      method: 'HEAD',
      timeout: 2000
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}

// 跳转到指定URL并刷新
function redirectAndRefresh(url) {
  window.location.href = url;
  window.location.reload();
}

// 尝试检查服务器状态并跳转
async function checkServerStatusAndRedirect() {
  if (!isLocalFile) {
    // 当前在网络地址，检查服务器是否在线
    const online = await isServerOnline();
    if (!online) {
      console.log('服务器已关闭，跳转到本地文件路径');
      redirectAndRefresh(LOCAL_FILE_PATH);
    }
  } else {
    // 当前在本地文件路径，检查服务器是否在线
    const online = await isServerOnline();
    if (online) {
      console.log('服务器已启动，跳转到网络地址');
      redirectAndRefresh(NETWORK_URL);
    }
  }
}

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
  // 设置当前时间
  updateCurrentTime();
  setInterval(updateCurrentTime, 1000);
  
  // 更新活跃时间
  updateActiveTime();
  setInterval(updateActiveTime, 1000);
  
  // 检查数据库状态
  checkDatabaseStatus();
  setInterval(checkDatabaseStatus, 5000); // 每5秒检查一次数据库状态
  
  // 检查服务器状态并进行页面跳转
  await checkServerStatusAndRedirect();
  setInterval(checkServerStatusAndRedirect, 5000); // 每5秒检查一次服务器状态并尝试跳转
  
  // 直接加载数据，日志API现在无需认证
  // 加载统计数据
  await loadStats();
  
  // 加载日志数据
  await loadLogs();
  
  // 如果当前显示的是前端或后端服务器状态标签，加载对应的服务器列表
  if (document.querySelector('.tab[data-tab="frontend-status"].active')) {
    await loadFrontendServerList();
  } else if (document.querySelector('.tab[data-tab="backend-status"].active')) {
    await loadBackendServerList();
  }
    
  // 设置自动刷新
  setInterval(() => {
    loadLogs();
    loadStats();
    checkDatabaseStatus(); // 自动刷新数据库状态
    // 根据当前显示的标签页刷新对应的服务器列表
    if (document.querySelector('.tab[data-tab="frontend-status"].active')) {
      loadFrontendServerList();
    } else if (document.querySelector('.tab[data-tab="backend-status"].active')) {
      loadBackendServerList();
    }
  }, 30000); // 30秒自动刷新
  

  
  // 绑定事件
  bindEvents();
});

// 获取请求头（现在无需认证）
function getHeaders() {
  return {
    'Content-Type': 'application/json'
  };
}

// 显示错误信息到页面
function displayError(error) {
  const errorDisplay = document.getElementById('error-display');
  const errorDetails = document.getElementById('error-details');
  
  if (errorDisplay && errorDetails) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error && error.stack ? error.stack : '';
    
    errorDetails.textContent = `${errorMessage}\n\n${errorStack}`;
    errorDisplay.style.display = 'block';
  }
}

// 加载统计数据
async function loadStats() {
  try {
    // 如果是本地文件模式，不进行API调用
    if (isLocalFile) {
      // 在本地文件模式下，显示默认值
      document.getElementById('total-logs').textContent = '0';
      document.getElementById('error-logs').textContent = '0';
      document.getElementById('recent-logs').textContent = '0';
      return;
    }
    
    const url = `${API_BASE_URL}/log/stats`;
    console.log('尝试加载统计数据:', url);
    const response = await fetch(url, {
      headers: getHeaders()
    });
    
    console.log('统计数据请求响应状态:', response.status);
    const data = await response.json();
    console.log('统计数据响应:', data);
    
    if (data.code === 0) {
      const stats = data.data;
      document.getElementById('total-logs').textContent = stats.total || 0;
      document.getElementById('error-logs').textContent = stats.levelCounts?.error || 0;
      document.getElementById('recent-logs').textContent = stats.recent24Hours || 0;
    } else {
      console.error('统计数据API返回错误:', data.code, data.message);
      displayError(new Error(`统计数据API返回错误: ${data.code} ${data.message}`));
    }
  } catch (error) {
    console.error('加载统计数据失败:', error);
    // 显示详细的错误信息
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('错误详情:', errorMessage, error);
    displayError(error);
  }
}

// 加载日志数据
async function loadLogs() {
  try {
    const logsList = document.getElementById('logs-list');
    
    // 如果是本地文件模式，不进行API调用
    if (isLocalFile) {
      logsList.innerHTML = '<div class="text-center text-gray-500 p-4">本地文件模式下不显示日志</div>';
      return;
    }
    
    logsList.innerHTML = '<div class="loading">加载中...</div>';
    
    const level = document.getElementById('log-level').value;
    const timeRange = document.getElementById('time-range').value;
    const limit = document.getElementById('limit').value;
    
    // 构建查询参数
    let queryParams = new URLSearchParams();
    if (level) queryParams.append('level', level);
    if (limit) queryParams.append('limit', limit);
    
    // 处理时间范围
    if (timeRange) {
      const endTime = new Date();
      let startTime;
      
      if (timeRange === '1h') {
        startTime = new Date(endTime.getTime() - 60 * 60 * 1000);
      } else if (timeRange === '24h') {
        startTime = new Date(endTime.getTime() - 24 * 60 * 60 * 1000);
      } else if (timeRange === '7d') {
        startTime = new Date(endTime.getTime() - 7 * 24 * 60 * 60 * 1000);
      }
      
      if (startTime) {
        queryParams.append('startTime', startTime.toISOString());
        queryParams.append('endTime', endTime.toISOString());
      }
    }
    
    const url = `${API_BASE_URL}/log/list?${queryParams.toString()}`;
    console.log('尝试加载日志数据:', url);
    const response = await fetch(url, {
      headers: getHeaders()
    });
    
    console.log('日志数据请求响应状态:', response.status);
    const data = await response.json();
    console.log('日志数据响应:', data);
    
    if (data.code === 0) {
      const logs = data.data.logs || [];
      
      if (logs.length === 0) {
        logsList.innerHTML = '<div class="loading">暂无日志记录</div>';
        return;
      }
      
      logsList.innerHTML = '';
      
      // 解析日志内容并生成详细说明
      function parseLogContent(log) {
        // 获取原始日志数据（处理数据库模型实例）
        const logData = log.get ? log.get() : log;
        const message = logData.message || log.message || '';
        const level = logData.level || log.level || '';
        const metadata = logData.metadata || log.metadata || {};
        
        // 基础说明
        let explanation = '';
        
        // 根据日志消息和metadata生成详细解析
        if (message.includes('收到API请求')) {
          const method = metadata.method || '未知方法';
          const url = metadata.url || '未知URL';
          const ip = metadata.ip || '未知IP';
          const body = metadata.body || {};
          const query = metadata.query || {};
          
          // 解析操作类型和页面名称
          let operationType = getOperationType(url);
          const urlPath = getUrlPath(url);
          const pageName = getPageName(url);
          
          // 提取详细操作信息
          let details = '';
          
          // 解析用户信息
          if (url.includes('/auth/login')) {
            const username = body.username || query.username || '未知用户';
            details = `用户: ${username}`;
          }
          // 解析房间相关操作
          else if (url.includes('/room/')) {
            // 房间列表特殊处理
            if (url.includes('/room/list')) {
              const pageInfo = [];
              if (query.current) pageInfo.push(`第${query.current}页`);
              if (query.size) pageInfo.push(`${query.size}条/页`);
              if (pageInfo.length > 0) {
                details = pageInfo.join(', ');
              } else {
                details = '房间列表查询';
              }
            }
            // 房间详情处理
            else if (url.includes('/room/detail')) {
              const roomId = query.id || extractRoomId(urlPath);
              if (roomId) {
                details = `房间ID: ${roomId}`;
              } else {
                details = '获取房间详情';
              }
            }
            // 其他房间操作
            else {
              // 获取房间ID
              const roomId = extractRoomId(urlPath);
              if (roomId) {
                details = `房间ID: ${roomId}`;
              }
              // 解析房间状态变化
              if (url.includes('/status') && body.status) {
                details += `, 状态: ${getStatusText(body.status)}`;
              }
            }
          }
          // 解析用户管理操作
          else if (url.includes('/user/')) {
            const userId = extractIdFromUrl(urlPath);
            if (userId) {
              details = `用户ID: ${userId}`;
            } else if (url.includes('/create')) {
              details = `创建用户: ${body.username || '未知'}`;
            }
          }
          // 解析日志查询操作
          else if (url.includes('/log/list')) {
            if (query.level) details = `日志级别: ${query.level}`;
            if (query.limit) details += `${details ? ', ' : ''}限制条数: ${query.limit}`;
          }
          
          // 构建友好的日志说明，包含页面名称
          if (pageName) {
            explanation = `${pageName} - ${operationType}`;
            if (details) {
              explanation += ` (${details})`;
            }
            // 添加请求方法和路径
            explanation += ` - ${method} ${urlPath}`;
          } else {
            // 对于房间管理列表请求，显示更友好的说明
            if (operationType === '房间管理' && url.includes('/room/list')) {
              explanation = `${operationType} - 列表查询 - 状态码: ${metadata.statusCode || '未知'} - 耗时: ${metadata.duration || '未知'}`;
              if (details) {
                explanation += ` (${details})`;
              }
            } else {
              // 其他操作保持原有格式
              explanation = `${operationType} - ${method} ${urlPath} - IP: ${ip}`;
              if (details) {
                explanation += ` (${details})`;
              }
            }
          }
        } else if (message.includes('API响应完成')) {
          const statusCode = metadata.statusCode || '未知状态';
          const duration = metadata.duration || '未知时间';
          const requestId = metadata.requestId || '未知请求';
          const url = metadata.url || '';
          
          // 根据状态码添加额外说明
          let statusInfo = '';
          if (statusCode >= 200 && statusCode < 300) {
            statusInfo = '成功';
          } else if (statusCode >= 400 && statusCode < 500) {
            statusInfo = '客户端错误';
          } else if (statusCode >= 500) {
            statusInfo = '服务器错误';
          }
          
          // 获取页面名称
          const pageName = getPageName(url);
          
          if (pageName) {
            explanation = `${pageName} - 请求处理${statusInfo} - 状态码: ${statusCode} - 耗时: ${duration}`;
          } else {
            explanation = `请求处理${statusInfo} - 状态码: ${statusCode} - 耗时: ${duration}`;
          }
        } else if (level === 'error') {
          explanation = '系统错误 - 需要检查错误详情并及时处理';
        } else if (level === 'warn') {
          explanation = '系统警告 - 存在潜在问题需要关注';
        } else if (level === 'debug') {
          explanation = '调试信息 - 开发环境排查问题使用';
        } else if (message.includes('日志清理成功')) {
          explanation = '日志管理 - 系统日志已成功清理';
        } else if (message.includes('记录日志失败')) {
          explanation = '日志错误 - 日志记录操作失败，检查数据库连接';
        } else if (message.includes('获取日志')) {
          explanation = '日志查询 - 系统正在查询日志数据';
        } else {
          // 尝试根据metadata中的url识别页面名称
          const url = metadata.url || '';
          const pageName = getPageName(url);
          if (pageName) {
            explanation = `${pageName} - ${message}`;
          } else {
            explanation = '常规信息 - 系统运行状态记录';
          }
        }
        return explanation;
      }
    
      // 根据URL判断操作类型
      function getOperationType(url) {
        if (!url) return '未知操作';
        
        const urlLower = url.toLowerCase();
        
        // 精确匹配具体操作
        if (urlLower.includes('/auth/login')) {
          return '用户登录';
        }
        if (urlLower.includes('/auth/logout')) {
          return '用户登出';
        }
        if (urlLower.includes('/user/info')) {
          return '获取用户信息';
        }
        if (urlLower.includes('/user/create')) {
          return '创建用户';
        }
        // 角色管理相关操作
        if (urlLower.includes('/role/list')) {
          return '角色列表查询';
        }
        if (urlLower.includes('/role/create')) {
          return '创建角色';
        }
        if (urlLower.includes('/role/update')) {
          return '更新角色';
        }
        if (urlLower.includes('/role/delete')) {
          return '删除角色';
        }
        if (urlLower.includes('/role/batch')) {
          return '批量删除角色';
        }
        if (urlLower.includes('/room/list')) {
          return '房间列表查询';
        }
        if (urlLower.includes('/room/detail')) {
          return '房间详情查看';
        }
        if (urlLower.includes('/room/create')) {
          return '创建房间';
        }
        if (urlLower.includes('/room/update')) {
          return '更新房间';
        }
        if (urlLower.includes('/room/delete')) {
          return '删除房间';
        }
        if (urlLower.includes('/room/status')) {
          return '房间状态管理';
        }
        if (urlLower.includes('/group/list')) {
          return '集团列表查询';
        }
        if (urlLower.includes('/group/detail')) {
          return '集团详情查看';
        }
        if (urlLower.includes('/log/list')) {
          return '日志查询';
        }
        if (urlLower.includes('/log/stats')) {
          return '日志统计';
        }
        if (urlLower.includes('/health')) {
          return '健康检查';
        }
        if (urlLower.includes('/api/db/status')) {
          return '数据库状态检查';
        }
        
        // 通用类别匹配
        if (urlLower.includes('/auth/')) {
          return '用户认证';
        }
        if (urlLower.includes('/user/')) {
          return '用户管理';
        }
        if (urlLower.includes('/room/')) {
          return '房间管理';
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
        if (urlLower.includes('/api-monitor')) {
          return '监控操作';
        }
        if (urlLower.includes('/api/db/')) {
          return '数据库操作';
        }
        return '系统操作';
      }
    
      // 根据URL获取页面名称
      function getPageName(url) {
        if (!url) return '';
        
        const urlLower = url.toLowerCase();
        
        // API端点对应的页面名称映射
        const pageMap = {
          // 房间相关页面
          '/api/room/list': '房间管理页面',
          '/room/list': '房间管理页面',
          '/api/room/detail': '房间详情页面',
          '/room/detail': '房间详情页面',
          '/api/room/create': '创建房间页面',
          '/room/create': '创建房间页面',
          '/api/room/update': '更新房间页面',
          '/room/update': '更新房间页面',
          '/api/room/delete': '删除房间操作',
          '/room/delete': '删除房间操作',
          '/api/room/status': '房间状态管理页面',
          '/room/status': '房间状态管理页面',
          
          // 角色管理相关页面
          '/api/role/list': '角色管理页面',
          '/role/list': '角色管理页面',
          '/api/role/create': '创建角色页面',
          '/role/create': '创建角色页面',
          '/api/role/update': '更新角色页面',
          '/role/update': '更新角色页面',
          '/api/role/delete': '删除角色操作',
          '/role/delete': '删除角色操作',
          '/api/role/batch': '批量删除角色操作',
          '/role/batch': '批量删除角色操作',
          
          // 用户相关页面
          '/api/auth/login': '登录页面',
          '/auth/login': '登录页面',
          '/api/auth/logout': '退出登录',
          '/auth/logout': '退出登录',
          '/api/user/info': '用户信息页面',
          '/user/info': '用户信息页面',
          '/api/user/create': '创建用户页面',
          '/user/create': '创建用户页面',
          
          // 集团相关页面
          '/api/group/list': '集团管理页面',
          '/group/list': '集团管理页面',
          '/api/group/detail': '集团详情页面',
          '/group/detail': '集团详情页面',
          
          // 日志相关页面
          '/api/log/list': '日志查询页面',
          '/log/list': '日志查询页面',
          '/api/log/stats': '日志统计页面',
          '/log/stats': '日志统计页面',
          
          // 系统相关页面
          '/api/health': '健康检查',
          '/health': '健康检查',
          '/api/db/status': '数据库状态页面'
        };
        
        // 精确匹配
        for (const [path, name] of Object.entries(pageMap)) {
          if (urlLower.includes(path)) {
            return name;
          }
        }
        
        // 通用匹配
        if (urlLower.includes('/room/')) {
          return '房间管理页面';
        }
        if (urlLower.includes('/auth/') || urlLower.includes('/user/')) {
          return '用户管理页面';
        }
        if (urlLower.includes('/group/')) {
          return '集团管理页面';
        }
        if (urlLower.includes('/log/')) {
          return '日志管理页面';
        }
        if (urlLower.includes('/role/')) {
          return '角色管理页面';
        }
        return '';
      }
    
      // 获取URL路径（去掉查询参数）
      function getUrlPath(url) {
        if (!url) return '';
        const pathMatch = url.match(/^[^?]+/);
        return pathMatch ? pathMatch[0] : url;
      }
      
      // 从URL中提取房间ID
      function extractRoomId(url) {
        const match = url.match(/\/room\/(\d+)/);
        return match ? match[1] : null;
      }
    
      // 从URL中提取ID参数
      function extractIdFromUrl(url) {
        const parts = url.split('/');
        for (let i = parts.length - 1; i >= 0; i--) {
          if (parts[i] && !isNaN(parseInt(parts[i]))) {
            return parts[i];
          }
        }
        return null;
      }
    
      // 获取状态文本
      function getStatusText(status) {
        const statusMap = {
          'available': '可用',
          'occupied': '占用中',
          'maintenance': '维护中',
          'cleaning': '清洁中',
          'reserved': '已预订',
          '1': '可用',
          '2': '占用中',
          '3': '维护中'
        };
        return statusMap[status] || status;
      }
    
      try {
        if (Array.isArray(logs) && logs.length > 0) {
            logs.forEach(log => {
            const logEntry = document.createElement('div');
            logEntry.className = 'log-entry';
            
            // 解析元数据
            let metadataHtml = '';
            if (log.metadata) {
              metadataHtml = JSON.stringify(log.metadata, null, 2);
            }
            
            // 获取日志解析说明
            const logExplanation = parseLogContent(log);
            
            logEntry.innerHTML = `
              <div class="log-header">
                <span class="log-message">${log.message}</span>
                <span class="log-time">${formatTime(log.timestamp)}</span>
                <span class="log-level ${log.level}">${log.level}</span>
              </div>
              ${metadataHtml ? `<div class="log-metadata">🔍 <strong>数据：</strong>${metadataHtml}</div>` : ''}
            `;
            
            // 使用insertBefore将日志添加到容器开头，使最新的日志显示在最上面
            if (logsList.firstChild) {
              logsList.insertBefore(logEntry, logsList.firstChild);
            } else {
              logsList.appendChild(logEntry);
            }
          });
        }
      } catch (error) {
        console.error('加载日志失败:', error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('错误详情:', errorMessage, error);
        // 显示更详细的错误信息
        const logsList = document.getElementById('logs-list');
        logsList.innerHTML = `<div class="loading">加载失败，请检查网络连接<br>错误: ${errorMessage}</div>`;
        // 同时在顶部显示详细错误
        displayError(error);
      }
    }

    // 清空日志
    async function clearAllLogs() {
      if (isLocalFile) {
        alert('本地文件模式下不支持清空日志操作');
        return;
      }
      
      if (!confirm('确定要清空所有日志吗？此操作不可恢复。')) return;
      
      try {
        const response = await fetch(`${API_BASE_URL}/log/clear`, {
          method: 'DELETE',
          headers: getHeaders()
        });
          
        const data = await response.json();
        if (data.code === 0) {
          alert('日志清空成功');
          loadLogs();
          loadStats();
        } else {
          alert('日志清空失败: ' + (data.msg || '未知错误'));
        }
      } catch (error) {
        console.error('清空日志失败:', error);
        alert('清空日志失败，请检查网络连接');
      }
    }

    // 格式化时间
    function formatTime(timestamp) {
      const date = new Date(timestamp);
      const now = new Date();
      const diff = now - date;
      
      // 如果是今天的日志，只显示时间
      if (date.toDateString() === now.toDateString()) {
        return date.toLocaleTimeString('zh-CN');
      }
      
      // 如果是昨天的日志
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      if (date.toDateString() === yesterday.toDateString()) {
        return '昨天 ' + date.toLocaleTimeString('zh-CN');
      }
      
      // 其他情况显示完整日期
      return date.toLocaleString('zh-CN');
    }

    // 更新当前时间
    function updateCurrentTime() {
      const now = new Date();
      const timeString = now.toLocaleString('zh-CN');
      // 更新前端和后端服务器页面的时间显示
      if (document.getElementById('frontend-current-time')) {
        document.getElementById('frontend-current-time').textContent = timeString;
      }
      if (document.getElementById('backend-current-time')) {
        document.getElementById('backend-current-time').textContent = timeString;
      }
      // 保留原有的时间显示，确保兼容性
      if (document.getElementById('current-time')) {
        document.getElementById('current-time').textContent = timeString;
      }
    }

    // 更新活跃时间
    function updateActiveTime() {
      const now = new Date();
      const diff = Math.floor((now - startTime) / 1000);
      
      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;
      
      let timeStr = '';
      if (hours > 0) timeStr += `${hours}小时`;
      if (minutes > 0) timeStr += `${minutes}分钟`;
      timeStr += `${seconds}秒`;
      
      document.getElementById('active-time').textContent = timeStr;
    }
    
    // 刷新数据
    async function refreshData() {
      const refreshBtn = document.getElementById('refresh-btn');
      refreshBtn.classList.add('spinning');
      
      try {
        await Promise.all([loadStats(), loadLogs()]);
      } finally {
        // 延迟移除动画，让用户看到刷新效果
        setTimeout(() => {
          refreshBtn.classList.remove('spinning');
        }, 500);
      }
    }

    // 服务器控制函数
    async function controlServer(action) {
      if (isLocalFile) {
        alert('本地文件模式下不支持服务器控制操作');
        return;
      }
  
      const serverName = document.getElementById('server-select').value;
      const resultDiv = document.getElementById('server-operation-result');
      const button = document.getElementById(`${action}-server-btn`);
      
      // 显示操作中状态
      resultDiv.style.display = 'block';
      resultDiv.style.backgroundColor = '#e2e8f0';
      resultDiv.innerHTML = `正在${action === 'start' ? '启动' : action === 'stop' ? '停止' : '重启'}服务器 ${serverName}...`;
      
      // 禁用按钮
      button.disabled = true;
  
      try {
        // 调用相应的API
        const response = await fetch(`${API_BASE_URL}/server/${action}`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ serverName })
        });
        
        const data = await response.json();
        
        // 显示结果
        if (data.code === 0 || data.code === 200) {
          resultDiv.style.backgroundColor = '#c6f6d5';
          resultDiv.style.color = '#22543d';
          resultDiv.innerHTML = `${data.msg || `服务器${action === 'start' ? '启动' : action === 'stop' ? '停止' : '重启'}成功`}`;
          
          // 重新加载服务器列表
          loadServerList();
        } else {
          resultDiv.style.backgroundColor = '#fed7d7';
          resultDiv.style.color = '#c53030';
          resultDiv.innerHTML = `操作失败: ${data.msg || '未知错误'}`;
        }
      } catch (error) {
        console.error(`服务器${action}操作失败:`, error);
        resultDiv.style.backgroundColor = '#fed7d7';
        resultDiv.style.color = '#c53030';
        resultDiv.innerHTML = `操作失败: ${error.message}`;
      } finally {
        // 启用按钮
        button.disabled = false;
        
        // 3秒后清除结果显示
        setTimeout(() => {
          resultDiv.style.display = 'none';
        }, 3000);
      }
    }

    // 加载服务器列表
    async function loadServerList() {
      const loadingDiv = document.getElementById('server-list-loading');
      const serverListDiv = document.getElementById('server-list');
      
      // 如果是本地文件模式，不进行API调用
      if (isLocalFile) {
        if (loadingDiv) loadingDiv.style.display = 'none';
        if (serverListDiv) {
          serverListDiv.innerHTML = '<div class="text-center text-gray-500 p-4">本地文件模式下不显示服务器列表</div>';
        }
        return;
      }
      
      try {
        const response = await fetch(`${API_BASE_URL}/server/list`, {
          headers: getHeaders()
        });
        
        const data = await response.json();
        
        if (data.code === 0 || data.code === 200) {
          const servers = data.data || [];
          
          // 生成服务器列表HTML
          let html = `
            <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
              <thead>
                <tr style="background-color: #e2e8f0;">
                  <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">服务器名称</th>
                  <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">IP地址</th>
                  <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">状态</th>
                  <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">运行时间</th>
                  <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">CPU使用率</th>
                  <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">内存使用率</th>
                  <th style="padding: 10px; text-align: left; border: 1px solid #ddd;">磁盘使用率</th>
                </tr>
              </thead>
              <tbody>
          `;
          
          if (servers && servers.length > 0) {
            servers.forEach(server => {
              const statusColor = server.status === 'running' ? '#38a169' : '#e53e3e';
              const statusText = server.status === 'running' ? '运行中' : '已停止';
              
              html += `
                <tr>
                  <td style="padding: 10px; border: 1px solid #ddd;">${server.name}</td>
                  <td style="padding: 10px; border: 1px solid #ddd;">${server.ip}</td>
                  <td style="padding: 10px; border: 1px solid #ddd;">
                    <span style="color: ${statusColor}; font-weight: 500;">${statusText}</span>
                  </td>
                  <td style="padding: 10px; border: 1px solid #ddd;">${server.uptime}</td>
                  <td style="padding: 10px; border: 1px solid #ddd;">
                    <div style="display: flex; align-items: center; gap: 5px;">
                      <div style="width: 60px; height: 8px; background-color: #e2e8f0; border-radius: 4px;">
                        <div style="width: ${server.cpuUsage}%; height: 100%; background-color: ${server.cpuUsage > 80 ? '#e53e3e' : server.cpuUsage > 60 ? '#d69e2e' : '#38a169'}; border-radius: 4px;"></div>
                      </div>
                      <span>${server.cpuUsage}%</span>
                    </div>
                  </td>
                  <td style="padding: 10px; border: 1px solid #ddd;">
                    <div style="display: flex; align-items: center; gap: 5px;">
                      <div style="width: 60px; height: 8px; background-color: #e2e8f0; border-radius: 4px;">
                        <div style="width: ${server.memory}%; height: 100%; background-color: ${server.memory > 80 ? '#e53e3e' : server.memory > 60 ? '#d69e2e' : '#38a169'}; border-radius: 4px;"></div>
                      </div>
                      <span>${server.memory}%</span>
                    </div>
                  </td>
                  <td style="padding: 10px; border: 1px solid #ddd;">
                    <div style="display: flex; align-items: center; gap: 5px;">
                      <div style="width: 60px; height: 8px; background-color: #e2e8f0; border-radius: 4px;">
                        <div style="width: ${server.disk}%; height: 100%; background-color: ${server.disk > 80 ? '#e53e3e' : server.disk > 60 ? '#d69e2e' : '#38a169'}; border-radius: 4px;"></div>
                      </div>
                      <span>${server.disk}%</span>
                    </div>
                  </td>
                </tr>
              `;
            });
          
            html += `</tbody></table>`;
            
            serverListDiv.innerHTML = html;
            loadingDiv.style.display = 'none';
            serverListDiv.style.display = 'block';
          } else {
            loadingDiv.innerHTML = `加载失败: ${data.msg || '未知错误'}`;
            console.error('加载服务器列表失败:', data.msg || '未知错误');
          }
        } else {
          loadingDiv.innerHTML = `加载失败: ${data.msg || '未知错误'}`;
          console.error('加载服务器列表失败:', data.msg || '未知错误');
        }
      } catch (error) {
        console.error('加载服务器列表失败:', error);
        if (loadingDiv) {
          loadingDiv.innerHTML = `加载失败: ${error.message}`;
        }
      }
    }

    // 绑定事件
    function bindEvents() {
      // 标签切换
      const tabs = document.querySelectorAll('.tab');
      if (tabs && tabs.length > 0) 
      {
        tabs.forEach(tab => {
          tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            
            // 移除所有活跃状态
            const allTabs = document.querySelectorAll('.tab');
            if (allTabs && allTabs.length > 0) {
              allTabs.forEach(t => t.classList.remove('active'));
            }
            const allTabContents = document.querySelectorAll('.tab-content');
            if (allTabContents && allTabContents.length > 0) {
              allTabContents.forEach(c => c.classList.remove('active'));
            }
          
            // 添加当前活跃状态
            tab.classList.add('active');
            document.getElementById(`${tabId}-content`).classList.add('active');
            
            // 根据标签加载对应数据
            if (tabId === 'login' && typeof loadLoginRecords === 'function') {
              loadLoginRecords();
            } else if (tabId === 'frontend-status' && typeof loadFrontendServerList === 'function') {
              loadFrontendServerList();
            } else if (tabId === 'backend-status' && typeof loadBackendServerList === 'function') {
              loadBackendServerList();
            }
          });
        });

        // 搜索日志
        const searchLogsBtn = document.getElementById('search-logs');
        if (searchLogsBtn) {
          searchLogsBtn.addEventListener('click', loadLogs);
        }
        
        // 清空日志
        const clearLogsBtn = document.getElementById('clear-logs');
        if (clearLogsBtn) {
          clearLogsBtn.addEventListener('click', clearAllLogs);
        }
        
        // 刷新按钮
        const refreshBtn = document.getElementById('refresh-btn');
        if (refreshBtn) {
          refreshBtn.addEventListener('click', refreshData);
        }
        
        // 搜索登录记录
        const searchLoginsBtn = document.getElementById('search-logins');
        if (searchLoginsBtn) {
          searchLoginsBtn.addEventListener('click', loadLoginRecords);
        }
        
        // 添加登录记录过滤功能
        function setupLoginFilters() {
          // 用户名过滤 - 添加输入延迟搜索
          const usernameFilter = document.getElementById('login-username');
          if (usernameFilter) {
            usernameFilter.addEventListener('input', function() {
              // 防抖处理
              if (window.loginFilterTimeout) {
                clearTimeout(window.loginFilterTimeout);
              }
              window.loginFilterTimeout = setTimeout(() => {
                loadLoginRecords();
              }, 500);
            });
          }
          
          // 登录状态过滤
          const statusFilter = document.getElementById('login-status');
          if (statusFilter) {
            statusFilter.addEventListener('change', loadLoginRecords);
          }
        }
  
        // 初始化登录记录过滤器
        setupLoginFilters();
      
        // 前端服务器控制按钮事件绑定
        document.getElementById('frontend-start-server-btn')?.addEventListener('click', () => {
          const serverName = document.getElementById('frontend-server-select')?.value;
          if (serverName && confirm('确定要启动所选前端服务器吗？')) {
            controlFrontendServer('start', serverName);
          }
        });
      
        document.getElementById('frontend-stop-server-btn')?.addEventListener('click', () => {
          const serverName = document.getElementById('frontend-server-select')?.value;
          if (serverName && confirm('确定要停止所选前端服务器吗？此操作可能会影响正在运行的服务！')) {
            controlFrontendServer('stop', serverName);
          }
        });
        
        document.getElementById('frontend-restart-server-btn')?.addEventListener('click', () => {
          const serverName = document.getElementById('frontend-server-select')?.value;
          if (serverName && confirm('确定要重启所选前端服务器吗？此操作将短暂中断服务！')) {
            controlFrontendServer('restart', serverName);
          }
        });
        
        // 后端服务器控制按钮事件绑定
        document.getElementById('backend-start-server-btn')?.addEventListener('click', () => {
          const serverName = document.getElementById('backend-server-select')?.value;
          if (serverName && confirm('确定要启动所选后端服务器吗？')) {
            controlBackendServer('start', serverName);
          }
        });
        
        document.getElementById('backend-stop-server-btn')?.addEventListener('click', () => {
          const serverName = document.getElementById('backend-server-select')?.value;
          if (serverName && confirm('确定要停止所选后端服务器吗？此操作可能会影响正在运行的服务！')) {
            controlBackendServer('stop', serverName);
          }
        });
        
        document.getElementById('backend-restart-server-btn')?.addEventListener('click', () => {
          const serverName = document.getElementById('backend-server-select')?.value;
          if (serverName && confirm('确定要重启所选后端服务器吗？此操作将短暂中断服务！')) {
            controlBackendServer('restart', serverName);
          }
        });
      }
    }
  // 加载登录记录
  async function loadLoginRecords() {
    const loginList = document.getElementById('login-list');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    // 如果是本地文件模式，不进行API调用
    if (isLocalFile) {
      if (loadingSpinner) loadingSpinner.style.display = 'none';
      if (loginList) {
        loginList.innerHTML = '<div class="text-center text-gray-500 p-4">本地文件模式下不显示登录记录</div>';
      }
      return;
    }
    
    // 显示加载状态
    loginList.innerHTML = '';
    loadingSpinner.style.display = 'block';
    
    try {
      // 获取查询参数
      const usernameFilter = document.getElementById('login-username')?.value || '';
      const statusFilter = document.getElementById('login-status')?.value || '';
      const limit = document.getElementById('login-limit')?.value || '100';
      
      // 构建URL参数
      let params = new URLSearchParams({
        limit: limit
      });
      
      if (usernameFilter) {
        params.append('username', usernameFilter);
      }
      
      // 根据状态过滤设置日志级别
      if (statusFilter === 'success') {
        params.append('level', 'info');
      } else if (statusFilter === 'failed') {
        params.append('level', 'warn');
      }
      
      // 调用API
      const response = await fetch(`/api/log/login?${params.toString()}`);
      
      // 检查响应是否成功
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.code === 0 || data.code === 200) {
        const logs = data.data?.logs || [];
        
        if (logs.length === 0) {
          loginList.innerHTML = '<div class="loading">暂无登录记录</div>';
          return;
        }
        
        // 清空容器
        loginList.innerHTML = '';
        
        // 创建表格
        const table = document.createElement('table');
        table.className = 'table table-striped table-hover login-table';
        table.innerHTML = `
          <thead>
            <tr>
              <th>时间</th>
              <th>用户名</th>
              <th>状态</th>
              <th>IP地址</th>
              <th>浏览器</th>
              <th>错误原因</th>
            </tr>
          </thead>
          <tbody></tbody>
        `;
        
        const tbody = table.querySelector('tbody');
        
        // 添加日志记录
        if (logs && logs.length > 0) {
          logs.forEach(log => {
            const row = document.createElement('tr');
          
          // 根据日志内容设置行样式
          if (log.message && log.message.includes('失败')) {
            row.className = 'bg-danger bg-opacity-5';
          } else if (log.message && log.message.includes('成功')) {
            row.className = 'bg-success bg-opacity-5';
          }
          
          // 格式化时间
          const formattedTime = new Date(log.timestamp).toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          });
          
          // 确定登录状态
          let statusHtml = '';
          if (log.message && log.message.includes('成功')) {
            statusHtml = '<span class="badge bg-success">成功</span>';
          } else if (log.message && log.message.includes('失败')) {
            statusHtml = '<span class="badge bg-danger">失败</span>';
          } else if (log.level === 'error') {
            statusHtml = '<span class="badge bg-warning">异常</span>';
          } else {
            statusHtml = '<span class="badge bg-info">尝试</span>';
          }
          
          // 构建错误原因
          let errorReason = log.message || '';
          if (log.errorType) {
            errorReason = {
              'USER_NOT_FOUND': '用户不存在',
              'INVALID_PASSWORD': '密码错误',
              'EMPTY_PARAMS': '参数为空'
            }[log.errorType] || log.errorMessage || errorReason;
          }
          
          row.innerHTML = `
            <td>${formattedTime}</td>
            <td>${log.username || '未知'}</td>
            <td>${statusHtml}</td>
            <td class="truncate" title="${log.ip || '未知'}">${log.ip || '未知'}</td>
            <td class="truncate" title="${log.userAgent || '未知'}">${log.userAgent || '未知'}</td>
            <td>${errorReason}</td>
          `;
          
          tbody.appendChild(row);
        });
      }
        
        loginList.appendChild(table);
      } else {
        loginList.innerHTML = `<div class="alert alert-danger">加载失败: ${data.msg || '未知错误'}</div>`;
      }
    } catch (error) {
      console.error('加载登录记录失败:', error);
      loginList.innerHTML = `<div class="alert alert-danger">加载失败，请检查网络连接<br>错误: ${error.message}</div>`;
    } finally {
      // 隐藏加载状态
      loadingSpinner.style.display = 'none';
    }
  }

  // 检查数据库连接状态
  async function checkDatabaseStatus() {
    try {
      // 检查前端服务器数据库状态
      const frontendDbStatus = document.getElementById('frontend-db-status');
      const backendDbStatus = document.getElementById('backend-db-status');
      
      // 如果是本地文件模式，不进行API调用
      if (isLocalFile) {
        if (frontendDbStatus) {
          frontendDbStatus.textContent = '本地文件模式';
          frontendDbStatus.style.color = '#718096';
        }
        if (backendDbStatus) {
          backendDbStatus.textContent = '本地文件模式';
          backendDbStatus.style.color = '#718096';
        }
        return;
      }
      
      // 默认显示为连接失败，直到API返回确认连接正常
      if (frontendDbStatus) {
        frontendDbStatus.textContent = '检查中...';
        frontendDbStatus.style.color = '#d69e2e';
      }
      
      if (backendDbStatus) {
        backendDbStatus.textContent = '检查中...';
        backendDbStatus.style.color = '#d69e2e';
      }
      
      // 尝试与后端API通信检查实际状态
      try {
        const response = await fetch('/api/db/status');
        if (response.ok) {
          const data = await response.json();
          if (data.code === 200) {
            if (frontendDbStatus) {
              frontendDbStatus.textContent = data.data?.frontend?.status || '连接正常';
              frontendDbStatus.style.color = data.data?.frontend?.status === '连接正常' ? '#38a169' : '#e53e3e';
            }
            if (backendDbStatus) {
              backendDbStatus.textContent = data.data?.backend?.status || '连接正常';
              backendDbStatus.style.color = data.data?.backend?.status === '连接正常' ? '#38a169' : '#e53e3e';
            }
          } else {
            // API返回错误，设置数据库状态为连接失败
            if (frontendDbStatus) {
              frontendDbStatus.textContent = '连接失败';
              frontendDbStatus.style.color = '#e53e3e';
            }
            if (backendDbStatus) {
              backendDbStatus.textContent = '连接失败';
              backendDbStatus.style.color = '#e53e3e';
            }
          }
        } else {
          // HTTP错误，设置数据库状态为连接失败
          if (frontendDbStatus) {
            frontendDbStatus.textContent = '连接失败';
            frontendDbStatus.style.color = '#e53e3e';
          }
          if (backendDbStatus) {
            backendDbStatus.textContent = '连接失败';
            backendDbStatus.style.color = '#e53e3e';
          }
        }
      } catch (apiError) {
        console.error('无法连接到数据库状态API:', apiError);
        // API调用失败，设置数据库状态为服务器未启动
        if (frontendDbStatus) {
          frontendDbStatus.textContent = '服务器未启动';
          frontendDbStatus.style.color = '#e53e3e';
        }
        if (backendDbStatus) {
          backendDbStatus.textContent = '服务器未启动';
          backendDbStatus.style.color = '#e53e3e';
        }
      }
    } catch (error) {
      console.error('检查数据库状态失败:', error);
      // 捕获所有异常，确保页面不会崩溃
      const frontendDbStatus = document.getElementById('frontend-db-status');
      const backendDbStatus = document.getElementById('backend-db-status');
      if (frontendDbStatus) {
        frontendDbStatus.textContent = '检查失败';
        frontendDbStatus.style.color = '#e53e3e';
      }
      if (backendDbStatus) {
        backendDbStatus.textContent = '检查失败';
        backendDbStatus.style.color = '#e53e3e';
      }
    }
  }

  // 前端服务器控制功能
  function controlFrontendServer(action, serverName) {
    const resultDiv = document.getElementById('frontend-server-operation-result');
    if (!resultDiv) return;
    
    resultDiv.textContent = '操作中...';
    resultDiv.style.display = 'block';
    resultDiv.style.backgroundColor = '#e2e8f0';
    resultDiv.style.color = '#4a5568';
    
    // 禁用按钮防止重复点击
      const buttons = document.querySelectorAll('#frontend-start-server-btn, #frontend-stop-server-btn, #frontend-restart-server-btn');
      if (buttons && buttons.length > 0) {
        buttons.forEach(btn => btn.disabled = true);
      }
    
    fetch(`/api/server/frontend/${action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ serverName })
    })
    .then(response => response.json())
    .then(data => {
      if (data.code === 200) {
        resultDiv.textContent = `${action === 'start' ? '启动' : action === 'stop' ? '停止' : '重启'}成功: ${data.msg}`;
        resultDiv.style.backgroundColor = '#c6f6d5';
        resultDiv.style.color = '#22543d';
        // 刷新前端服务器状态列表
        loadFrontendServerList();
        // 更新数据库状态
        checkDatabaseStatus();
      } else {
        resultDiv.textContent = `${action === 'start' ? '启动' : action === 'stop' ? '停止' : '重启'}失败: ${data.msg || '未知错误'}`;
        resultDiv.style.backgroundColor = '#fed7d7';
        resultDiv.style.color = '#c53030';
      }
    })
    .catch(error => {
      console.error('前端服务器操作失败:', error);
      resultDiv.textContent = `操作失败: ${error.message}`;
      resultDiv.style.backgroundColor = '#fed7d7';
      resultDiv.style.color = '#c53030';
    })
    .finally(() => {
      // 启用按钮
        setTimeout(() => {
          if (buttons && buttons.length > 0) {
            buttons.forEach(btn => btn.disabled = false);
          }
        }, 1000);
    });
  }

  // 后端服务器控制功能
  function controlBackendServer(action, serverName) {
    const resultDiv = document.getElementById('backend-server-operation-result');
    if (!resultDiv) return;
    
    resultDiv.textContent = '操作中...';
    resultDiv.style.display = 'block';
    resultDiv.style.backgroundColor = '#e2e8f0';
    resultDiv.style.color = '#4a5568';
    
    // 禁用按钮防止重复点击
    const buttons = document.querySelectorAll('#backend-start-server-btn, #backend-stop-server-btn, #backend-restart-server-btn');
    buttons.forEach(btn => btn.disabled = true);
    
    fetch(`/api/server/backend/${action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ serverName })
    })
    .then(response => response.json())
    .then(data => {
      if (data.code === 200) {
        resultDiv.textContent = `${action === 'start' ? '启动' : action === 'stop' ? '停止' : '重启'}成功: ${data.msg}`;
        resultDiv.style.backgroundColor = '#c6f6d5';
        resultDiv.style.color = '#22543d';
        // 刷新后端服务器状态列表
        loadBackendServerList();
        // 更新数据库状态
        checkDatabaseStatus();
      } else {
        resultDiv.textContent = `${action === 'start' ? '启动' : action === 'stop' ? '停止' : '重启'}失败: ${data.msg || '未知错误'}`;
        resultDiv.style.backgroundColor = '#fed7d7';
        resultDiv.style.color = '#c53030';
      }
    })
    .catch(error => {
      console.error('后端服务器操作失败:', error);
      resultDiv.textContent = `操作失败: ${error.message}`;
      resultDiv.style.backgroundColor = '#fed7d7';
      resultDiv.style.color = '#c53030';
    })
    .finally(() => {
      // 启用按钮
      setTimeout(() => {
        if (buttons && buttons.length > 0) {
          buttons.forEach(btn => btn.disabled = false);
        }
      }, 1000);
    });
  }

  // 加载前端服务器列表
  function loadFrontendServerList() {
    const serverListElement = document.getElementById('frontend-server-list');
    const loadingElement = document.getElementById('frontend-server-loading');
    
    if (!serverListElement || !loadingElement) return;
    
    serverListElement.style.display = 'none';
    loadingElement.style.display = 'block';
    
    // 如果是本地文件模式，不进行API调用
    if (isLocalFile) {
      serverListElement.innerHTML = '<div class="text-center text-gray-500 p-4">本地文件模式下不显示服务器列表</div>';
      serverListElement.style.display = 'block';
      loadingElement.style.display = 'none';
      return;
    }
    
    fetch('/api/server/frontend/list')
      .then(response => response.json())
      .then(data => {
        if (data.code === 200 && data.data && Array.isArray(data.data)) {
          let html = `
            <table class="table table-striped table-sm" style="width: 100%; margin-top: 10px;">
              <thead>
                <tr>
                  <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">服务器名称</th>
                  <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">IP地址</th>
                  <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">运行状态</th>
                  <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">CPU使用率</th>
                  <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">内存使用率</th>
                  <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">磁盘使用率</th>
                </tr>
              </thead>
              <tbody>
          `;
          
          if (data.data.length === 0) {
            html += `
              <tr>
                <td colspan="6" style="padding: 20px; text-align: center; color: #666;">暂无前端服务器数据</td>
              </tr>
            `;
          } else {
              data.data.forEach(server => {
              const statusClass = server.status === 'running' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
              const statusText = server.status === 'running' ? '运行中' : '已停止';
              
              // 进度条颜色设置
              let cpuBarColor = 'bg-danger';
              if (server.cpuUsage < 50) cpuBarColor = 'bg-success';
              else if (server.cpuUsage < 80) cpuBarColor = 'bg-warning';
              
              let memBarColor = 'bg-danger';
              if (server.memoryUsage < 50) memBarColor = 'bg-success';
              else if (server.memoryUsage < 80) memBarColor = 'bg-warning';
              
              let diskBarColor = 'bg-danger';
              if (server.diskUsage < 50) diskBarColor = 'bg-success';
              else if (server.diskUsage < 80) diskBarColor = 'bg-warning';
              
              html += `
                <tr>
                  <td style="padding: 8px;">${server.name}</td>
                  <td style="padding: 8px;">${server.ip}</td>
                  <td style="padding: 8px;">
                    <span class="badge ${statusClass}" style="padding: 4px 8px; border-radius: 12px;">${statusText}</span>
                  </td>
                  <td style="padding: 8px;">
                    <div style="width: 100px; height: 10px; background-color: #e2e8f0; border-radius: 5px; overflow: hidden; display: inline-block; vertical-align: middle; margin-right: 8px;">
                      <div class="${cpuBarColor}" style="height: 100%; width: ${server.cpuUsage}%;"></div>
                    </div>
                    ${server.cpuUsage}%
                  </td>
                  <td style="padding: 8px;">
                    <div style="width: 100px; height: 10px; background-color: #e2e8f0; border-radius: 5px; overflow: hidden; display: inline-block; vertical-align: middle; margin-right: 8px;">
                      <div class="${memBarColor}" style="height: 100%; width: ${server.memoryUsage}%;"></div>
                    </div>
                    ${server.memoryUsage}%
                  </td>
                  <td style="padding: 8px;">
                    <div style="width: 100px; height: 10px; background-color: #e2e8f0; border-radius: 5px; overflow: hidden; display: inline-block; vertical-align: middle; margin-right: 8px;">
                      <div class="${diskBarColor}" style="height: 100%; width: ${server.diskUsage}%;"></div>
                    </div>
                    ${server.diskUsage}%
                  </td>
                </tr>
              `;
            });
          }
          
          html += '</tbody></table>';
          serverListElement.innerHTML = html;
          serverListElement.style.display = 'block';
        } else {
          serverListElement.innerHTML = `<div class="alert alert-danger">加载失败: ${data.msg || '未知错误'}</div>`;
          serverListElement.style.display = 'block';
        }
      })
      .catch(error => {
        console.error('加载前端服务器列表失败:', error);
        serverListElement.innerHTML = `<div class="alert alert-danger">加载失败，请检查网络连接<br>错误: ${error.message}</div>`;
        serverListElement.style.display = 'block';
      })
      .finally(() => {
        loadingElement.style.display = 'none';
      });
  }

  // 加载后端服务器列表
  function loadBackendServerList() {
      const serverListElement = document.getElementById('backend-server-list');
      const loadingElement = document.getElementById('backend-server-loading');
      
      if (!serverListElement || !loadingElement) return;
      
      serverListElement.style.display = 'none';
      loadingElement.style.display = 'block';
      
      // 如果是本地文件模式，不进行API调用
      if (isLocalFile) {
          serverListElement.innerHTML = '<div class="text-center text-gray-500 p-4">本地文件模式下不显示服务器列表</div>';
          serverListElement.style.display = 'block';
          loadingElement.style.display = 'none';
          return;
      }
      
      fetch('/api/server/backend/list')
        .then(response => response.json())
        .then(data => {
          if (data.code === 200 && data.data && Array.isArray(data.data)) {
            let html = `
              <table class="table table-striped table-sm" style="width: 100%; margin-top: 10px;">
                <thead>
                  <tr>
                    <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">服务器名称</th>
                    <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">IP地址</th>
                    <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">运行状态</th>
                    <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">CPU使用率</th>
                    <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">内存使用率</th>
                    <th style="padding: 8px; background-color: #f1f5f9; text-align: left;">磁盘使用率</th>
                  </tr>
                </thead>
                <tbody>
            `;
            
            if (data.data.length === 0) {
              html += `
                <tr>
                  <td colspan="6" style="padding: 20px; text-align: center; color: #666;">暂无后端服务器数据</td>
                </tr>
              `;
            } else if (data.data && data.data.length > 0) {
              data.data.forEach(server => {
                const statusClass = server.status === 'running' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
                const statusText = server.status === 'running' ? '运行中' : '已停止';
                
                // 进度条颜色设置
                let cpuBarColor = 'bg-danger';
                if (server.cpuUsage < 50) cpuBarColor = 'bg-success';
                else if (server.cpuUsage < 80) cpuBarColor = 'bg-warning';
                
                let memBarColor = 'bg-danger';
                if (server.memoryUsage < 50) memBarColor = 'bg-success';
                else if (server.memoryUsage < 80) memBarColor = 'bg-warning';
                
                let diskBarColor = 'bg-danger';
                if (server.diskUsage < 50) diskBarColor = 'bg-success';
                else if (server.diskUsage < 80) diskBarColor = 'bg-warning';
                
                html += `
                  <tr>
                    <td style="padding: 8px;">${server.name}</td>
                    <td style="padding: 8px;">${server.ip}</td>
                    <td style="padding: 8px;">
                      <span class="badge ${statusClass}" style="padding: 4px 8px; border-radius: 12px;">${statusText}</span>
                    </td>
                    <td style="padding: 8px;">
                      <div style="width: 100px; height: 10px; background-color: #e2e8f0; border-radius: 5px; overflow: hidden; display: inline-block; vertical-align: middle; margin-right: 8px;">
                        <div class="${cpuBarColor}" style="height: 100%; width: ${server.cpuUsage}%;"></div>
                      </div>
                      ${server.cpuUsage}%
                    </td>
                    <td style="padding: 8px;">
                      <div style="width: 100px; height: 10px; background-color: #e2e8f0; border-radius: 5px; overflow: hidden; display: inline-block; vertical-align: middle; margin-right: 8px;">
                        <div class="${memBarColor}" style="height: 100%; width: ${server.memoryUsage}%;"></div>
                      </div>
                      ${server.memoryUsage}%
                    </td>
                    <td style="padding: 8px;">
                      <div style="width: 100px; height: 10px; background-color: #e2e8f0; border-radius: 5px; overflow: hidden; display: inline-block; vertical-align: middle; margin-right: 8px;">
                        <div class="${diskBarColor}" style="height: 100%; width: ${server.diskUsage}%;"></div>
                      </div>
                      ${server.diskUsage}%
                    </td>
                  </tr>
                `;
              });
            }
            
            html += '</tbody></table>';
            serverListElement.innerHTML = html;
            serverListElement.style.display = 'block';
          } else {
            serverListElement.innerHTML = `<div class="alert alert-danger">加载失败: ${data.msg || '未知错误'}</div>`;
            serverListElement.style.display = 'block';
          }
        })
      .catch(error => {
        console.error('加载后端服务器列表失败:', error);
        serverListElement.innerHTML = `<div class="alert alert-danger">加载失败，请检查网络连接<br>错误: ${error.message}</div>`;
        serverListElement.style.display = 'block';
      })
      .finally(() => {
        loadingElement.style.display = 'none';
      });
  }

  // 检查是否所有导入数据表都被选中

            errorSpan.style.display = 'block';
          } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
            errorSpan.textContent = '表名只能包含字母、数字和下划线';
            errorSpan.style.display = 'block';
          } else {
            errorSpan.style.display = 'none';
          }
        }
      });
      
      // 初始化时隐藏错误提示
      const errorSpan = input.nextElementSibling;
      if (errorSpan && errorSpan.className.includes('mapping-error')) {
        errorSpan.style.display = 'none';
      }
    });
  }
    
  // 文件选择时自动解析数据表信息
  const importFile = document.getElementById('import-file');
  if (importFile) {
    importFile.addEventListener('change', function() {
      const file = this.files[0];
      if (file) {
        // 模拟解析文件中的数据表信息
        setTimeout(() => {
          showMigrationResult(`文件 ${file.name} 已选择，正在解析表结构...`);
          
          // 这里可以根据不同文件类型显示不同的处理逻辑
          const fileType = file.name.split('.').pop().toLowerCase();
          
          // 重置所有表选择
          if (tableSelects && tableSelects.length > 0) {
            tableSelects.forEach(checkbox => {
              checkbox.checked = false;
              updateMappingInputVisibility(checkbox);
            });
            checkAllSelected();
            
            // 随机模拟一些表被检测到
            const randomTables = Array.from(tableSelects)
              .sort(() => 0.5 - Math.random())
              .slice(0, Math.floor(Math.random() * tableSelects.length) + 1);
            
            if (randomTables && randomTables.length > 0) {
              randomTables.forEach(checkbox => {
                checkbox.checked = true;
                updateMappingInputVisibility(checkbox);
              });
            }
            checkAllSelected();
          }
          
          showMigrationResult(`从文件中检测到 ${randomTables.length} 个数据表`, 'success');
        }, 1000);
      }
    });
  }
    
  // SQL Server连接测试
  const testConnectionBtn = document.getElementById('test-connection');
  if (testConnectionBtn) {
    testConnectionBtn.addEventListener('click', function() {
      const host = document.getElementById('sqlserver-host').value.trim();
      const user = document.getElementById('sqlserver-user').value.trim();
      const database = document.getElementById('sqlserver-database').value.trim();
      
      if (!host || !user || !database) {
        showMigrationResult('请填写完整的连接信息', 'error');
        return;
      }
      
      showMigrationResult('正在测试连接...');
      
      // 模拟连接测试
      setTimeout(() => {
        // 随机模拟连接成功或失败
        const connected = Math.random() > 0.2; // 80%成功率
        
        if (connected) {
          showMigrationResult(`成功连接到 SQL Server: ${host}`, 'success');
          
          // 模拟获取数据库中的表
          setTimeout(() => {
            // 随机选择一些表
            if (tableSelects && tableSelects.length > 0) {
              const randomTables = Array.from(tableSelects)
                .sort(() => 0.5 - Math.random())
                .slice(0, Math.floor(Math.random() * tableSelects.length) + 1);
              
              // 选中这些表
              if (randomTables && randomTables.length > 0) {
                randomTables.forEach(checkbox => {
                  checkbox.checked = true;
                  updateMappingInputVisibility(checkbox);
                });
              }
              checkAllSelected();
            }
            
            showMigrationResult(`成功获取 ${randomTables.length} 个数据表`, 'success');
          }, 1500);
        } else {
          showMigrationResult('连接失败，请检查连接信息', 'error');
        }
      }, 2000);
    });
  }
    
  // 初始化：设置默认映射名称并隐藏所有映射输入框
  document.addEventListener('DOMContentLoaded', function() 
  {
    if (tableSelects && tableSelects.length > 0) 
    {
      tableSelects.forEach(checkbox => 
      {
        const tableName = checkbox.value;
        const mappingInput = document.querySelector(`.mapping-input[data-table="${tableName}"]`);
        const mappingContainer = document.getElementById(`mapping-${tableName}`);
        
        // 设置默认映射名称（原表名）
        if (mappingInput) {
          mappingInput.value = tableName;
        }
      
        // 默认隐藏映射输入框
        if (mappingContainer) {
          mappingContainer.style.display = 'none';
        }
      });
    }
  });
    

      
      try {
        // 获取导入配置
        const importMethod = document.getElementById('import-method').value;
        
        // 获取选中的数据表
        const selectedTables = Array.from(document.querySelectorAll('.table-select:checked'))
        .map(checkbox => checkbox.value);
      
        // 获取数据表映射
        const tableMappings = {};
        const mappingInputs = document.querySelectorAll('.mapping-input');
        if (mappingInputs && mappingInputs.length > 0) {
          mappingInputs.forEach(input => {
            const table = input.getAttribute('data-table');
            tableMappings[table] = input.value.trim();
          });
        }
        // 构建请求参数
        const params = {
          method: importMethod,
          action: importAction,
          tables: selectedTables,
          mappings: tableMappings
        };
        
        // 模拟导入过程中的详细操作日志
        const logElement = document.getElementById('migration-result-content');
        let logMessages = [];
        
        // 根据导入方式添加相应参数
        if (importMethod === 'file') {
          const file = document.getElementById('import-file').files[0];
          const formData = new FormData();
          formData.append('file', file);
          formData.append('config', JSON.stringify(params));
          
          logMessages.push(`正在处理文件: ${file.name}`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 500));
          updateProgress(10);
          
          logMessages.push(`开始解析数据...`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 1000));
          updateProgress(30);
          
          // 模拟不同导入操作的逻辑
          if (importAction === 'overwrite') {
            logMessages.push(`执行操作: 全部覆盖现有数据`);
            logElement.textContent = logMessages.join('\n');
            await new Promise(resolve => setTimeout(resolve, 1000));
            updateProgress(60);
            
            logMessages.push(`正在清空目标表...`);
            logElement.textContent = logMessages.join('\n');
            await new Promise(resolve => setTimeout(resolve, 500));
            updateProgress(75);
          } else if (importAction === 'merge') {
            logMessages.push(`执行操作: 合并数据`);
            logElement.textContent = logMessages.join('\n');
            await new Promise(resolve => setTimeout(resolve, 1000));
            updateProgress(60);
            
            logMessages.push(`正在检查重复数据...`);
            logElement.textContent = logMessages.join('\n');
            await new Promise(resolve => setTimeout(resolve, 500));
            updateProgress(75);
          }
          
          logMessages.push(`正在导入数据...`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 1000));
          updateProgress(90);
          
          logMessages.push(`导入完成!`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 500));
          updateProgress(100);
          
          showMigrationResult('数据导入成功！', 'success');
        } 
        else if (importMethod === 'direct') {
          // 添加SQL Server连接信息
          params.sqlserver = {
            host: document.getElementById('sqlserver-host').value.trim(),
            port: document.getElementById('sqlserver-port').value.trim() || '1433',
            user: document.getElementById('sqlserver-user').value.trim(),
            password: document.getElementById('sqlserver-password').value.trim(),
            database: document.getElementById('sqlserver-database').value.trim()
          };
          
          logMessages.push(`正在连接SQL Server...`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 800));
          updateProgress(20);
          
          logMessages.push(`连接成功，正在查询源数据...`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 1000));
          updateProgress(40);
          
          // 模拟不同导入操作的逻辑
          if (importAction === 'overwrite') {
            logMessages.push(`执行操作: 全部覆盖现有数据`);
            logElement.textContent = logMessages.join('\n');
            await new Promise(resolve => setTimeout(resolve, 1000));
            updateProgress(60);
            
            logMessages.push(`正在清空目标表...`);
            logElement.textContent = logMessages.join('\n');
            await new Promise(resolve => setTimeout(resolve, 500));
            updateProgress(70);
          } else if (importAction === 'merge') {
            logMessages.push(`执行操作: 合并数据`);
            logElement.textContent = logMessages.join('\n');
            await new Promise(resolve => setTimeout(resolve, 1000));
            updateProgress(60);
            
            logMessages.push(`正在检查重复数据...`);
            logElement.textContent = logMessages.join('\n');
            await new Promise(resolve => setTimeout(resolve, 500));
            updateProgress(70);
          }
          
          logMessages.push(`正在传输数据...`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 1000));
          updateProgress(90);
          
          logMessages.push(`导入完成!`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 500));
          updateProgress(100);
          
          showMigrationResult('数据从SQL Server直接导入成功！', 'success');
        
          // 显示导入统计信息
          const stats = {
            tables: selectedTables.length,
            records: Math.floor(Math.random() * 1000) + 100,
            duration: Math.floor(Math.random() * 10) + 2
          };
          
          setTimeout(() => {
            showMigrationResult(`导入成功！共导入 ${stats.tables} 个表，${stats.records} 条记录，耗时约 ${stats.duration} 秒。`, 'success');
          }, 1000);
        }
      } catch (error) {
        console.error('导入失败:', error);
        showMigrationResult(`导入失败: ${error.message}`, 'error');
      }
    });
  }
  // 取消导入按钮点击事件
  const cancelImportBtn = document.getElementById('cancel-import');
  if (cancelImportBtn) {
    cancelImportBtn.addEventListener('click', function() {
      // 重置表单和结果
      document.getElementById('import-file').value = '';
      showMigrationResult('导入已取消');
      
      const progressContainer = document.getElementById('migration-progress');
      if (progressContainer) {
        progressContainer.style.display = 'none';
      }
    });
  }

  // 获取文件MIME类型
  function getMimeType(format) {
    const mimeTypes = {
      json: 'application/json',
      sql: 'text/sql',
      csv: 'text/csv'
    };
    return mimeTypes[format] || 'application/octet-stream';
  }

  // 存储导出的文件列表
  let exportedFiles = [];

  // 初始化下载按钮（在开始导出按钮旁边）
  const startExportBtn = document.getElementById('start-export');
  if (startExportBtn) {
    // 创建下载按钮并放在开始导出按钮旁边
    let downloadBtn = document.getElementById('download-export-file');
    if (!downloadBtn) {
      downloadBtn = document.createElement('button');
      downloadBtn.id = 'download-export-file';
      downloadBtn.className = 'btn btn-secondary mt-3 mx-2';
      downloadBtn.textContent = '下载文件';
      downloadBtn.disabled = true; // 初始禁用
      downloadBtn.style.opacity = '0.6'; // 视觉上灰色
      downloadBtn.style.cursor = 'not-allowed';
      startExportBtn.parentNode.insertBefore(downloadBtn, startExportBtn.nextSibling);
      
      // 添加点击事件，实现文件选择下载功能
      downloadBtn.addEventListener('click', function() {
        if (exportedFiles.length > 0) {
          if (exportedFiles.length === 1) {
            // 只有一个文件时直接下载
            const file = exportedFiles[0];
            const url = URL.createObjectURL(file.blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showMigrationResult(`文件 ${file.name} 已成功下载！`, 'success');
          } else {
            // 多个文件时显示选择对话框
            showFileSelectionDialog();
          }
        }
      });
          
    // 创建文件选择对话框
    function showFileSelectionDialog() {
      // 检查是否已存在对话框，如果存在则移除
      let dialog = document.getElementById('file-selection-dialog');
      if (dialog) {
          dialog.remove();
      }
        
      // 创建模态对话框背景
      const dialogOverlay = document.createElement('div');
      dialogOverlay.className = 'modal-overlay';
      dialogOverlay.style.position = 'fixed';
      dialogOverlay.style.top = '0';
      dialogOverlay.style.left = '0';
      dialogOverlay.style.width = '100%';
      dialogOverlay.style.height = '100%';
      dialogOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
      dialogOverlay.style.display = 'flex';
      dialogOverlay.style.justifyContent = 'center';
      dialogOverlay.style.alignItems = 'center';
      dialogOverlay.style.zIndex = '1000';
      
      // 创建对话框
      dialog = document.createElement('div');
      dialog.id = 'file-selection-dialog';
      dialog.className = 'modal-dialog';
      dialog.style.backgroundColor = 'white';
      dialog.style.borderRadius = '8px';
      dialog.style.padding = '20px';
      dialog.style.maxWidth = '500px';
      dialog.style.width = '100%';
      dialog.style.maxHeight = '80vh';
      dialog.style.overflowY = 'auto';
      
      // 创建标题
      const dialogTitle = document.createElement('h4');
      dialogTitle.textContent = '选择要下载的文件';
      dialogTitle.style.marginTop = '0';
      dialog.appendChild(dialogTitle);
      
      // 创建文件列表
      const fileList = document.createElement('div');
      fileList.style.marginTop = '15px';
      
      // 按时间倒序排序文件列表（最新的在前面）
      const sortedFiles = [...exportedFiles].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      if (Array.isArray(sortedFiles) && sortedFiles.length > 0) {
        sortedFiles.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.style.display = 'flex';
        fileItem.style.alignItems = 'center';
        fileItem.style.justifyContent = 'space-between';
        fileItem.style.padding = '10px';
        fileItem.style.borderBottom = '1px solid #eee';
        
        // 文件信息
        const fileInfo = document.createElement('div');
        fileInfo.style.flexGrow = '1';
        
        const fileName = document.createElement('div');
        fileName.textContent = file.name;
        fileName.style.fontWeight = 'bold';
        
        const fileMeta = document.createElement('div');
        fileMeta.textContent = `格式: ${file.format} | 时间: ${file.timestamp}`;
        fileMeta.style.fontSize = '12px';
        fileMeta.style.color = '#666';
        
        fileInfo.appendChild(fileName);
        fileInfo.appendChild(fileMeta);
        
        // 操作按钮
        const actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.gap = '5px';
            
        // 下载按钮
        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'btn btn-sm btn-success';
        downloadBtn.textContent = '下载';
        downloadBtn.addEventListener('click', function() {
            const url = URL.createObjectURL(file.blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showMigrationResult(`文件 ${file.name} 已成功下载！`, 'success');
            dialogOverlay.remove();
        });
            
        // 删除按钮
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-sm btn-danger';
        deleteBtn.textContent = '删除';
        deleteBtn.addEventListener('click', function() {
          if (confirm(`确定要删除文件 ${file.name} 吗？`)) {
            // 从列表中移除文件
            exportedFiles = exportedFiles.filter(f => f.id !== file.id);
            // 更新下载按钮状态
            updateDownloadButtonState();
            // 移除当前文件项
            fileItem.remove();
            // 如果没有文件了，关闭对话框
            if (exportedFiles.length === 0) {
                dialogOverlay.remove();
            }
          }
        });
        
        actions.appendChild(downloadBtn);
        actions.appendChild(deleteBtn);
        
        fileItem.appendChild(fileInfo);
        fileItem.appendChild(actions);
        fileList.appendChild(fileItem);
    });
        
        // 创建关闭按钮
        const closeBtn = document.createElement('button');
        closeBtn.className = 'btn btn-secondary';
        closeBtn.textContent = '关闭';
        closeBtn.style.marginTop = '15px';
        closeBtn.addEventListener('click', function() {
            dialogOverlay.remove();
        });
        
        dialog.appendChild(fileList);
        dialog.appendChild(closeBtn);
        dialogOverlay.appendChild(dialog);
        document.body.appendChild(dialogOverlay);
    }
    
    // 更新下载按钮状态的函数
    function updateDownloadButtonState() {
        const downloadBtn = document.getElementById('download-export-file');
        if (downloadBtn) {
            if (exportedFiles.length > 0) {
                downloadBtn.disabled = false;
                downloadBtn.style.opacity = '1';
                downloadBtn.style.cursor = 'pointer';
                downloadBtn.className = 'btn btn-success mt-3 mx-2';
                
                if (exportedFiles.length > 1) {
                    downloadBtn.textContent = `下载文件 (${exportedFiles.length}个文件)`;
                } else {
                    downloadBtn.textContent = `下载文件 - ${exportedFiles[0].name}`;
                }
            } else {
                // 没有文件时禁用按钮
                downloadBtn.disabled = true;
                downloadBtn.style.opacity = '0.6';
                downloadBtn.style.cursor = 'not-allowed';
                downloadBtn.className = 'btn btn-secondary mt-3 mx-2';
                downloadBtn.textContent = '下载文件';
            }
        }
      }
    }
    
    startExportBtn.addEventListener('click', async function() {
      // 检查是否至少选择了一个数据表
      const selectedTables = document.querySelectorAll('.export-table-select:checked');
      if (selectedTables.length === 0) {
        showMigrationResult('请至少选择一个要导出的数据表', 'error');
        return;
      }
      
      showMigrationResult('开始导出数据...');
      updateProgress(0);
      
      try {
        // 获取导出配置
        const exportFormat = document.getElementById('export-format').value;
        const tables = Array.from(selectedTables).map(checkbox => checkbox.value);
        
        // 模拟导出过程中的详细操作日志
        const logElement = document.getElementById('migration-result-content');
        let logMessages = [];
        
        // 导出准备阶段
        logMessages.push(`准备导出数据...`);
        logElement.textContent = logMessages.join('\n');
        await new Promise(resolve => setTimeout(resolve, 500));
        updateProgress(10);
        
        // 显示将要导出的表
        logMessages.push(`即将导出的表: ${tables.join(', ')}`);
        logElement.textContent = logMessages.join('\n');
        await new Promise(resolve => setTimeout(resolve, 800));
        updateProgress(20);
        
        // 模拟查询数据阶段
        logMessages.push(`正在查询数据...`);
        logElement.textContent = logMessages.join('\n');
        await new Promise(resolve => setTimeout(resolve, 1000));
        updateProgress(40);
        
        // 根据不同的导出格式执行相应的处理
        if (exportFormat === 'json') {
          logMessages.push(`正在格式化JSON数据...`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 800));
          updateProgress(60);
        } else if (exportFormat === 'sql') {
          logMessages.push(`正在生成SQL语句...`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 1000));
          updateProgress(60);
        } else if (exportFormat === 'csv') {
          logMessages.push(`正在生成CSV文件...`);
          logElement.textContent = logMessages.join('\n');
          await new Promise(resolve => setTimeout(resolve, 700));
          updateProgress(60);
        }
        
        logMessages.push(`正在调用API导出数据...`);
        logElement.textContent = logMessages.join('\n');
        
        // 构建导出请求数据
        const exportData = {
          tables: tables,
          format: exportFormat
        };
        
        // 实际调用后端API
        const response = await fetch(`${API_BASE_URL}/database/export`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(exportData)
        });
        
        if (!response.ok) {
          throw new Error(`导出失败: ${response.statusText}`);
        }
        
        updateProgress(80);
        logMessages.push(`正在生成导出文件...`);
        logElement.textContent = logMessages.join('\n');
        
        // 获取文件Blob
        const blob = await response.blob();
        updateProgress(90);
        
        logMessages.push(`文件准备完成！`);
        logElement.textContent = logMessages.join('\n');
        updateProgress(100);
        
        // 显示导出成功消息
        showMigrationResult(`数据已成功导出为${exportFormat.toUpperCase()}格式！`, 'success');
        
        // 保存导出的文件到数组
        setTimeout(() => {
          const fileName = `database_export_${new Date().toISOString().slice(0, 10)}_${Date.now()}.${exportFormat}`;
          
          // 添加到导出文件列表
          exportedFiles.push({
            id: Date.now(),
            name: fileName,
            blob: blob,
            format: exportFormat,
            timestamp: new Date().toLocaleString()
          });
          
          // 更新下载按钮状态
          const downloadBtn = document.getElementById('download-export-file');
          if (downloadBtn) {
            downloadBtn.disabled = false;
            downloadBtn.style.opacity = '1';
            downloadBtn.style.cursor = 'pointer';
            downloadBtn.className = 'btn btn-success mt-3 mx-2';
            
            // 更新按钮文本显示文件数量
            if (exportedFiles.length > 1) {
              downloadBtn.textContent = `下载文件 (${exportedFiles.length}个文件)`;
            } else {
              downloadBtn.textContent = `下载文件 - ${fileName}`;
            }
          }
        }, 1000);
      } catch (error) {
        console.error('导出失败:', error);
        showMigrationResult(`导出失败: ${error.message}`, 'error');
        updateProgress(0);
      } finally {
        // 重置进度条
        setTimeout(() => {
          updateProgress(0);
        }, 5000);
      }
      });
    }
  }

  // 数据库迁移页面交互逻辑
  // 标签切换功能
  const tabs = document.querySelectorAll('.tab');
  const tabContents = document.querySelectorAll('.tab-content');

  if (tabs && tabs.length > 0) {
    tabs.forEach(tab => {
      tab.addEventListener('click', function() {
        const tabId = this.getAttribute('data-tab');
        
        // 移除所有标签的active类
        tabs.forEach(t => t.classList.remove('active'));
        // 添加当前标签的active类
        this.classList.add('active');
        
        // 隐藏所有内容
        if (tabContents && tabContents.length > 0) {
          tabContents.forEach(content => {
            content.style.display = 'none';
            content.classList.remove('active');
          });
        }
        
        // 显示当前内容
        const currentContent = document.getElementById(`${tabId}-content`);
        if (currentContent) {
          currentContent.style.display = 'block';
          currentContent.classList.add('active');
        }
      });
    });
  }
}
