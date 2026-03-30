import { Context, Next } from 'hono';
import { verifyToken, extractToken } from '../utils/auth';
import type { JWTPayload, UserRole } from '../types';

export type AuthContext = Context<{ Variables: { user: JWTPayload } }>;

export async function requireAuth(c: Context, next: Next) {
  const authHeader = c.req.header('Authorization') || null;
  let token = extractToken(authHeader);
  
  if (!token) {
    const url = new URL(c.req.url);
    token = url.searchParams.get('token') || null;
  }
  
  if (!token) {
    return c.json({ success: false, error: 'No authentication token provided' }, 401);
  }
  
  const payload = await verifyToken(token);
  
  if (!payload) {
    return c.json({ success: false, error: 'Invalid or expired token' }, 401);
  }
  
  c.set('user', payload);
  
  await next();
}

export function requireRole(...roles: UserRole[]) {
  return async (c: AuthContext, next: Next) => {
    const user = c.get('user');
    
    if (!user || !roles.includes(user.role)) {
      return c.json({ 
        success: false, 
        error: `Access denied. Required role: ${roles.join(' or ')}` 
      }, 403);
    }
    
    await next();
  };
}

export const requireProfessor = requireRole('professor', 'admin');
export const requireStudent = requireRole('student');

export async function optionalAuth(c: Context, next: Next) {
  const authHeader = c.req.header('Authorization') || null;
  const token = extractToken(authHeader);
  
  if (token) {
    const payload = await verifyToken(token);
    if (payload) {
      c.set('user', payload);
    }
  }
  
  await next();
}
