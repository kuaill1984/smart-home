import { Request, Response, NextFunction } from 'express';
import { verifyToken, UserRole } from '../lib/jwt.js';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    username: string;
    roles: UserRole[];
  };
}

export function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: '未提供认证令牌',
    });
  }

  const token = authHeader.slice(7);
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({
      success: false,
      error: '无效或过期的令牌',
    });
  }

  req.user = payload;
  next();
}

export function roleCheck(...allowedRoles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: '未认证',
      });
    }

    const userRoles = req.user.roles.map(role => role.role);
    const hasPermission = allowedRoles.some(role => userRoles.includes(role));

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        error: '权限不足',
      });
    }

    next();
  };
}
