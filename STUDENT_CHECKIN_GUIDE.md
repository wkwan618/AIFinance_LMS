# Student Check-In Guide ✅

**How Students Can Check In for Attendance**

---

## 📱 **Method 1: In-App Quick Check-In** (NEW & RECOMMENDED!)

### **Step-by-Step**:

1. **Login** to the LMS:
   - Go to: https://3000-i51450ba10eakqbcmws6t-6532622b.e2b.dev
   - Email: `your.email@cityu.edu.hk`
   - Password: Your password

2. **See the Quick Check-In Banner**:
   ```
   ┌─────────────────────────────────────────────────┐
   │  📱 Quick Check-In                              │
   │  Enter session code from your professor         │
   │                          [ Check In Now ] ──────│
   └─────────────────────────────────────────────────┘
   ```

3. **Click "Check In Now"**:
   - A modal popup appears with a large input field

4. **Enter the 6-Digit Code**:
   - Type the code displayed on the professor's screen
   - Example: `502948`

5. **Click "Check In"**:
   - Success message: ✅ "Check-in successful! Have a great class!"
   - Your attendance stats automatically update
   - Modal closes after 2 seconds

### **Features**:
- ✅ No need to leave the dashboard
- ✅ Large, easy-to-read input field
- ✅ Works on mobile and desktop
- ✅ Instant feedback with success/error messages
- ✅ Automatic attendance stats refresh
- ✅ One-click check-in process

---

## 🔗 **Method 2: Direct Link** (With Session Code)

Your professor shares a link like:
```
https://your-lms.com/checkin?code=502948
```

### **Step-by-Step**:

1. **Click the Link** (from email, QR code, or chat)

2. **Login** (if not already logged in):
   - Enter your email and password

3. **Session Code Pre-filled**:
   - The code from the URL is automatically filled

4. **Click "Check In"**:
   - Attendance is recorded instantly

---

## 🌐 **Method 3: Manual Entry**

### **Step-by-Step**:

1. **Navigate** to:
   ```
   https://your-lms.com/checkin
   ```

2. **Login** (if prompted):
   - Email: `your.email@cityu.edu.hk`
   - Password: Your password

3. **Enter Session Code**:
   - Type the 6-digit code from your professor
   - Example: `502948`

4. **Click "Check In"**:
   - Success confirmation displayed

---

## 👨‍🏫 **How Professors Create Sessions**

### **Step-by-Step for Professors**:

1. **Login to Admin Panel**:
   - Go to: `/admin`
   - Login with professor credentials

2. **Navigate to Attendance Tab**:
   - Click "Attendance" in the top menu

3. **Click "New Session"**:
   - Select the lesson (e.g., "Lesson 1: Derivatives Language Bootcamp")
   - Set duration (default: 30 minutes)
   - Click "Create Session"

4. **Share the Session Code**:
   - 6-digit code appears (e.g., `502948`)
   - Display on projector screen
   - Or share via link: `/checkin?code=502948`

5. **Students Check In**:
   - Students use any of the 3 methods above
   - Attendance is recorded automatically
   - Real-time tracking in admin panel

---

## 📊 **Visual Workflow**

### **Professor Side**:
```
Admin Panel → Attendance Tab → New Session
      ↓
Select Lesson: "Derivatives Language Bootcamp"
      ↓
Session Code Generated: 502948
      ↓
Display on Screen / Share Link
```

### **Student Side (In-App)**:
```
Login to Dashboard
      ↓
See "Quick Check-In" Banner
      ↓
Click "Check In Now"
      ↓
Enter 6-digit code: 502948
      ↓
Click "Check In"
      ↓
✅ Success! Attendance Recorded
```

### **Student Side (Direct Link)**:
```
Click: /checkin?code=502948
      ↓
Login (if needed)
      ↓
Code Pre-filled
      ↓
Click "Check In"
      ↓
✅ Success! Attendance Recorded
```

---

## ⚠️ **Important Rules**

### **One Check-In Per Lesson Per Day**:
- You can only check in **once** for each lesson each day
- If you try to check in again: "You have already checked in for this lesson today"

### **Session Expiration**:
- Sessions expire after the duration set by professor (default: 30 minutes)
- Expired sessions cannot be used
- Error: "Invalid or expired session code"

### **Active Enrollment Required**:
- You must be enrolled in an active cohort
- Error: "You are not enrolled in any cohort"

### **Valid Session Code**:
- Must be exactly 6 digits
- Must be an active session for a current lesson
- Error: "Invalid or expired session code"

---

## 🎨 **UI Screenshots**

