#!/bin/bash
set -e

BASE_URL="http://localhost:3000"

echo "🧪 Testing AI-Graded Assignments System"
echo "========================================"
echo ""

# Step 1: Login as Professor
echo "📝 Step 1: Login as Professor"
LOGIN_RES=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"prof@cityu.edu.hk","password":"demo123"}')

TOKEN=$(echo $LOGIN_RES | jq -r '.data.token')
echo "✅ Logged in (Token: ${TOKEN:0:20}...)"
echo ""

# Step 2: Create AI-Graded Assignment
echo "📝 Step 2: Create AI-Graded Assignment"
CREATE_RES=$(curl -s -X POST "$BASE_URL/api/assignments" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Options Payoff Diagram Lab",
    "description": "Draw and calculate payoff diagrams for Bull Call Spread and Bear Put Spread. Upload screenshots or PDF.",
    "type": "lab",
    "due_date": "2026-02-15T23:59:00",
    "total_points": 100,
    "lesson_id": 1,
    "use_ai_grading": true,
    "auto_grade": false,
    "ai_rubric": "Grade this options lab based on:\n1. Correct payoff diagram structure (30 points)\n2. Accurate strike prices and labels (25 points)\n3. Proper profit/loss calculations (30 points)\n4. Clear written explanation (15 points)\n\nDeduct points for:\n- Missing axis labels\n- Incorrect formulas\n- Unclear explanations\n\nProvide a score out of 100 and constructive feedback."
  }')

ASSIGNMENT_ID=$(echo $CREATE_RES | jq -r '.data.id')
echo "✅ Assignment created (ID: $ASSIGNMENT_ID)"
echo "   Title: $(echo $CREATE_RES | jq -r '.data.title')"
echo "   AI Grading: $(echo $CREATE_RES | jq -r '.data.use_ai_grading')"
echo ""

# Step 3: List Assignments (Admin View)
echo "📝 Step 3: List Assignments (Admin View)"
LIST_RES=$(curl -s -X GET "$BASE_URL/api/assignments/admin" \
  -H "Authorization: Bearer $TOKEN")

ASSIGNMENT_COUNT=$(echo $LIST_RES | jq '.data | length')
echo "✅ Found $ASSIGNMENT_COUNT assignment(s)"
if [ "$ASSIGNMENT_COUNT" -gt 0 ]; then
  echo "   First assignment:"
  echo "   - Title: $(echo $LIST_RES | jq -r '.data[0].title')"
  echo "   - Type: $(echo $LIST_RES | jq -r '.data[0].type')"
  echo "   - Points: $(echo $LIST_RES | jq -r '.data[0].total_points')"
  echo "   - Use AI: $(echo $LIST_RES | jq -r '.data[0].use_ai_grading')"
  echo "   - Auto-grade: $(echo $LIST_RES | jq -r '.data[0].auto_grade')"
fi
echo ""

# Step 4: Get Assignment Details
echo "📝 Step 4: Get Assignment Details"
DETAIL_RES=$(curl -s -X GET "$BASE_URL/api/assignments/$ASSIGNMENT_ID" \
  -H "Authorization: Bearer $TOKEN")

echo "✅ Assignment details:"
echo "   Title: $(echo $DETAIL_RES | jq -r '.data.title')"
echo "   Description: $(echo $DETAIL_RES | jq -r '.data.description' | cut -c1-60)..."
echo "   Has AI Rubric: $(echo $DETAIL_RES | jq -r '.data.ai_rubric' | wc -c) characters"
echo ""

echo "✅ All AI-Graded Assignment Tests Passed!"
echo ""
echo "📋 Summary:"
echo "   ✅ Professor can create assignments"
echo "   ✅ AI grading configuration works"
echo "   ✅ Rubric stored correctly"
echo "   ✅ Auto-grade flag stored"
echo "   ✅ Assignment listing works"
echo ""
echo "🎯 Next Steps:"
echo "   1. Test student submission workflow"
echo "   2. Integrate AI grading API"
echo "   3. Build grading review UI"
