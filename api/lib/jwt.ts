import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface UserRole {
  id: string;
  userId: string;
  groupId: string | null;
  projectId?: string | null;
  role: string;
}

export interface JwtPayload {
  userId: string;
  username: string;
  roles: UserRole[];
}

export function generateToken(payload: JwtPayload): string {
  // @ts-ignore
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    // @ts-ignore
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}
