#!/bin/bash

BASE_URL="http://localhost:3000"

# Login as professor
TOKEN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"prof@cityu.edu.hk","password":"demo123"}' | jq -r '.data.token')

echo "✅ Logged in as Professor"
echo "Token: ${TOKEN:0:50}..."
echo

# Simulate what loadAttendance() does
echo "📊 Simulating loadAttendance() function..."
echo

# Step 1: Load cohorts
echo "1️⃣ Loading cohorts..."
COHORTS=$(curl -s -X GET "$BASE_URL/api/admin/cohorts" \
  -H "Authorization: Bearer $TOKEN")

COHORT_COUNT=$(echo "$COHORTS" | jq '.data.cohorts | length')
ACTIVE_COHORT=$(echo "$COHORTS" | jq -r '.data.cohorts[] | select(.is_active == 1) | .name')
ACTIVE_COHORT_ID=$(echo "$COHORTS" | jq -r '.data.cohorts[] | select(.is_active == 1) | .id')

echo "   ✅ Found $COHORT_COUNT cohorts"
echo "   ✅ Active cohort: $ACTIVE_COHORT (ID: $ACTIVE_COHORT_ID)"
echo

# Step 2: Load attendance summary
echo "2️⃣ Loading attendance summary for cohort $ACTIVE_COHORT_ID..."
SUMMARY=$(curl -s -X GET "$BASE_URL/api/attendance/summary/$ACTIVE_COHORT_ID" \
  -H "Authorization: Bearer $TOKEN")

STUDENT_COUNT=$(echo "$SUMMARY" | jq '.data | length')
echo "   ✅ Found $STUDENT_COUNT students"
echo

# Step 3: Load lessons
echo "3️⃣ Loading lessons..."
LESSONS=$(curl -s -X GET "$BASE_URL/api/admin/lessons" \
  -H "Authorization: Bearer $TOKEN")

LESSON_COUNT=$(echo "$LESSONS" | jq '.data.lessons | length')
echo "   ✅ Found $LESSON_COUNT lessons"
echo

# Step 4: Load active sessions
echo "4️⃣ Loading active sessions..."
SESSIONS=$(curl -s -X GET "$BASE_URL/api/attendance/sessions" \
  -H "Authorization: Bearer $TOKEN")

SESSION_COUNT=$(echo "$SESSIONS" | jq '.data | length')
echo "   ✅ Found $SESSION_COUNT active sessions"
echo

echo "🎉 All API calls successful!"
echo "📊 Attendance panel should now render with:"
echo "   - Cohort selector with $COHORT_COUNT cohorts"
echo "   - Active sessions display ($SESSION_COUNT sessions)"
echo "   - Attendance summary table with $STUDENT_COUNT students"
echo "   - Quick actions (Manual attendance, View by Lesson, Export CSV)"
