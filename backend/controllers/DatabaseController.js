// 数据库状态控制器
import { sequelize } from '../config/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件的目录路径（ES模块中替代__dirname）
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 导入所有模型
import User from '../models/User.js';
import Role from '../models/Role.js';
import Group from '../models/Group.js';
import Project from '../models/Project.js';
import Room from '../models/Room.js';
import Log from '../models/Log.js';

class DatabaseController {
  /**
   * 检查数据库状态
   * @param {Object} req - 请求对象
   * @param {Object} res - 响应对象
   */
  static async getDatabaseStatus(req, res) {
    try {
      // 测试数据库连接
      await sequelize.authenticate();
      
      // 获取数据库信息
      const dbInfo = sequelize.config;
      
      // 返回数据库状态信息
      return res.json({
        code: 200,
        msg: '数据库状态检查成功',
        data: {
          frontend: {
            status: '连接正常',
            type: 'SQLite',
            database: dbInfo.storage || 'default.db'
          },
          backend: {
            status: '连接正常',
            type: 'SQLite',
            database: dbInfo.storage || 'default.db'
          }
        }
      });
    } catch (error) {
      console.error('数据库状态检查失败:', error);
      return res.json({
        code: 500,
        msg: '数据库状态检查失败',
        data: {
          frontend: {
            status: '连接失败',
            error: error.message
          },
          backend: {
            status: '连接失败',
            error: error.message
          }
        }
      });
    }
  }

