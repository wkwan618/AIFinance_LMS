import { Hono } from 'hono';
import type { ApiResponse } from '../types';
import { getPublishedLessons, getLessonById } from '../utils/db';
import { query } from '../utils/pg';

const lessons = new Hono();

lessons.get('/', async (c) => {
  try {
    const allLessons = await getPublishedLessons();
    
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

lessons.get('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    if (isNaN(id)) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Invalid lesson ID' 
      }, 400);
    }
    
    const lesson = await getLessonById(id);
    
    if (!lesson) {
      return c.json<ApiResponse>({ 
        success: false, 
        error: 'Lesson not found' 
      }, 404);
    }
    
    const materials = await query(
      'SELECT * FROM lesson_materials WHERE lesson_id = $1',
      [id]
    );
    
    return c.json<ApiResponse>({
      success: true,
      data: {
        lesson,
        materials: materials || []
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

lessons.post('/:id/progress', async (c) => {
  try {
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
