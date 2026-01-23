#!/bin/bash

# Login as professor
echo "=== Login as Professor ==="
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"professor.admin@cityu.edu.hk","password":"prof123"}' | jq -r '.data.token')

echo "Token obtained: ${TOKEN:0:20}..."

# Create attendance session for Lesson 1 (30 minutes)
echo -e "\n=== Creating Attendance Session for Lesson 1 ==="
SESSION=$(curl -s -X POST http://localhost:3000/api/attendance/session \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"lessonId":1,"duration":30}')

echo "$SESSION" | jq '.'

# Get active sessions
echo -e "\n=== Active Sessions ==="
curl -s http://localhost:3000/api/attendance/sessions \
  -H "Authorization: Bearer $TOKEN" | jq '.data[]'

# Get attendance summary for cohort 1
echo -e "\n=== Attendance Summary (Cohort 1) ==="
curl -s http://localhost:3000/api/attendance/summary/1 \
  -H "Authorization: Bearer $TOKEN" | jq '.data[] | {name: .full_name, present: .present_count, absent: .absent_count, rate: .attendance_rate}'

