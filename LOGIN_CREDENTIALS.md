# 🔐 Login Credentials for Finance Course LMS

## 🌐 Access URL
**Live URL**: https://3000-i51450ba10eakqbcmws6t-6532622b.e2b.dev

---

## 👨‍🎓 Student Account

**Email**: `demo@cityu.edu.hk`  
**Password**: `demo123`

**What you can do:**
- View all 23 course lessons
- Check in for attendance
- View personal attendance history
- See upcoming assignments
- Submit homework/labs (when implemented)
- View feedback from professor

**How to use:**
1. Go to the URL above
2. Enter email and password
3. Click "Login"
4. You'll see the student dashboard

---

## 👨‍🏫 Professor Account

**Email**: `prof@cityu.edu.hk`  
**Password**: `demo123`

**What you can do:**
- Access Admin Panel at `/admin`
- Manage all lessons (create, edit, delete, publish)
- Create and manage assignments
- Take attendance (manual or session codes)
- View attendance reports and analytics
- Export attendance to CSV
- Manage students and cohorts
- Upload lecture materials

**How to use:**
1. Go to the URL above
2. Enter email and password
3. Click "Login"
4. Click "Admin Panel" link in dashboard
5. Use the tabs: Lessons, Assignments, Students, Cohorts, Attendance

---

## 🎯 Quick Tests

### Test Student Check-In:
1. Login as **professor** (prof@cityu.edu.hk / demo123)
2. Go to Admin Panel → Attendance tab
3. Click "New Session"
4. Select "Lesson 1" and click "Create Session"
5. Note the 6-digit session code
6. Open new incognito/private window
7. Go to: `/checkin?code=YOUR_CODE`
8. Login as **student** (demo@cityu.edu.hk / demo123)
9. Click "Check In"
10. Go back to professor view and see the attendance recorded!

### Test Manual Attendance:
1. Login as **professor**
2. Admin Panel → Attendance → "Take Attendance Manually"
3. Select a lesson
4. Mark students present/absent
5. Click "Save Attendance"
6. View the attendance summary

### Test Attendance Reports:
1. Login as **professor**
2. Admin Panel → Attendance tab
3. See the summary table with all students
4. Click "View by Lesson" to see specific lesson attendance
5. Click "Export to CSV" to download data

---

## 🆕 Want to Create Your Own Account?

### Register New Student:
1. Go to the login page
2. Click "Register" tab
3. Fill in:
   - Full Name
   - Student ID (optional)
   - Email (use @cityu.edu.hk)
   - Password
4. Click "Register"
5. You're automatically enrolled in the active cohort!

### Make Someone a Professor:
After registering, run this command in the database:
```bash
npx wrangler d1 execute finance-lms-production --local \
  --command="UPDATE users SET role = 'professor' WHERE email = 'your.email@cityu.edu.hk'"
```

---

## 🐛 Troubleshooting

**Can't login?**
- Make sure you're using the exact credentials above
- Password is case-sensitive: `demo123` (all lowercase)
- Try clearing browser cache/cookies
- Try incognito/private browsing mode

**Service not responding?**
- Check if service is running: `pm2 list`
- Restart if needed: `pm2 restart finance-lms`
- Check logs: `pm2 logs finance-lms --nostream`

**Database issues?**
- Reset database: `npm run db:reset`
- Re-register accounts using the script: `./register_demo.sh`

---

## 📱 Mobile Access

The system is fully responsive! You can:
- Login from your phone
- Check in to class on mobile
- View lessons on tablet
- All features work on any device

---

## 🔒 Security Note

These are **demo credentials** for testing. In production:
- Use strong, unique passwords
- Enable 2FA if available
- Change default passwords
- Use proper authentication service (Auth0, Clerk, etc.)

---

**Need help?** Check the README.md and ATTENDANCE_GUIDE.md for detailed documentation!

