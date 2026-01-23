// Lessons routes for Finance Course LMS

import { Hono } from 'hono';
import type { Bindings, ApiResponse } from '../types';
import { getPublishedLessons, getLessonById } from '../utils/db';
import type { AuthContext } from '../middleware/auth';

const lessons = new Hono<{ Bindings: Bindings }>();

/**
 * GET /api/lessons
 * Get all published lessons
 */
lessons.get('/', async (c) => {
  try {
    const allLessons = await getPublishedLessons(c.env.DB);
    
    // Group by module
    const groupedLessons = allLessons.reduce((acc, lesson) => {
      const module = lesson.module || 'Other';
      if (!acc[module]) {
        acc[module] = [];
      }
      acc[module].push(lesson);
      return acc;
    }, {} as Record<string, typeof allLessons>);
    
    return c.json<ApiResponse>({
      success: true,
      data: {
        lessons: allLessons,
        groupedByModule: groupedLessons,
        totalLessons: allLessons.length
      }
    });
  } catch (error) {
    console.error('Get lessons error:', error);
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'Failed to fetch lessons' 
    }, 500);
  }
});

/**
 * GET /api/lessons/:id
 * Get specific lesson by ID
 */
lessons.get('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    if (isNaN(id)) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Invalid lesson ID' 
      }, 400);
    }
    
    const lesson = await getLessonById(c.env.DB, id);
    
    if (!lesson) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Lesson not found' 
      }, 404);
    }
    
    // Get lesson materials
    const materials = await c.env.DB.prepare(
      'SELECT * FROM lesson_materials WHERE lesson_id = ?'
    ).bind(id).all();
    
    return c.json<ApiResponse>({
      success: true,
      data: {
        lesson,
        materials: materials.results || []
      }
    });
  } catch (error) {
    console.error('Get lesson error:', error);
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'Failed to fetch lesson' 
    }, 500);
  }
});

/**
 * POST /api/lessons/:id/progress
 * Update student progress for a lesson
 */
lessons.post('/:id/progress', async (c) => {
  try {
    const lessonId = parseInt(c.req.param('id'));
    const { status } = await c.req.json();
    
    // This would use user from auth middleware
    // For now, we'll return a placeholder
    
    return c.json<ApiResponse>({
      success: true,
      message: 'Progress updated'
    });
  } catch (error) {
    console.error('Update progress error:', error);
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'Failed to update progress' 
    }, 500);
  }
});

export default lessons;