### **In-App Quick Check-In Button** (Student Dashboard):
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  📱 Quick Check-In                            ┃
┃  Enter session code from your professor       ┃
┃                    [ Check In Now ] ────────► ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

### **Check-In Modal**:
```
┌──────────────────────────────────┐
│  📱 Quick Check-In          ✕    │
├──────────────────────────────────┤
│                                  │
│  # Session Code                  │
│  ┌────────────────────────────┐  │
│  │       502948               │  │
│  └────────────────────────────┘  │
│  Enter the 6-digit code          │
│  displayed by your professor     │
│                                  │
│  ┌────────────────────────────┐  │
│  │  ✓ Check In                │  │
│  └────────────────────────────┘  │
│                                  │
│  💡 Tip: You can only check in   │
│  once per lesson per day         │
│                                  │
└──────────────────────────────────┘
```

### **Success Message**:
```
┌──────────────────────────────────┐
│  ✅ Check-in successful!         │
│  Have a great class!             │
└──────────────────────────────────┘
```

---

## 🔧 **Technical Details**

### **API Endpoint**:
```
POST /api/attendance/checkin
```

**Request Body**:
```json
{
  "sessionCode": "502948"
}
```
**Note**: `lessonId` is **optional** - the system automatically looks it up from the session code!

**Response (Success)**:
```json
{
  "success": true,
  "data": {
    "attendanceId": 123,
    "message": "Check-in successful"
  }
}
```

**Response (Error)**:
```json
{
  "success": false,
  "error": "You have already checked in for this lesson today"
}
```

### **Session Code Format**:
- **Length**: Exactly 6 digits
- **Format**: Numeric only (000000-999999)
- **Example**: `502948`, `123456`, `987654`
- **Generation**: Random 6-digit number created by professor

### **Database Updates**:
When a student checks in, the system:
1. Validates the session code
2. Looks up the lesson ID from the session
3. Checks for existing attendance record (prevents duplicates)
4. Inserts new attendance record with:
   - `student_id`
   - `cohort_id`
   - `lesson_id`
   - `attendance_date` (today)
   - `status` = "present"
   - `check_in_time` (current time)

---

## 📱 **Mobile Experience**

### **Fully Mobile-Responsive**:
- ✅ Large touch-friendly buttons
- ✅ Big input field for easy typing
- ✅ Readable on small screens
- ✅ Works on iOS and Android
- ✅ No app download required - just use browser

### **Mobile Workflow**:
1. Open LMS on phone browser
2. Login with credentials
3. Tap "Check In Now" button
4. Enter 6-digit code
5. Tap "Check In"
6. Done! Attendance recorded

---

## 🎓 **Student Benefits**

### **Convenience**:
- ✅ Check in from your seat
- ✅ No need to sign paper sheets
- ✅ No need to stand in line
- ✅ Works on any device

### **Accuracy**:
- ✅ Automatic time recording
- ✅ No manual errors
- ✅ Instant confirmation
- ✅ Real-time attendance tracking

### **Transparency**:
- ✅ See your attendance history
- ✅ Track your attendance rate
- ✅ View records anytime
- ✅ No disputes about attendance

---

## 🆘 **Troubleshooting**

### **"Invalid or expired session code"**:
- **Cause**: Session expired or code incorrect
- **Solution**: Ask professor for a new session code

### **"You have already checked in for this lesson today"**:
- **Cause**: You already checked in for this lesson today
- **Solution**: You're all set! No action needed

### **"You are not enrolled in any cohort"**:
- **Cause**: Not enrolled or enrollment inactive
- **Solution**: Contact administrator to activate enrollment

### **"Only students can check in"**:
- **Cause**: Logged in with professor account
- **Solution**: Logout and login with student credentials

### **Can't see "Check In Now" button**:
- **Cause**: Not logged in or old page cached
- **Solution**: Refresh the page or clear browser cache

---

## ✨ **Summary**

### **3 Ways to Check In**:
1. **In-App** (Recommended): Click "Check In Now" button on dashboard
2. **Direct Link**: Click link shared by professor
3. **Manual Entry**: Go to `/checkin` and enter code

### **Super Simple**:
- Professor creates session → Gets 6-digit code
- Student enters code → Attendance recorded
- One-time check-in per lesson per day
- Works on all devices (desktop, mobile, tablet)

### **Live Demo**:
- **URL**: https://3000-i51450ba10eakqbcmws6t-6532622b.e2b.dev
- **Student Demo**: demo@cityu.edu.hk / demo123
- **Professor Demo**: prof@cityu.edu.hk / demo123

---

*Last Updated: 2026-01-24*  
*Project: AIFinance_LMS - CityU MBA Advanced Derivatives Course*  
*Developer: Claude AI Assistant*
