#!/bin/bash

echo "========================================="
echo "Registering Demo Accounts"
echo "========================================="
echo ""

# Register student account
echo "1. Registering STUDENT account..."
echo "   Email: demo@cityu.edu.hk"
echo "   Password: demo123"
echo ""
curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"demo@cityu.edu.hk",
    "password":"demo123",
    "fullName":"Demo Student",
    "studentId":"DEMO001"
  }' | jq '.'

echo ""
echo "2. Registering PROFESSOR account..."
echo "   Email: prof@cityu.edu.hk"
echo "   Password: demo123"
echo ""
curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"prof@cityu.edu.hk",
    "password":"demo123",
    "fullName":"Demo Professor",
    "studentId":"PROF001"
  }' | jq '.'

echo ""
echo "3. Updating professor role in database..."
npx wrangler d1 execute finance-lms-production --local \
  --command="UPDATE users SET role = 'professor' WHERE email = 'prof@cityu.edu.hk'" 2>&1 | grep -A5 "Executing"

echo ""
echo "========================================="
echo "Demo accounts created!"
echo "========================================="
echo ""
echo "STUDENT LOGIN:"
echo "  Email: demo@cityu.edu.hk"
echo "  Password: demo123"
echo ""
echo "PROFESSOR LOGIN:"
echo "  Email: prof@cityu.edu.hk"
echo "  Password: demo123"
echo ""
echo "Try logging in at: https://3000-i51450ba10eakqbcmws6t-6532622b.e2b.dev"
echo "========================================="

