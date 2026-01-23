// Authentication routes for Finance Course LMS

import { Hono } from 'hono';
import type { Bindings, ApiResponse } from '../types';
import { hashPassword, verifyPassword, createToken } from '../utils/auth';
import { getUserByEmail, createUser, enrollStudent, getActiveCohorts } from '../utils/db';

const auth = new Hono<{ Bindings: Bindings }>();

/**
 * POST /api/auth/login
 * Login with email and password
 */
auth.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Email and password are required' 
      }, 400);
    }
    
    const user = await getUserByEmail(c.env.DB, email);
    
    if (!user) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Invalid email or password' 
      }, 401);
    }
    
    const isValidPassword = await verifyPassword(password, user.password_hash);
    
    if (!isValidPassword) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Invalid email or password' 
      }, 401);
    }
    
    // Update last login
    await c.env.DB.prepare('UPDATE users SET last_login = DATETIME("now") WHERE id = ?')
      .bind(user.id)
      .run();
    
    // Create JWT token
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });
    
    return c.json<ApiResponse>({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          fullName: user.full_name,
          studentId: user.student_id
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'Login failed' 
    }, 500);
  }
});

/**
 * POST /api/auth/register
 * Register new student account
 */
auth.post('/register', async (c) => {
  try {
    const { email, password, fullName, studentId } = await c.req.json();
    
    if (!email || !password || !fullName) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Email, password, and full name are required' 
      }, 400);
    }
    
    // Check if user already exists
    const existingUser = await getUserByEmail(c.env.DB, email);
    if (existingUser) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Email already registered' 
      }, 409);
    }
    
    // Hash password
    const passwordHash = await hashPassword(password);
    
    // Create user as student
    const userId = await createUser(
      c.env.DB,
      email,
      passwordHash,
      'student',
      fullName,
      studentId || null
    );
    
    // Get active cohort and enroll student
    const cohorts = await getActiveCohorts(c.env.DB);
    if (cohorts.length > 0) {
      await enrollStudent(c.env.DB, userId, cohorts[0].id);
    }
    
    // Create JWT token
    const token = await createToken({
      userId,
      email,
      role: 'student'
    });
    
    return c.json<ApiResponse>({
      success: true,
      data: {
        token,
        user: {
          id: userId,
          email,
          role: 'student',
          fullName,
          studentId
        }
      },
      message: 'Registration successful'
    });
  } catch (error) {
    console.error('Registration error:', error);
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'Registration failed' 
    }, 500);
  }
});

/**
 * GET /api/auth/me
 * Get current user info (requires authentication)
 */
auth.get('/me', async (c) => {
  try {
    // This would be protected by auth middleware in the main app
    const authHeader = c.req.header('Authorization');
    if (!authHeader) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Not authenticated' 
      }, 401);
    }
    
    return c.json<ApiResponse>({
      success: true,
      data: { message: 'Auth middleware will handle this' }
    });
  } catch (error) {
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'Failed to get user info' 
    }, 500);
  }
});

export default auth;
