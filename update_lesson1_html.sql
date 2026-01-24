UPDATE lessons
SET content_html = (SELECT content FROM (SELECT readfile('lesson1_content.html') AS content))
WHERE lesson_number = 1;
