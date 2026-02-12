import { Hono } from 'hono';
import type { ApiResponse } from '../types';
import { query, queryOne } from '../utils/pg';
import * as fs from 'fs';
import * as path from 'path';

const download = new Hono();

// Lesson materials are public - access controlled by is_downloadable flag

download.get('/download/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    const file = await queryOne<any>(
      'SELECT * FROM lesson_materials WHERE id = $1',
      [id]
    );
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'File not found' }, 404);
    }
    
    if (!file.is_downloadable) {
      return c.json<ApiResponse>({ success: false, error: 'This file is not available for download yet' }, 403);
    }
    
    if (file.local_path) {
      const filePath = path.resolve(file.local_path);
      if (fs.existsSync(filePath)) {
        const fileBuffer = fs.readFileSync(filePath);
        const ext = file.local_path ? path.extname(file.local_path) : '';
        const fileName = file.file_name.includes('.') ? file.file_name : `${file.file_name}${ext || '.txt'}`;
        
        return new Response(fileBuffer, {
          headers: {
            'Content-Type': file.file_type || 'application/octet-stream',
            'Content-Disposition': `attachment; filename="${fileName}"`,
            'Content-Length': String(fileBuffer.length)
          }
        });
      }
    }
    
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'File not found on server' 
    }, 404);
  } catch (error) {
    console.error('Download error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to download file' }, 500);
  }
});

download.get('/view/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    const file = await queryOne<any>(
      'SELECT * FROM lesson_materials WHERE id = $1',
      [id]
    );
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'File not found' }, 404);
    }
    
    return c.json<ApiResponse>({ 
      success: false, 
      error: 'R2 storage not available in this environment' 
    }, 501);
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
