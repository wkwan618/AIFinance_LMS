// Authentication middleware for Finance Course LMS

import { Context, Next } from 'hono';
import { verifyToken, extractToken } from '../utils/auth';
import type { Bindings, JWTPayload, UserRole } from '../types';

// Extend Hono context with user info
export type AuthContext = Context<{ Bindings: Bindings; Variables: { user: JWTPayload } }>;

/**
 * Middleware to require authentication
 */
export async function requireAuth(c: Context<{ Bindings: Bindings }>, next: Next) {
  const authHeader = c.req.header('Authorization');
  const token = extractToken(authHeader);
  
  if (!token) {
    return c.json({ success: false, error: 'No authentication token provided' }, 401);
  }
  
  const payload = await verifyToken(token);
  
  if (!payload) {
    return c.json({ success: false, error: 'Invalid or expired token' }, 401);
  }
  
  // Store user info in context
  c.set('user', payload);
  
  await next();
}

/**
 * Middleware to require specific role(s)
 */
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

/**
 * Middleware to require professor role
 */
export const requireProfessor = requireRole('professor', 'admin');

/**
 * Middleware to require student role
 */
export const requireStudent = requireRole('student');

/**
 * Optional auth middleware - doesn't fail if no token
 */
export async function optionalAuth(c: Context<{ Bindings: Bindings }>, next: Next) {
  const authHeader = c.req.header('Authorization');
  const token = extractToken(authHeader);
  
  if (token) {
    const payload = await verifyToken(token);
    if (payload) {
      c.set('user', payload);
    }
  }
  
  await next();
}
