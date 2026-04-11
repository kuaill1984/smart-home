// 日志控制器
import { getLogs, clearLogs, log, setDisableDatabaseLogging, getDisableDatabaseLogging } from '../middleware/logger.js';
import { Sequelize, Op } from 'sequelize';
import Log from '../models/Log.js';
import authMiddleware from '../middleware/auth.js';

class LogController {
  // 获取登录日志列表
  static async getLoginLogs(req, res) {
    try {
      const { limit = 100, offset = 0, level, username, startTime, endTime } = req.query;
      
      // 构建查询条件
      const where = {
        [Op.or]: [
          { message: { [Op.like]: '%登录%' } },
          { message: { [Op.like]: '%用户登录尝试%' } },
          { message: { [Op.like]: '%登录成功%' } },
          { message: { [Op.like]: '%登录失败%' } },
          { message: { [Op.like]: '%登录异常%' } }
        ]
      };
      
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
      
      // 临时禁用数据库日志记录
        const originalDisableState = getDisableDatabaseLogging();
        setDisableDatabaseLogging(true);
        
        try {
        // 查询总数
        const total = await Log.count({ where });
        
        // 查询分页数据
        const logs = await Log.findAll({
          where,
          order: [['timestamp', 'DESC']],
          limit: parseInt(limit, 10),
          offset: parseInt(offset, 10)
        });
        
        // 处理日志数据，提取元数据中的用户名等信息
        const processedLogs = logs.map(log => {
          const logData = log.get ? log.get() : log;
          const metadata = logData.metadata || {};
          
          return {
            id: logData.id,
            timestamp: logData.timestamp,
            level: logData.level,
            message: logData.message,
            username: metadata.username || 'Unknown',
            userId: metadata.userId,
            ip: metadata.ip || metadata.headers?.ip || 'Unknown',
            userAgent: metadata.userAgent || metadata.headers?.userAgent || 'Unknown',
            errorType: metadata.errorType,
            errorCode: metadata.errorCode,
            errorMessage: metadata.errorMessage,
            roles: metadata.roles
          };
        });
        
        // 如果提供了用户名过滤
        const filteredLogs = username 
          ? processedLogs.filter(log => log.username.toLowerCase().includes(username.toLowerCase()))
          : processedLogs;
        
        return res.json({
          code: 0,
          msg: '获取登录日志成功',
          data: {
            total,
            logs: filteredLogs,
            limit: parseInt(limit, 10),
            offset: parseInt(offset, 10)
          }
        });
      } finally {
          // 恢复日志记录状态
          setDisableDatabaseLogging(originalDisableState);
      }
    } catch (error) {
      console.error('获取登录日志失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '获取登录日志失败',
        data: null
      });
    }
  }

  // 获取日志列表
  static async getLogList(req, res) {
    try {
      // 获取查询参数
      const {
        level,
        startTime,
        endTime,
        limit = 100,
        offset = 0
      } = req.query;
      
      // 解析参数
      const options = {
        level: level || undefined,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        limit: parseInt(limit, 10) || 100,
        offset: parseInt(offset, 10) || 0
      };
      
      // 获取日志（异步调用）
      const result = await getLogs(options);
      
      return res.json({
        code: 0,
        msg: '获取日志成功',
        data: result
      });
    } catch (error) {
      console.error('获取日志失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '获取日志失败',
        data: null
      });
    }
  }

  // 清理日志
  static async clearLogData(req, res) {
    try {
      // 清理日志（异步调用）
      await clearLogs();
      
      return res.json({
        code: 0,
        msg: '日志清理成功',
        data: null
      });
    } catch (error) {
      console.error('清理日志失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '清理日志失败',
        data: null
      });
    }
  }

  // 获取日志统计信息
  static async getLogStats(req, res) {
    try {
      // 异步获取所有日志
      const allLogs = await getLogs({ limit: 1000000 }); // 增加limit值，获取更多日志进行统计
      
      // 统计各级别日志数量
      const levelCounts = allLogs.logs.reduce((acc, log) => {
        // 处理数据库模型实例，需要获取原始数据值
        const logData = log.get ? log.get() : log;
        acc[logData.level] = (acc[logData.level] || 0) + 1;
        return acc;
      }, {});
      
      // 统计最近24小时的日志趋势
      const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recentLogs = allLogs.logs.filter(log => {
        const logData = log.get ? log.get() : log;
        return new Date(logData.timestamp) >= last24Hours;
      });
      
      // 按小时分组统计
      const hourlyStats = {};
      recentLogs.forEach(log => {
        const logData = log.get ? log.get() : log;
        const hour = new Date(logData.timestamp).toISOString().substring(0, 13);
        if (!hourlyStats[hour]) {
          hourlyStats[hour] = { total: 0, levels: {} };
        }
        hourlyStats[hour].total++;
        hourlyStats[hour].levels[logData.level] = (hourlyStats[hour].levels[logData.level] || 0) + 1;
      });
      
      return res.json({
        code: 0,
        msg: '获取日志统计成功',
        data: {
          total: allLogs.total,
          levelCounts,
          recent24Hours: recentLogs.length,
          hourlyStats
        }
      });
    } catch (error) {
      console.error('获取日志统计失败:', error);
      return res.status(500).json({
        code: 500,
        msg: '获取日志统计失败',
        data: null
      });
    }
  }
}

export default LogController;