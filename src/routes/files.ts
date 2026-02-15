import { Hono } from 'hono';
import type { ApiResponse } from '../types';
import { requireAuth, requireProfessor } from '../middleware/auth';
import type { AuthContext } from '../middleware/auth';
import { query, queryOne, execute } from '../utils/pg';

const files = new Hono();

files.use('/*', requireAuth);
files.use('/*', requireProfessor);

files.post('/upload', async (c: AuthContext) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    const lessonId = formData.get('lesson_id') as string;
    const isDownloadable = formData.get('is_downloadable') === 'true';
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'No file provided' }, 400);
    }
    
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    
    const result = await execute(`
      INSERT INTO lesson_materials (lesson_id, file_name, file_type, file_size, is_downloadable, file_data)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [
      lessonId ? parseInt(lessonId) : null,
      file.name,
      file.type,
      fileBuffer.length,
      isDownloadable ? true : false,
      fileBuffer
    ]);
    
    return c.json<ApiResponse>({
      success: true,
      data: {
        id: result.insertedId,
        file_name: file.name,
        file_size: fileBuffer.length
      },
      message: 'File uploaded successfully'
    });
  } catch (error) {
    console.error('Upload error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to upload file' }, 500);
  }
});

files.get('/lesson/:lessonId', async (c: AuthContext) => {
  try {
    const lessonId = parseInt(c.req.param('lessonId'));
    
    const result = await query(
      'SELECT id, lesson_id, file_name, file_type, file_size, r2_key, local_path, is_downloadable, uploaded_at FROM lesson_materials WHERE lesson_id = $1 ORDER BY uploaded_at DESC',
      [lessonId]
    );
    
    return c.json<ApiResponse>({
      success: true,
      data: { files: result || [] }
    });
  } catch (error) {
    console.error('Get files error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch files' }, 500);
  }
});

files.get('/all', async (c: AuthContext) => {
  try {
    const result = await query(`
      SELECT lm.id, lm.lesson_id, lm.file_name, lm.file_type, lm.file_size, lm.r2_key, lm.local_path, lm.is_downloadable, lm.uploaded_at, l.title as lesson_title, l.lesson_number
      FROM lesson_materials lm
      LEFT JOIN lessons l ON lm.lesson_id = l.id
      ORDER BY lm.uploaded_at DESC
    `);
    
    return c.json<ApiResponse>({
      success: true,
      data: { files: result || [] }
    });
  } catch (error) {
    console.error('Get all files error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to fetch files' }, 500);
  }
});

files.delete('/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    
    const file = await queryOne<any>(
      'SELECT * FROM lesson_materials WHERE id = $1',
      [id]
    );
    
    if (!file) {
      return c.json<ApiResponse>({ success: false, error: 'File not found' }, 404);
    }
    
    await execute('DELETE FROM lesson_materials WHERE id = $1', [id]);
    
    return c.json<ApiResponse>({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Delete file error:', error);
    return c.json<ApiResponse>({ success: false, error: 'Failed to delete file' }, 500);
  }
});

files.put('/:id', async (c: AuthContext) => {
  try {
    const id = parseInt(c.req.param('id'));
    const body = await c.req.json();
    const { is_downloadable, file_name } = body;
    
    if (file_name !== undefined) {
      await execute(`
        UPDATE lesson_materials 
        SET is_downloadable = $1, file_name = $2
        WHERE id = $3
      `, [is_downloadable ? true : false, file_name, id]);
    } else {
      await execute(`
        UPDATE lesson_materials 
        SET is_downloadable = $1
        WHERE id = $2
      `, [is_downloadable ? true : false, id]);
    }
    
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
