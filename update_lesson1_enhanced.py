import sqlite3
import sys

# Read the HTML content
with open('lesson1_content_with_diagrams.html', 'r', encoding='utf-8') as f:
    html_content = f.read()

# Connect to the database
db_path = '.wrangler/state/v3/d1/miniflare-D1DatabaseObject/cd45cc5264daa1c125545b5b4c0756df95d8b6ac5900ecf52323d90f61a47f2d.sqlite'
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Update Lesson 1 with enhanced HTML content
cursor.execute("""
UPDATE lessons 
SET content_html = ?, updated_at = datetime('now')
WHERE lesson_number = 1
""", (html_content,))

conn.commit()

# Verify the update
cursor.execute("SELECT id, title, length(content_html) FROM lessons WHERE lesson_number = 1")
row = cursor.fetchone()
print(f"✅ Updated Lesson {row[0]}: {row[1]}")
print(f"   HTML Content Size: {row[2]} characters")
print(f"   Includes visual payoff diagrams for:")
print(f"   - Long Call & Long Put (Hockey Stick)")
print(f"   - Bull Call Spread")
print(f"   - Bear Put Spread")

conn.close()