  /**
   * 导出数据库数据
   * @param {Object} req - 请求对象，包含tables和format参数
   * @param {Object} res - 响应对象
   */
  static async exportDatabase(req, res) {
    try {
      const { tables, format } = req.body;
      
      // 验证参数
      if (!tables || !Array.isArray(tables) || tables.length === 0) {
        return res.status(400).json({
          status: 'error',
          message: '请至少选择一个要导出的表'
        });
      }
      
      if (!format || !['json', 'sql'].includes(format.toLowerCase())) {
        return res.status(400).json({
          status: 'error',
          message: '导出格式只能是 json 或 sql'
        });
      }

      // 创建目标目录存储导出文件
      const targetDir = path.join(__dirname, '../../dist');
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }

      // 生成文件名
      const timestamp = new Date().toISOString().replace(/[-:.]/g, '').slice(0, 14);
      const exportData = {};

      // 根据请求的表名导出数据
      for (const table of tables) {
        let tableData = [];
        
        switch (table.toLowerCase()) {
          case 'users':
            tableData = await User.findAll({ raw: true });
            // 移除密码字段
            tableData = tableData.map(user => {
              const { password, ...userWithoutPassword } = user;
              return userWithoutPassword;
            });
            break;
          case 'roles':
            tableData = await Role.findAll({ raw: true });
            break;
          case 'groups':
            tableData = await Group.findAll({ raw: true });
            break;
          case 'projects':
            tableData = await Project.findAll({ raw: true });
            break;
          case 'rooms':
            tableData = await Room.findAll({ raw: true });
            break;
          case 'logs':
            tableData = await Log.findAll({ raw: true });
            break;
          // 处理用户提到的但没有模型的表
          case 'permissions':
          case 'role_permissions':
          case 'user_roles':
            console.log(`Warning: Table ${table} does not exist in models`);
            tableData = [];
            break;
          default:
            console.log(`Warning: Unknown table ${table}`);
            tableData = [];
        }

        exportData[table] = tableData;
      }

      // 根据格式生成导出文件
      let exportFilePath;
      let fileExtension;

      if (format.toLowerCase() === 'json') {
        fileExtension = 'json';
        exportFilePath = path.join(targetDir, `database_export_${timestamp}.json`);
        
        // 写入JSON文件
        fs.writeFileSync(exportFilePath, JSON.stringify(exportData, null, 2), 'utf8');
      } else if (format.toLowerCase() === 'sql') {
        fileExtension = 'sql';
        exportFilePath = path.join(targetDir, `database_export_${timestamp}.sql`);
        
        // 生成SQL插入语句
        let sqlContent = '-- 数据库导出 SQL 文件\n';
        sqlContent += `-- 导出时间: ${new Date().toLocaleString()}\n\n`;

        // 为每个表生成SQL
        Object.keys(exportData).forEach(tableName => {
          const tableData = exportData[tableName];
          
          if (tableData.length > 0) {
            sqlContent += `-- 表: ${tableName}\n`;
            
            tableData.forEach(row => {
              const columns = Object.keys(row).filter(col => row[col] !== null && row[col] !== undefined);
              const values = columns.map(col => {
                const value = row[col];
                if (typeof value === 'string') {
                  return `'${value.replace(/'/g, "''")}'`;
                } else if (value instanceof Date) {
                  return `'${value.toISOString()}'`;
                } else if (value === null || value === undefined) {
                  return 'NULL';
                }
                return value;
              });

              sqlContent += `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${values.join(', ')});\n`;
            });
            sqlContent += '\n';
          }
        });

        // 写入SQL文件
        fs.writeFileSync(exportFilePath, sqlContent, 'utf8');
      }

      // 设置响应头，使浏览器下载文件
      res.setHeader('Content-Type', format.toLowerCase() === 'json' ? 'application/json' : 'text/plain');
      res.setHeader('Content-Disposition', `attachment; filename=${path.basename(exportFilePath)}`);
      
      // 读取并发送文件
      const fileStream = fs.createReadStream(exportFilePath);
      fileStream.pipe(res);
      
      // 文件发送完成后删除
      fileStream.on('end', () => {
        // 可选：保留文件不删除，以便后续查看
        // fs.unlinkSync(exportFilePath);
        console.log(`导出文件已发送: ${exportFilePath}`);
      });
      
    } catch (error) {
      console.error('数据库导出失败:', error);
      res.status(500).json({
        status: 'error',
        message: '数据库导出失败',
        error: error.message
      });
    }
  }

  /**
   * 导入数据库数据
   * @param {Object} req - 请求对象，包含导入文件
   * @param {Object} res - 响应对象
   */
  static async importDatabase(req, res) {
    try {
      // 检查是否有文件上传
      if (!req.files || !req.files.file) {
        return res.status(400).json({
          status: 'error',
          message: '请选择要导入的文件'
        });
      }

      const file = req.files.file;
      const fileExtension = path.extname(file.name).toLowerCase();

      // 验证文件格式
      if (fileExtension !== '.json') {
        return res.status(400).json({
          status: 'error',
          message: '只支持JSON格式的导入文件'
        });
      }

      // 创建临时目录存储上传文件
      const tempDir = path.join(__dirname, '../../temp');
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      // 保存上传的文件
      const tempFilePath = path.join(tempDir, `import_${Date.now()}.json`);
      await file.mv(tempFilePath);

      // 读取文件内容
      const importData = JSON.parse(fs.readFileSync(tempFilePath, 'utf8'));

      // 开始事务
      await sequelize.transaction(async (t) => {
        // 导入每个表的数据
        for (const tableName in importData) {
          const tableData = importData[tableName];

          if (tableData.length > 0) {
            switch (tableName.toLowerCase()) {
              case 'users':
                // 导入用户数据，密码会在模型中自动加密
                await User.bulkCreate(tableData, { transaction: t, ignoreDuplicates: true });
                break;
              case 'roles':
                await Role.bulkCreate(tableData, { transaction: t, ignoreDuplicates: true });
                break;
              case 'groups':
                await Group.bulkCreate(tableData, { transaction: t, ignoreDuplicates: true });
                break;
              case 'projects':
                await Project.bulkCreate(tableData, { transaction: t, ignoreDuplicates: true });
                break;
              case 'rooms':
                await Room.bulkCreate(tableData, { transaction: t, ignoreDuplicates: true });
                break;
              case 'logs':
                await Log.bulkCreate(tableData, { transaction: t, ignoreDuplicates: true });
                break;
              default:
                console.log(`Warning: Unknown table ${tableName} in import data`);
            }
          }
        }
      });

      // 删除临时文件
      fs.unlinkSync(tempFilePath);

      return res.status(200).json({
        status: 'success',
        message: '数据库导入成功'
      });
    } catch (error) {
      console.error('数据库导入失败:', error);
      return res.status(500).json({
        status: 'error',
        message: '数据库导入失败',
        error: error.message
      });
    }
  }

  /**
   * SQL Server数据库导入（占位实现）
   * @param {Object} req - 请求对象，包含导入配置
   * @param {Object} res - 响应对象
   */
  static async importSqlServerDatabase(req, res) {
    try {
      // 这里实现SQL Server导入逻辑
      // 由于当前系统使用SQLite，此功能暂时不可用
      return res.status(200).json({
        status: 'info',
        message: 'SQL Server导入功能暂不支持，当前系统使用SQLite数据库'
      });
    } catch (error) {
      console.error('SQL Server导入失败:', error);
      return res.status(500).json({
        status: 'error',
        message: 'SQL Server导入失败',
        error: error.message
      });
    }
  }
}

export default DatabaseController;