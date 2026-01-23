// File management routes for R2 storage

import { Hono } from 'hono';
import type { Bindings, ApiResponse } from '../types';
import { requireAuth, requireProfessor } from '../middleware/auth';
import type { AuthContext } from '../middleware/auth';

const files = new Hono<{ Bindings: Bindings }>();

// Apply authentication
files.use('/*', requireAuth);
files.use('/*', requireProfessor);

/**
 * POST /api/admin/files/upload
 * Upload file to R2 and link to lesson
 */
files.post('/upload', async (c: AuthContext) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    const lessonId = formData.get('lesson_id') as string;
    const isDownloadable = formData.get('is_downloadable') === 'true';
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'No file provided' }, 400);
    }
    
    // Generate unique file key
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(7);
    const ext = file.name.split('.').pop();
    const r2Key = `lessons/${lessonId || 'general'}/${timestamp}-${randomStr}.${ext}`;
    
    // Upload to R2
    const arrayBuffer = await file.arrayBuffer();
    await c.env.R2.put(r2Key, arrayBuffer, {
      httpMetadata: {
        contentType: file.type || 'application/octet-stream'
      },
      customMetadata: {
        originalName: file.name,
        uploadedAt: new Date().toISOString()
      }
    });
    
    // Save to database
    const result = await c.env.DB.prepare(`
      INSERT INTO lesson_materials (lesson_id, file_name, file_type, file_size, r2_key, is_downloadable)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      lessonId ? parseInt(lessonId) : null,
      file.name,
      file.type,
      file.size,
      r2Key,
      isDownloadable ? 1 : 0
    ).run();
    
    return c.json<ApiResponse>({
      success: true,
      data: {
        id: result.meta.last_row_id,
        file_name: file.name,
        r2_key: r2Key,
        file_size: file.size
      },
      message: 'File uploaded successfully'
    });
  } catch (error) {
    console.error('Upload error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to upload file' }, 500);
  }
});

/**
 * GET /api/admin/files/lesson/:lessonId
 * Get all files for a lesson
 */
files.get('/lesson/:lessonId', async (c: AuthContext) => {
  try {
    const lessonId = parseInt(c.req.param('lessonId'));
    
    const result = await c.env.DB.prepare(
      'SELECT * FROM lesson_materials WHERE lesson_id = ? ORDER BY uploaded_at DESC'
    ).bind(lessonId).all();
    
    return c.json<ApiResponse>({
      success: true,
      data: { files: result.results || [] }
    });
  } catch (error) {
    console.error('Get files error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch files' }, 500);
  }
});

/**
 * GET /api/admin/files/all
 * Get all uploaded files
 */
files.get('/all', async (c: AuthContext) => {
  try {
    const result = await c.env.DB.prepare(`
      SELECT lm.*, l.title as lesson_title, l.lesson_number
      FROM lesson_materials lm
      LEFT JOIN lessons l ON lm.lesson_id = l.id
      ORDER BY lm.uploaded_at DESC
    `).all();
    
    return c.json<ApiResponse>({
      success: true,
      data: { files: result.results || [] }
    });
  } catch (error) {
    console.error('Get all files error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch files' }, 500);
  }
});

/**
 * DELETE /api/admin/files/:id
 * Delete file from R2 and database
 */
files.delete('/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    // Get file info
    const file = await c.env.DB.prepare(
      'SELECT * FROM lesson_materials WHERE id = ?'
    ).bind(id).first<any>();
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'File not found' }, 404);
    }
    
    // Delete from R2
    await c.env.R2.delete(file.r2_key);
    
    // Delete from database
    await c.env.DB.prepare('DELETE FROM lesson_materials WHERE id = ?').bind(id).run();
    
    return c.json<ApiResponse>({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Delete file error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to delete file' }, 500);
  }
});

/**
 * PUT /api/admin/files/:id
 * Update file metadata
 */
files.put('/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const { is_downloadable, file_name } = await c.req.json();
    
    await c.env.DB.prepare(`
      UPDATE lesson_materials 
      SET is_downloadable = ?, file_name = ?
      WHERE id = ?
    `).bind(is_downloadable ? 1 : 0, file_name, id).run();
    
    return c.json<ApiResponse>({
      success: true,
      message: 'File updated successfully'
    });
  } catch (error) {
    console.error('Update file error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to update file' }, 500);
  }
});

export default files;
