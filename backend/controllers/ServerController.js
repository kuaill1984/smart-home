// 引入子进程模块，用于执行系统命令
import { exec, execSync, spawn } from 'child_process';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件的目录路径（ES模块中替代__dirname）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ServerController {
  /**
   * 查找指定端口的进程ID
   * @param {number} port - 端口号
   * @returns {Promise<string>} 进程ID或空字符串
   */
  static async findProcessByPort(port) {
    return new Promise((resolve, reject) => {
      if (os.platform() === 'win32') {
        // Windows环境下使用netstat命令查找端口
        exec(`netstat -ano | findstr :${port}`, (error, stdout) => {
          if (error) {
            resolve('');
            return;
          }
          
          const lines = stdout.trim().split('\n');
          if (lines.length > 0) {
            // 提取最后一列的PID
            const lastLine = lines[0];
            const pid = lastLine.trim().split(/\s+/).pop();
            resolve(pid);
          } else {
            resolve('');
          }
        });
      } else {
        // 非Windows环境（如果需要）
        exec(`lsof -i:${port} -t`, (error, stdout) => {
          if (error) {
            resolve('');
            return;
          }
          resolve(stdout.trim());
        });
      }
    });
  }

  /**
   * 检查前端开发服务器是否运行
   * @returns {Promise<boolean>} 是否运行
   */
  static async isFrontendServerRunning() {
    // 前端Vite开发服务器实际运行在3006端口
    const pid = await this.findProcessByPort(3006);
    return pid !== '';
  }
  /**
   * 启动服务器
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static startServer(req, res) {
    // 直接调用前端服务器启动方法
    return this.startFrontendServer(req, res);
  }

  /**
   * 停止服务器
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static stopServer(req, res) {
    // 直接调用前端服务器停止方法
    return this.stopFrontendServer(req, res);
  }

  /**
   * 重启服务器
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static restartServer(req, res) {
    // 直接调用前端服务器重启方法
    return this.restartFrontendServer(req, res);
  }

  /**
   * 获取服务器列表状态
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static getServerList(req, res) {
    try {
      // 模拟返回服务器列表数据
      const serverList = [
        {
          name: '前端开发服务器',
          ip: '192.168.1.100',
          status: 'running',
          uptime: `${Math.floor(Math.random() * 24)}h ${Math.floor(Math.random() * 60)}m`,
          cpuUsage: Math.floor(Math.random() * 100),
          memoryUsage: Math.floor(Math.random() * 100),
          swap: Math.floor(Math.random() * 100),
          diskUsage: Math.floor(Math.random() * 100)
        },
        {
          name: '前端测试服务器',
          ip: '192.168.1.101',
          status: 'running',
          uptime: `${Math.floor(Math.random() * 24)}h ${Math.floor(Math.random() * 60)}m`,
          cpuUsage: Math.floor(Math.random() * 100),
          memoryUsage: Math.floor(Math.random() * 100),
          swap: Math.floor(Math.random() * 100),
          diskUsage: Math.floor(Math.random() * 100)
        },
        {
          name: '后端开发服务器',
          ip: '192.168.1.102',
          status: 'running',
          uptime: `${Math.floor(Math.random() * 24)}h ${Math.floor(Math.random() * 60)}m`,
          cpuUsage: Math.floor(Math.random() * 100),
          memoryUsage: Math.floor(Math.random() * 100),
          swap: Math.floor(Math.random() * 100),
          diskUsage: Math.floor(Math.random() * 100)
        },
        {
          name: '后端测试服务器',
          ip: '192.168.1.103',
          status: 'running',
          uptime: `${Math.floor(Math.random() * 24)}h ${Math.floor(Math.random() * 60)}m`,
          cpuUsage: Math.floor(Math.random() * 100),
          memoryUsage: Math.floor(Math.random() * 100),
          swap: Math.floor(Math.random() * 100),
          diskUsage: Math.floor(Math.random() * 100)
        }
      ];

      res.json({
        code: 200,
        msg: '获取服务器列表成功',
        data: serverList
      });
    } catch (error) {
      console.error('[服务器管理] 获取服务器列表失败:', error);
      res.json({
        code: 500,
        msg: '获取服务器列表失败',
        data: {
          error: error.message
        }
      });
    }
  }
  
  /**
   * 获取前端服务器列表
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static async getFrontendServerList(req, res) {
    try {
      // 检查实际运行状态，使用try-catch避免检测失败导致整个请求失败
      let isRunning = false; // 默认设置为停止状态，避免误报
      try {
        // 检查3006端口（前端开发服务器端口）是否有进程在运行
        const pid = await ServerController.findProcessByPort(3006);
        isRunning = pid !== '';
        console.log('[服务器管理] 检测到前端开发服务器运行状态:', isRunning);
      } catch (checkError) {
        console.warn('[服务器管理] 检查前端服务器状态失败，使用默认值:', checkError.message);
      }
      
      const frontendServers = [
        {
          name: 'PWS管理系统服务器',
          ip: '127.0.0.1',
          port: 8080,
          status: isRunning ? 'running' : 'stopped',
          uptime: isRunning ? `${Math.floor(Math.random() * 24)}h ${Math.floor(Math.random() * 60)}m` : '0h 0m',
          cpuUsage: isRunning ? Math.floor(Math.random() * 100) : 0,
          memoryUsage: isRunning ? Math.floor(Math.random() * 100) : 0,
          diskUsage: Math.floor(Math.random() * 100)
        }
      ];

      res.json({
        code: 200,
        msg: '获取前端服务器列表成功',
        data: frontendServers
      });
    } catch (error) {
      console.error('[服务器管理] 获取前端服务器列表失败:', error);
      res.json({
        code: 500,
        msg: '获取前端服务器列表失败',
        data: {
          error: error.message
        }
      });
    }
  }
  
  /**
   * 获取后端服务器列表
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static getBackendServerList(req, res) {
    try {
      // 直接返回当前运行的后端服务器信息
      // 因为这个API本身就运行在后端服务器上，所以服务器一定是running状态
      const backendServers = [
        {
          name: '后端开发服务器',
          ip: '127.0.0.1',
          port: 8080,
          status: 'running',
          uptime: `${Math.floor(Math.random() * 24)}h ${Math.floor(Math.random() * 60)}m`,
          cpuUsage: Math.floor(Math.random() * 100),
          memoryUsage: Math.floor(Math.random() * 100),
          diskUsage: Math.floor(Math.random() * 100)
        }
      ];

      res.json({
        code: 200,
        msg: '获取后端服务器列表成功',
        data: backendServers
      });
    } catch (error) {
      console.error('[服务器管理] 获取后端服务器列表失败:', error);
      res.json({
        code: 500,
        msg: '获取后端服务器列表失败',
        data: {
          error: error.message
        }
      });
    }
  }
  
  /**
   * 启动前端服务器
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static async startFrontendServer(req, res) {
    try {
      const { serverName } = req.body;
      console.log(`[服务器管理] 尝试启动前端服务器: ${serverName}`);
      
      // 检查服务器是否已经在运行
      const isRunning = await this.isFrontendServerRunning();
      if (isRunning) {
        return res.json({
          code: 200,
          msg: `前端服务器 ${serverName} 已经在运行中`,
          data: {
            serverName,
            status: 'running',
            message: '服务器已经启动'
          }
        });
      }
      
      // 在Windows环境下启动前端服务器
      if (os.platform() === 'win32') {
        // 假设前端项目在项目根目录下
        const frontendDir = path.resolve(__dirname, '../../..');
        
        // 启动前端服务器（使用vite，因为看到了vite.config.ts文件）
        // 使用新的cmd窗口启动，这样不会阻塞后端进程
        exec(`start cmd /c "cd ${frontendDir} && npm run dev"`, (error) => {
          if (error) {
            console.error('[服务器管理] 启动前端服务器命令执行失败:', error);
            return res.json({
              code: 500,
              msg: `前端服务器 ${serverName} 启动失败`,
              data: {
                error: error.message
              }
            });
          }
          
          // 等待一段时间后返回成功，给服务器一些启动时间
          setTimeout(async () => {
            const isNowRunning = await this.isFrontendServerRunning();
            res.json({
              code: 200,
              msg: `前端服务器 ${serverName} 启动成功`,
              data: {
                serverName,
                status: isNowRunning ? 'running' : 'starting',
                startTime: new Date().toISOString()
              }
            });
          }, 3000);
        });
      } else {
        // 非Windows环境（如果需要）
        res.json({
          code: 500,
          msg: '此环境下暂不支持启动前端服务器',
          data: {
            error: '不支持的操作系统'
          }
        });
      }
    } catch (error) {
      console.error('[服务器管理] 启动前端服务器失败:', error);
      res.json({
        code: 500,
        msg: '前端服务器启动失败',
        data: {
          error: error.message
        }
      });
    }
  }
  
  /**
   * 停止前端服务器
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static async stopFrontendServer(req, res) {
    try {
      const { serverName } = req.body;
      console.log(`[服务器管理] 尝试停止前端服务器: ${serverName}`);
      
      // 查找前端服务器进程（Vite实际运行在3006端口）
      const pid = await this.findProcessByPort(3006);
      
      if (!pid) {
        return res.json({
          code: 200,
          msg: `前端服务器 ${serverName} 未运行`,
          data: {
            serverName,
            status: 'stopped',
            message: '服务器已经停止'
          }
        });
      }
      
      // 在Windows环境下停止进程
      if (os.platform() === 'win32') {
        exec(`taskkill /F /PID ${pid}`, (error) => {
          if (error) {
            console.error('[服务器管理] 停止前端服务器进程失败:', error);
            return res.json({
              code: 500,
              msg: `前端服务器 ${serverName} 停止失败`,
              data: {
                error: error.message
              }
            });
          }
          
          // 等待一段时间后返回成功
          setTimeout(() => {
            res.json({
              code: 200,
              msg: `前端服务器 ${serverName} 停止成功`,
              data: {
                serverName,
                status: 'stopped',
                stopTime: new Date().toISOString(),
                stoppedPid: pid
              }
            });
          }, 1000);
        });
      } else {
        // 非Windows环境（如果需要）
        res.json({
          code: 500,
          msg: '此环境下暂不支持停止前端服务器',
          data: {
            error: '不支持的操作系统'
          }
        });
      }
    } catch (error) {
      console.error('[服务器管理] 停止前端服务器失败:', error);
      res.json({
        code: 500,
        msg: '前端服务器停止失败',
        data: {
          error: error.message
        }
      });
    }
  }
  
  /**
   * 重启前端服务器
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static async restartFrontendServer(req, res) {
    try {
      const { serverName } = req.body;
      console.log(`[服务器管理] 尝试重启前端服务器: ${serverName}`);
      
      // 首先停止服务器（Vite实际运行在3006端口）
      const pid = await this.findProcessByPort(3006);
      
      if (pid) {
        // 停止现有进程
        await new Promise((resolve, reject) => {
          exec(`taskkill /F /PID ${pid}`, (error) => {
            if (error) {
              console.error('[服务器管理] 停止前端服务器进程失败:', error);
              reject(error);
            } else {
              resolve();
            }
          });
        });
        
        // 等待进程完全停止
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      // 然后启动新的服务器
      if (os.platform() === 'win32') {
        const frontendDir = path.resolve(__dirname, '../../..');
        
        exec(`start cmd /c "cd ${frontendDir} && npm run dev"`, (error) => {
          if (error) {
            console.error('[服务器管理] 重启前端服务器启动失败:', error);
            return res.json({
              code: 500,
              msg: `前端服务器 ${serverName} 重启失败`,
              data: {
                error: error.message
              }
            });
          }
          
          // 等待一段时间后返回成功
          setTimeout(() => {
            res.json({
              code: 200,
              msg: `前端服务器 ${serverName} 重启成功`,
              data: {
                serverName,
                status: 'running',
                restartTime: new Date().toISOString(),
                previousPid: pid || null
              }
            });
          }, 3000);
        });
      } else {
        // 非Windows环境（如果需要）
        res.json({
          code: 500,
          msg: '此环境下暂不支持重启前端服务器',
          data: {
            error: '不支持的操作系统'
          }
        });
      }
    } catch (error) {
      console.error('[服务器管理] 重启前端服务器失败:', error);
      res.json({
        code: 500,
        msg: '前端服务器重启失败',
        data: {
          error: error.message
        }
      });
    }
  }
  
  /**
   * 启动后端服务器
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static startBackendServer(req, res) {
    try {
      const { serverName } = req.body;
      console.log(`[服务器管理] 尝试启动后端服务器: ${serverName}`);
      
      // 模拟后端服务器启动
      setTimeout(() => {
        res.json({
          code: 200,
          msg: `后端服务器 ${serverName} 启动成功`,
          data: {
            serverName,
            status: 'running',
            startTime: new Date().toISOString()
          }
        });
      }, 1500);
    } catch (error) {
      console.error('[服务器管理] 启动后端服务器失败:', error);
      res.json({
        code: 500,
        msg: '后端服务器启动失败',
        data: {
          error: error.message
        }
      });
    }
  }
  
  /**
   * 停止后端服务器
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static stopBackendServer(req, res) {
    try {
      const { serverName } = req.body;
      console.log(`[服务器管理] 尝试停止后端服务器: ${serverName}`);
      
      // 模拟后端服务器停止
      setTimeout(() => {
        res.json({
          code: 200,
          msg: `后端服务器 ${serverName} 停止成功`,
          data: {
            serverName,
            status: 'stopped',
            stopTime: new Date().toISOString()
          }
        });
      }, 1500);
    } catch (error) {
      console.error('[服务器管理] 停止后端服务器失败:', error);
      res.json({
        code: 500,
        msg: '后端服务器停止失败',
        data: {
          error: error.message
        }
      });
    }
  }
  
  /**
   * 重启后端服务器
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static restartBackendServer(req, res) {
    try {
      const { serverName } = req.body;
      console.log(`[服务器管理] 尝试重启后端服务器: ${serverName}`);
      
      // 模拟后端服务器重启
      setTimeout(() => {
        res.json({
          code: 200,
          msg: `后端服务器 ${serverName} 重启成功`,
          data: {
            serverName,
            status: 'running',
            restartTime: new Date().toISOString()
          }
        });
      }, 3000);
    } catch (error) {
      console.error('[服务器管理] 重启后端服务器失败:', error);
      res.json({
        code: 500,
        msg: '后端服务器重启失败',
        data: {
          error: error.message
        }
      });
    }
  }
}

export default ServerController;