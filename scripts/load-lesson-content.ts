import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

async function loadLessonContent() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    const lessonsDir = path.join(process.cwd(), 'src/data/lessons');
    
    if (!fs.existsSync(lessonsDir)) {
      console.log('No lesson content directory found, skipping...');
      return;
    }

    const files = fs.readdirSync(lessonsDir);
    
    for (const file of files) {
      const match = file.match(/lesson(\d+)_content\.html/);
      if (match) {
        const lessonNumber = parseInt(match[1], 10);
        const content = fs.readFileSync(path.join(lessonsDir, file), 'utf-8').trim();
        
        if (content) {
          await pool.query(
            'UPDATE lessons SET content_html = $1 WHERE lesson_number = $2',
            [content, lessonNumber]
          );
          console.log(`Loaded content for Lesson ${lessonNumber}`);
        }
      }
    }
    
    console.log('Lesson content loading complete!');
  } catch (error) {
    console.error('Error loading lesson content:', error);
  } finally {
    await pool.end();
  }
}

loadLessonContent();
