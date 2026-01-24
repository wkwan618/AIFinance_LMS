#!/bin/bash

BASE_URL="http://localhost:3000"

echo "=========================================="
echo "🧪 ATTENDANCE SYSTEM TEST"
echo "=========================================="

# Test 1: Login as professor
echo -e "\n📝 TEST 1: Professor Login"
echo "----------------------------------------"
PROF_RESPONSE=$(curl -s -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"prof@cityu.edu.hk","password":"demo123"}')

echo "$PROF_RESPONSE" | jq '.'
PROF_TOKEN=$(echo "$PROF_RESPONSE" | jq -r '.data.token')

if [ "$PROF_TOKEN" != "null" ] && [ -n "$PROF_TOKEN" ]; then
    echo "✅ Professor login successful"
else
    echo "❌ Professor login failed"
    exit 1
fi

# Test 2: Create attendance session
echo -e "\n📝 TEST 2: Create Attendance Session"
echo "----------------------------------------"
SESSION_RESPONSE=$(curl -s -X POST $BASE_URL/api/attendance/session \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PROF_TOKEN" \
  -d '{"lessonId":1,"duration":30}')

echo "$SESSION_RESPONSE" | jq '.'
SESSION_CODE=$(echo "$SESSION_RESPONSE" | jq -r '.data.sessionCode')

if [ "$SESSION_CODE" != "null" ] && [ -n "$SESSION_CODE" ]; then
    echo "✅ Session created successfully"
    echo "📱 Session Code: $SESSION_CODE"
else
    echo "❌ Session creation failed"
    exit 1
fi

# Test 3: Login as student
echo -e "\n📝 TEST 3: Student Login"
echo "----------------------------------------"
STUDENT_RESPONSE=$(curl -s -X POST $BASE_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@cityu.edu.hk","password":"demo123"}')

echo "$STUDENT_RESPONSE" | jq '.'
STUDENT_TOKEN=$(echo "$STUDENT_RESPONSE" | jq -r '.data.token')

if [ "$STUDENT_TOKEN" != "null" ] && [ -n "$STUDENT_TOKEN" ]; then
    echo "✅ Student login successful"
else
    echo "❌ Student login failed"
    exit 1
fi

# Test 4: Student check-in
echo -e "\n📝 TEST 4: Student Check-In"
echo "----------------------------------------"
CHECKIN_RESPONSE=$(curl -s -X POST $BASE_URL/api/attendance/checkin \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $STUDENT_TOKEN" \
  -d "{\"sessionCode\":\"$SESSION_CODE\"}")

echo "$CHECKIN_RESPONSE" | jq '.'

if echo "$CHECKIN_RESPONSE" | jq -e '.success' > /dev/null; then
    echo "✅ Student check-in successful"
else
    echo "❌ Student check-in failed"
fi

# Test 5: Get active sessions
echo -e "\n📝 TEST 5: Get Active Sessions"
echo "----------------------------------------"
SESSIONS=$(curl -s $BASE_URL/api/attendance/sessions \
  -H "Authorization: Bearer $PROF_TOKEN")

echo "$SESSIONS" | jq '.data[] | {code: .session_code, lesson: .lesson_title, expires: .expires_at}'

# Test 6: Get attendance summary
echo -e "\n📝 TEST 6: Attendance Summary"
echo "----------------------------------------"
SUMMARY=$(curl -s $BASE_URL/api/attendance/summary/1 \
  -H "Authorization: Bearer $PROF_TOKEN")

echo "$SUMMARY" | jq '.data[] | {name: .full_name, present: .present_count, absent: .absent_count, rate: .attendance_rate}'

# Test 7: Manual attendance
echo -e "\n📝 TEST 7: Manual Attendance Recording"
echo "----------------------------------------"
MANUAL_RESPONSE=$(curl -s -X POST $BASE_URL/api/attendance/manual \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PROF_TOKEN" \
  -d '[{"studentId":1,"lessonId":2,"status":"present","notes":"Test manual attendance"}]')

echo "$MANUAL_RESPONSE" | jq '.'

if echo "$MANUAL_RESPONSE" | jq -e '.success' > /dev/null; then
    echo "✅ Manual attendance successful"
else
    echo "❌ Manual attendance failed"
fi

echo -e "\n=========================================="
echo "✅ ALL TESTS COMPLETED"
echo "=========================================="
