// Public file download routes

import { Hono } from 'hono';
import type { Bindings, ApiResponse } from '../types';

const download = new Hono<{ Bindings: Bindings }>();

/**
 * GET /api/files/download/:id
 * Download file by ID
 */
download.get('/download/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    // Get file info from database
    const file = await c.env.DB.prepare(
      'SELECT * FROM lesson_materials WHERE id = ?'
    ).bind(id).first<any>();
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'File not found' }, 404);
    }
    
    // Check if downloadable
    if (!file.is_downloadable) {
      return c.json<ApiResponse>({ success: false, error: 'File is not downloadable' }, 403);
    }
    
    // Get file from R2
    const object = await c.env.R2.get(file.r2_key);
    
    if (!object) {
      return c.json<ApiResponse>({ success: false, error: 'File not found in storage' }, 404);
    }
    
    // Return file with proper headers
    const headers = new Headers();
    headers.set('Content-Type', file.file_type || 'application/octet-stream');
    headers.set('Content-Disposition', `attachment; filename="${file.file_name}"`);
    headers.set('Content-Length', file.file_size?.toString() || '0');
    
    return new Response(object.body, { headers });
  } catch (error) {
    console.error('Download error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to download file' }, 500);
  }
});

/**
 * GET /api/files/view/:id
 * View file inline (for PDFs, images)
 */
download.get('/view/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    // Get file info from database
    const file = await c.env.DB.prepare(
      'SELECT * FROM lesson_materials WHERE id = ?'
    ).bind(id).first<any>();
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'File not found' }, 404);
    }
    
    // Get file from R2
    const object = await c.env.R2.get(file.r2_key);
    
    if (!object) {
      return c.json<ApiResponse>({ success: false, error: 'File not found in storage' }, 404);
    }
    
    // Return file for inline viewing
    const headers = new Headers();
    headers.set('Content-Type', file.file_type || 'application/octet-stream');
    headers.set('Content-Disposition', `inline; filename="${file.file_name}"`);
    
    return new Response(object.body, { headers });
  } catch (error) {
    console.error('View error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to view file' }, 500);
  }
});

/**
 * GET /api/files/lesson/:lessonId
 * Get list of files for a lesson (public for students)
 */
download.get('/lesson/:lessonId', async (c) => {
  try {
    const lessonId = parseInt(c.req.param('lessonId'));
    
    const result = await c.env.DB.prepare(`
      SELECT id, lesson_id, file_name, file_type, file_size, is_downloadable, uploaded_at
      FROM lesson_materials 
      WHERE lesson_id = ? AND is_downloadable = 1
      ORDER BY uploaded_at DESC
    `).bind(lessonId).all();
    
    return c.json<ApiResponse>({
      success: true,
      data: { files: result.results || [] }
    });
  } catch (error) {
    console.error('Get lesson files error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch files' }, 500);
  }
});

export default download;
