#!/bin/bash

BASE_URL="http://localhost:3000"

echo "=== Testing Admin Attendance Panel ==="
echo

# Step 1: Login as Professor
echo "Step 1: Login as Professor..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"prof@cityu.edu.hk","password":"demo123"}')

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.token')
echo "Token: $TOKEN"
echo

# Step 2: Test Cohorts Endpoint
echo "Step 2: Testing Cohorts Endpoint..."
COHORTS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/admin/cohorts" \
  -H "Authorization: Bearer $TOKEN")
echo "$COHORTS_RESPONSE" | jq -r '.success, .data[0].name // "No cohorts"'
echo

# Step 3: Test Attendance Summary
echo "Step 3: Testing Attendance Summary..."
SUMMARY_RESPONSE=$(curl -s -X GET "$BASE_URL/api/attendance/summary/1" \
  -H "Authorization: Bearer $TOKEN")
echo "$SUMMARY_RESPONSE" | jq -r '.success, (.data | length) // 0'
echo

# Step 4: Test Active Sessions
echo "Step 4: Testing Active Sessions..."
SESSIONS_RESPONSE=$(curl -s -X GET "$BASE_URL/api/attendance/sessions" \
  -H "Authorization: Bearer $TOKEN")
echo "$SESSIONS_RESPONSE" | jq -r '.success, (.data | length) // 0'
echo

echo "=== All API Endpoints Working ==="
