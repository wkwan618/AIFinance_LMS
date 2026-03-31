import { Hono } from 'hono';
import type { ApiResponse } from '../types';
import { hashPassword, verifyPassword, createToken } from '../utils/auth';
import { getUserByEmail, createUser, enrollStudent, getActiveCohorts, updateLastLogin } from '../utils/db';
import { queryOne } from '../utils/pg';

const auth = new Hono();

auth.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json();
    
    if (!email || !password) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Email and password are required' 
      }, 400);
    }
    
    const user = await getUserByEmail(email);
    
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
    
    await updateLastLogin(user.id);
    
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
          studentId: user.student_id,
          company: user.company,
          department: user.department,
          jobTitle: user.job_title,
          workExperienceYears: user.work_experience_years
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

auth.post('/register', async (c) => {
  try {
    const { email, password, fullName, studentId } = await c.req.json();
    
    if (!email || !password || !fullName) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Email, password, and full name are required' 
      }, 400);
    }
    
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Email already registered' 
      }, 409);
    }
    
    if (studentId) {
      const existingSid = await queryOne('SELECT id FROM users WHERE student_id = $1', [studentId]);
      if (existingSid) {
        return c.json<ApiResponse>({ 
          success: false, 
          error: 'Student ID already exists. If this is your ID, please contact the professor.' 
        }, 409);
      }
    }
    
    const passwordHash = await hashPassword(password);
    
    const userId = await createUser(
      email,
      passwordHash,
      'student',
      fullName,
      studentId || null
    );
    
    const cohorts = await getActiveCohorts();
    if (cohorts.length > 0) {
      await enrollStudent(userId, cohorts[0].id);
    }
    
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

auth.get('/me', async (c) => {
  try {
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
