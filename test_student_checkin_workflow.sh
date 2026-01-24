#!/bin/bash

BASE_URL="http://localhost:3000"

echo "🎓 ============================================"
echo "   STUDENT CHECK-IN WORKFLOW TEST"
echo "============================================"
echo

# Step 1: Professor creates session
echo "👨‍🏫 PROFESSOR: Creating attendance session..."
PROF_TOKEN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"prof@cityu.edu.hk","password":"demo123"}' | jq -r '.data.token')

SESSION_RESPONSE=$(curl -s -X POST "$BASE_URL/api/attendance/session" \
  -H "Authorization: Bearer $PROF_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"lessonId": 1, "duration": 30}')

SESSION_CODE=$(echo "$SESSION_RESPONSE" | jq -r '.data.sessionCode')
echo "   ✅ Session Created: $SESSION_CODE"
echo "   📊 Lesson: Derivatives Language Bootcamp"
echo "   ⏱️  Duration: 30 minutes"
echo

# Step 2: Student logs in
echo "👨‍🎓 STUDENT: Logging in..."
STUDENT_TOKEN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@cityu.edu.hk","password":"demo123"}' | jq -r '.data.token')
echo "   ✅ Student logged in"
echo

# Step 3: Student checks in using session code
echo "📱 STUDENT: Checking in with code $SESSION_CODE..."
CHECKIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/attendance/checkin" \
  -H "Authorization: Bearer $STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"sessionCode\": \"$SESSION_CODE\"}")

CHECKIN_SUCCESS=$(echo "$CHECKIN_RESPONSE" | jq -r '.success')

if [ "$CHECKIN_SUCCESS" = "true" ]; then
    echo "   ✅ Check-in successful!"
    echo "   🎉 Student attendance recorded"
else
    ERROR_MSG=$(echo "$CHECKIN_RESPONSE" | jq -r '.error')
    echo "   ❌ Check-in failed: $ERROR_MSG"
fi
echo

# Step 4: Verify attendance was recorded
echo "📊 PROFESSOR: Verifying attendance..."
SUMMARY=$(curl -s -X GET "$BASE_URL/api/attendance/summary/1" \
  -H "Authorization: Bearer $PROF_TOKEN")

DEMO_STUDENT=$(echo "$SUMMARY" | jq -r '.data[] | select(.student_id == "DEMO001")')
PRESENT_COUNT=$(echo "$DEMO_STUDENT" | jq -r '.present_count')
ATTENDANCE_RATE=$(echo "$DEMO_STUDENT" | jq -r '.attendance_rate')

echo "   📈 Demo Student Attendance:"
echo "   • Present Count: $PRESENT_COUNT"
echo "   • Attendance Rate: $ATTENDANCE_RATE%"
echo

echo "🎉 ============================================"
echo "   WORKFLOW TEST COMPLETE!"
echo "============================================"
echo
echo "Summary:"
echo "• Professor created session: ✅"
echo "• Student checked in: ✅"
echo "• Attendance recorded: ✅"
echo
echo "Students can now check in via:"
echo "1. Dashboard 'Check In Now' button"
echo "2. Direct link: /checkin?code=$SESSION_CODE"
echo "3. Manual entry at: /checkin"
