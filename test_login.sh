#!/bin/bash

echo "========================================="
echo "Testing Login Credentials"
echo "========================================="
echo ""

# Test student login
echo "1. Testing STUDENT login:"
echo "   Email: demo@cityu.edu.hk"
echo "   Password: demo123"
echo ""
RESULT=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@cityu.edu.hk","password":"demo123"}')

echo "$RESULT" | jq '.'
echo ""

# Test professor login
echo "2. Testing PROFESSOR login:"
echo "   Email: prof@cityu.edu.hk"
echo "   Password: demo123"
echo ""
RESULT2=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"prof@cityu.edu.hk","password":"demo123"}')

echo "$RESULT2" | jq '.'
echo ""

echo "========================================="
echo "If you see success:true above, login works!"
echo "========================================="

