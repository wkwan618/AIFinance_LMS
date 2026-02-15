import { Hono } from 'hono';
import type { ApiResponse } from '../types';
import { query, queryOne } from '../utils/pg';

const download = new Hono();

// Lesson materials are public - access controlled by is_downloadable flag

download.get('/download/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    const file = await queryOne<any>(
      'SELECT id, file_name, file_type, file_size, is_downloadable, file_data FROM lesson_materials WHERE id = $1',
      [id]
    );
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'File not found' }, 404);
    }
    
    if (!file.is_downloadable) {
      return c.json<ApiResponse>({ success: false, error: 'This file is not available for download yet' }, 403);
    }
    
    if (!file.file_data) {
      return c.json<ApiResponse>({ success: false, error: 'File data not available' }, 404);
    }
    
    const fileName = file.file_name || 'download';
    
    return new Response(file.file_data, {
      headers: {
        'Content-Type': file.file_type || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': String(file.file_data.length)
      }
    });
  } catch (error) {
    console.error('Download error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to download file' }, 500);
  }
});

download.get('/view/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    const file = await queryOne<any>(
      'SELECT id, file_name, file_type, file_data FROM lesson_materials WHERE id = $1',
      [id]
    );
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'File not found' }, 404);
    }
    
    if (!file.file_data) {
      return c.json<ApiResponse>({ success: false, error: 'File data not available' }, 404);
    }
    
    return new Response(file.file_data, {
      headers: {
        'Content-Type': file.file_type || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${file.file_name || 'file'}"`,
        'Content-Length': String(file.file_data.length)
      }
    });
  } catch (error) {
    console.error('View error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to view file' }, 500);
  }
});

download.get('/lesson/:lessonId', async (c) => {
  try {
    const lessonId = parseInt(c.req.param('lessonId'));
    
    const result = await query(`
      SELECT id, lesson_id, file_name, file_type, file_size, is_downloadable, uploaded_at
      FROM lesson_materials 
      WHERE lesson_id = $1 AND is_downloadable = true
      ORDER BY uploaded_at DESC
    `, [lessonId]);
    
    return c.json<ApiResponse>({
      success: true,
      data: { files: result || [] }
    });
  } catch (error) {
    console.error('Get lesson files error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch files' }, 500);
  }
});

export default download;
