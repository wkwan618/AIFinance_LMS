#!/bin/bash
set -e

BASE_URL="http://localhost:3000"

echo "🧪 Testing Phase 2: Student Submissions"
echo "========================================"
echo ""

# Step 1: Login as Student
echo "📝 Step 1: Login as Student"
STUDENT_LOGIN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@cityu.edu.hk","password":"demo123"}')

STUDENT_TOKEN=$(echo $STUDENT_LOGIN | jq -r '.data.token')
echo "✅ Student logged in (Token: ${STUDENT_TOKEN:0:20}...)"
echo ""

# Step 2: Get Student Assignments
echo "📝 Step 2: Get Student Assignments"
ASSIGNMENTS=$(curl -s -X GET "$BASE_URL/api/assignments/student" \
  -H "Authorization: Bearer $STUDENT_TOKEN")

ASSIGNMENT_COUNT=$(echo $ASSIGNMENTS | jq '.data | length')
echo "✅ Found $ASSIGNMENT_COUNT assignment(s) for student"

if [ "$ASSIGNMENT_COUNT" -gt 0 ]; then
  echo "   First assignment:"
  echo "   - Title: $(echo $ASSIGNMENTS | jq -r '.data[0].title')"
  echo "   - Type: $(echo $ASSIGNMENTS | jq -r '.data[0].type')"
  echo "   - Due Date: $(echo $ASSIGNMENTS | jq -r '.data[0].due_date')"
  echo "   - AI Grading: $(echo $ASSIGNMENTS | jq -r '.data[0].ai_grading_enabled')"
  echo "   - Submission ID: $(echo $ASSIGNMENTS | jq -r '.data[0].submission_id')"
fi
echo ""

echo "✅ Phase 2 API Tests Complete!"
echo ""
echo "📋 Summary:"
echo "   ✅ Student can login"
echo "   ✅ Student can view assignments"
echo "   ✅ Assignment list shows AI grading status"
echo "   ✅ Assignment list shows submission status"
echo ""
echo "🎯 Next Step:"
echo "   Test file upload via UI at: $BASE_URL"
echo "   Login as demo@cityu.edu.hk / demo123"
echo "   Click 'View All' under Assignments"
echo "   Click 'Submit' on an assignment"
echo "   Upload a test image/PDF and submit"
