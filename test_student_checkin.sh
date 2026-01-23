#!/bin/bash

# Register a new student
echo "=== Register New Test Student ==="
REG_RESULT=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"teststudent@cityu.edu.hk",
    "password":"test123",
    "fullName":"Test Student",
    "studentId":"S999"
  }')

echo "$REG_RESULT" | jq '.'
STUDENT_TOKEN=$(echo "$REG_RESULT" | jq -r '.data.token')

# Student checks in for Lesson 1 (without session code first)
echo -e "\n=== Student Check-In (No Session Code) ==="
curl -s -X POST http://localhost:3000/api/attendance/checkin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $STUDENT_TOKEN" \
  -d '{"lessonId":1}' | jq '.'

# Check student's attendance
echo -e "\n=== Student's Attendance Records ==="
STUDENT_ID=$(echo "$REG_RESULT" | jq -r '.data.user.id')
curl -s "http://localhost:3000/api/attendance/student/$STUDENT_ID" \
  -H "Authorization: Bearer $STUDENT_TOKEN" | jq '.data[] | {date: .attendance_date, lesson: .lesson_number, status: .status}'

