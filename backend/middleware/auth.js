// 引入认证工具函数
import { verifyToken, extractTokenFromHeader } from '../utils/auth.js';

// JWT认证中间件
function authMiddleware(req, res, next) {
  const token = extractTokenFromHeader(req);
  
  if (!token) {
    return res.status(401).json({
      code: 401,
      msg: '未提供认证令牌',
      data: null
    });
  }
  
  const decoded = verifyToken(token);
  
  if (!decoded) {
    return res.status(401).json({
      code: 401,
      msg: '无效的认证令牌',
      data: null
    });
  }
  
  // 将用户信息添加到请求对象中
  req.user = decoded;
  next();
}

export default authMiddleware;