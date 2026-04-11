import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';

// 加载环境变量
dotenv.config();

// 获取当前文件的目录路径
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 创建Express服务器的函数
async function createExpressApp() {
  const app = express();
  
  // 配置中间件
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  // 导入日志中间件
  const loggerModule = await import('./backend/middleware/logger.js');
  app.use(loggerModule.requestLoggerMiddleware);
  
  // 导入路由
  const apiRoutesModule = await import('./backend/routes/api.js');
  
  // 配置静态文件目录
  app.use(express.static(path.join(__dirname, 'public')));
  app.use('/static', express.static(path.join(__dirname, 'public')));
  
  // 注册API路由
  const apiPrefix = process.env.API_PREFIX || '/api';
  app.use(apiPrefix, apiRoutesModule.default);
  
  // 根路径健康检查
  app.get('/', (req, res) => {
    res.json({
      message: 'PWS Management System Backend API',
      version: '1.0.0',
      status: 'running',
      code: 200,
      msg: '服务运行正常',
      data: {
        timestamp: new Date().toISOString(),
        nodeVersion: process.version,
        environment: process.env.NODE_ENV || 'development',
        memoryUsage: process.memoryUsage(),
        uptime: process.uptime(),
        hostname: os.hostname(),
        platform: os.platform(),
        apiMonitorUrl: '/api-monitor.html'
      }
    });
  });
  
  // 404处理
  app.use((req, res) => {
    res.status(404).json({
      code: 404,
      msg: 'API路径不存在',
      data: null
    });
  });
  
  // 全局错误处理
  app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    res.status(500).json({
      code: 500,
      msg: '服务器内部错误',
      data: null
    });
  });
  
  return app;
}

// Vite插件函数
export default function expressPlugin() {
  let expressServer = null;
  
  return {
    name: 'vite-plugin-express',
    
    // 在Vite开发服务器启动时
    configureServer(viteServer) {
      viteServer.httpServer.on('listening', async () => {
        try {
          // 创建Express应用
          const app = await createExpressApp();
          
          // 导入数据库配置和初始化
          const { testConnection } = await import('./backend/config/database.js');
          const initDatabaseModule = await import('./backend/utils/initDatabase.js');
          
          // 测试数据库连接
          await testConnection();
          
          // 初始化数据库
          await initDatabaseModule.default();
          
          // 启动Express服务器 并监听指定端口（默认8080）请勿修改 占用请先停止
          const port = process.env.EXPRESS_PORT || 8080;
          expressServer = app.listen(port, () => {
            console.log(`\nExpress后端服务器正在运行:http://localhost:${port}`);
            console.log(`API 前缀: ${process.env.API_PREFIX || '/api'}`);
            console.log(`登录端点: http://localhost:${port}${process.env.API_PREFIX || '/api'}/auth/login`);
          });
        } catch (error) {
          console.error('Failed to start Express server:', error);
        }
      });
    },
    
    // 在Vite开发服务器关闭时
    closeBundle() {
      if (expressServer) {
        expressServer.close();
        console.log('\nExpress backend server closed');
      }
    }
  };
}
