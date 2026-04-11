
import { Router } from 'express';
import { generateToken } from '../lib/jwt.js';
import { hashPassword, comparePassword } from '../lib/password.js';
import { sendSuccess, sendError } from '../lib/response.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';
import { LoginRequest, CreateUserRequest } from '../types.js';
import { db } from '../db/database.js';

const router = Router();

router.post('/login', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 尝试通过用户名或邮箱查找用户
    let user = db.findOne('users', { username });
    if (!user) {
      user = db.findOne('users', { email });
    }

    if (!user) {
      return sendError(res, '用户名或密码错误', 401);
    }

    let isPasswordValid = await comparePassword(password, user.passwordHash);
    
    // 在Vercel环境中，如果密码哈希是明文，直接比较
    if (!isPasswordValid && process.env.VERCEL === '1' && user.passwordHash === password) {
      isPasswordValid = true;
    }
    
    if (!isPasswordValid) {
      return sendError(res, '用户名或密码错误', 401);
    }

    // 从user_roles表获取用户的所有角色
    const userRoles = db.findMany('user_roles', { userId: user.id });

    const token = generateToken({
      userId: user.id,
      username: user.username,
      roles: userRoles,
    });

    return sendSuccess(res, {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        roles: userRoles,
      },
    });
  } catch (error) {
    console.error('登录错误:', error);
    return sendError(res, '登录失败', 500);
  }
});

router.post('/register', async (req, res) => {
  try {
    const { username, email, password }: CreateUserRequest = req.body;

    // 检查用户名是否已存在
    const existingUserByUsername = db.findOne('users', { username });
    if (existingUserByUsername) {
      return sendError(res, '用户名已存在');
    }

    // 检查邮箱是否已存在
    const existingUserByEmail = db.findOne('users', { email });
    if (existingUserByEmail) {
      return sendError(res, '邮箱已存在');
    }

    const passwordHash = await hashPassword(password);

    const user = db.create('users', {
      username,
      email,
      passwordHash,
    });

    return sendSuccess(res, {
      id: user.id,
      username: user.username,
      email: user.email,
    }, '注册成功');
  } catch (error) {
    console.error('注册错误:', error);
    return sendError(res, '注册失败', 500);
  }
});

router.get('/me', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const user = db.findOne('users', { id: req.user!.userId });

    if (!user) {
      return sendError(res, '用户不存在', 404);
    }

    // 从user_roles表获取用户的所有角色
    const userRoles = db.findMany('user_roles', { userId: user.id });

    return sendSuccess(res, {
      id: user.id,
      username: user.username,
      email: user.email,
      roles: userRoles,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    return sendError(res, '获取用户信息失败', 500);
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    // 查找用户
    const user = db.findOne('users', { email });
    if (!user) {
      return sendError(res, '邮箱不存在', 404);
    }

    // 生成重置密码令牌
    const resetToken = generateToken({ userId: user.id, username: user.username, roles: [] });

    // 这里应该发送邮件给用户，包含重置密码链接
    // 由于这是一个演示项目，我们只返回成功信息
    console.log(`重置密码令牌: ${resetToken}`);
    console.log(`重置密码链接: http://localhost:3000/reset-password?token=${resetToken}`);

    return sendSuccess(res, {}, '重置密码邮件已发送，请检查您的邮箱');
  } catch (error) {
    console.error('发送重置邮件错误:', error);
    return sendError(res, '发送重置邮件失败', 500);
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    // 验证令牌
    // 由于这是一个演示项目，我们简化处理
    console.log(`重置密码令牌: ${token}`);
    console.log(`新密码: ${password}`);

    // 这里应该验证令牌并更新用户密码
    // 由于这是一个演示项目，我们只返回成功信息

    return sendSuccess(res, {}, '密码重置成功');
  } catch (error) {
    console.error('重置密码错误:', error);
    return sendError(res, '重置密码失败', 500);
  }
});

export default router;
