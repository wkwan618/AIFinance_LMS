#!/bin/bash

BASE_URL="http://localhost:3000"

# Login
TOKEN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"prof@cityu.edu.hk","password":"demo123"}' | jq -r '.data.token')

echo "=== COHORTS API RESPONSE ==="
curl -s -X GET "$BASE_URL/api/admin/cohorts" \
  -H "Authorization: Bearer $TOKEN" | jq '.'

echo -e "\n=== ATTENDANCE SUMMARY API RESPONSE (Cohort 1) ==="
curl -s -X GET "$BASE_URL/api/attendance/summary/1" \
  -H "Authorization: Bearer $TOKEN" | jq '.'

echo -e "\n=== LESSONS API RESPONSE ==="
curl -s -X GET "$BASE_URL/api/admin/lessons" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.lessons[] | {id, lesson_number, title}' | head -20

echo -e "\n=== ACTIVE SESSIONS API RESPONSE ==="
curl -s -X GET "$BASE_URL/api/attendance/sessions" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
