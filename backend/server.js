// 引入必要的模块
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import os from 'os';
import multer from 'multer';
import fs from 'fs';
import { fileURLToPath } from 'url';

// 获取当前文件的目录路径（ES模块中替代__dirname）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 加载环境变量
dotenv.config();

// 导入数据库配置和初始化函数
import { testConnection } from './config/database.js';
import initDatabase from './utils/initDatabase.js';

// 导入日志中间件
import { requestLoggerMiddleware } from './middleware/logger.js';

// 导入路由
import apiRoutes from './routes/api.js';

// 创建Express应用
const app = express();

// 配置文件上传中间件
const tempDir = path.join(__dirname, '..', 'temp');
// 确保临时目录存在
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// 配置multer存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// 配置中间件
app.use(cors()); // 启用CORS
app.use(express.json()); // 解析JSON请求体
app.use(express.urlencoded({ extended: true })); // 解析URL编码的请求体
app.use(requestLoggerMiddleware); // 添加请求日志中间件

// 添加文件上传中间件到应用
app.use(upload.any());

// 设置静态文件目录（必须在API路由之前）
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/static', express.static(path.join(__dirname, '..', 'public')));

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

// 注册API路由
const apiPrefix = process.env.API_PREFIX || '/api';
app.use(apiPrefix, apiRoutes);

// 404处理（必须在所有路由之后）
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

// 启动服务器
async function startServer() {
  try {
    // 获取端口
    const port = process.env.PORT || 8080;
    
    // 测试数据库连接，但不强制要求成功
    let dbConnected = false;
    try {
      dbConnected = await testConnection();
      
      if (dbConnected) {
        // 只有在数据库连接成功时才初始化数据库
        try {
          await initDatabase();
          console.log('数据库初始化完成');
        } catch (initError) {
          console.error('数据库初始化失败:', initError.message);
          console.log('继续启动服务器，部分功能可能受限');
        }
      }
    } catch (dbError) {
      console.error('数据库连接失败:', dbError.message);
      console.log('继续启动服务器，数据库功能将不可用');
    }
    
    // 无论数据库连接是否成功，都尝试启动服务器
    app.listen(port, () => {
      console.log(`服务器正在运行在端口 ${port}`);
      console.log(`API基础路径: http://localhost:${port}${apiPrefix}`);
      console.log(`登录接口: http://localhost:${port}${apiPrefix}/auth/login`);
      console.log(`用户信息接口: http://localhost:${port}${apiPrefix}/user/info`);
      console.log(`监控面板: http://localhost:${port}/api-monitor.html`);
      if (!dbConnected) {
        console.log('注意：数据库功能当前不可用');
      }
    });
  } catch (error) {
    console.error('服务器启动错误:', error.message);
    console.log('尝试以简化模式启动服务器...');
    
    // 最后的尝试：直接启动服务器，跳过数据库操作
    try {
      const port = process.env.PORT || 8080;
      app.listen(port, () => {
        console.log(`服务器运行在端口 ${port}（简化模式）`);
        console.log(`API基础路径: http://localhost:${port}${apiPrefix}`);
        console.log(`API文档地址: http://localhost:${port}/api-docs`);
        console.log('注意：数据库功能可能无法使用');
      });
    } catch (finalError) {
      console.error('最终服务器启动失败:', finalError);
      process.exit(1);
    }
  }
}

// 启动服务器
startServer();