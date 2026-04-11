import type { VercelRequest, VercelResponse } from '@vercel/node';

// 简单的内存存储，用于存储用户数据
const users = [
  {
    id: 'A000001',
    username: 'kuaill',
    password: 'abc123',
    role: 'super_admin'
  }
];

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'POST') {
    const { username, password } = req.body;
    
    // 查找用户
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      // 生成简单的token
      const token = `token_${Date.now()}`;
      
      return res.status(200).json({
        success: true,
        data: {
          token,
          user: {
            id: user.id,
            username: user.username,
            role: user.role
          }
        }
      });
    } else {
      return res.status(401).json({
        success: false,
        error: '用户名或密码错误'
      });
    }
  } else {
    res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }
}
