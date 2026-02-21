# 📋 Attendance System Guide

## Professor Workflows

### 1. Create Check-In Session (Most Common)

**Use Case:** Start of class, students check in themselves

1. Go to Admin Panel → Attendance tab
2. Click "New Session"
3. Select Lesson (e.g., "Lesson 1: Derivatives Language Bootcamp")
4. Set Duration (default 30 minutes)
5. Click "Create Session"
6. **Session Code Generated** (e.g., 123456)

**Share with Students:**
- Display session code on screen
- Students visit: `https://your-domain.com/checkin?code=123456`
- Or students visit: `/checkin` and enter code manually

**Session Features:**
- Expires automatically after set duration
- Students can only check in once per lesson per day
- Check-in time is recorded automatically
- Color-coded: Green (>5 min left), Red (<5 min left)

### 2. Manual Attendance (Traditional Roll Call)

**Use Case:** Taking attendance in class or retroactively

1. Go to Admin Panel → Attendance tab
2. Click "Take Attendance Manually"
3. Select Lesson
4. See all enrolled students in a table
5. Options:
   - Mark individual students: Present/Absent/Late/Excused
   - Bulk actions: "Mark All" buttons (Present/Absent/Late)
   - Add notes (e.g., "Doctor's note provided")
6. Click "Save Attendance"

### 3. View Attendance Reports

**Attendance Summary** (Main Dashboard):
- Shows all students in selected cohort
- Columns: Student ID, Name, Present/Absent/Late/Excused counts, Rate%
- Color-coded rates:
  - 🟢 Green: ≥90% (excellent)
  - 🟡 Yellow: 75-89% (good)
  - 🔴 Red: <75% (needs attention)
- Click eye icon to view individual student history

**View by Lesson:**
1. Click "View by Lesson"
2. Select specific lesson
3. See who attended that lesson
4. View check-in times and notes
5. Edit or delete individual records

**Export to CSV:**
1. Click "Export to CSV"
2. Downloads attendance data for selected cohort
3. Includes: Student ID, Name, Email, Lesson, Date, Status, Check-In Time, Notes
4. Use for record-keeping or import into university systems

## Student Workflows

### Self Check-In

**Method 1: With Session Code**
1. Professor shares session code (e.g., 123456)
2. Visit check-in page: `/checkin?code=123456`
3. Enter email and password
4. Click "Check In"
5. Success message displayed

**Method 2: Manual Entry**
1. Visit `/checkin`
2. Enter session code in the form
3. Enter email and password
4. Click "Check In"

**View Personal Attendance:**
- Go to Student Dashboard
- View "My Attendance" section
- See history: Dates, Lessons, Status, Notes

## Common Scenarios

### Scenario 1: Regular Class Session
```
Professor:
1. Creates session 5 minutes before class
2. Displays session code on projector
3. Students check in on their phones during first 10 minutes
4. Session expires 30 minutes later

Result: Automatic attendance records created
```

### Scenario 2: Forgot to Take Attendance
```
Professor:
1. Uses "Take Attendance Manually" after class
2. Recalls who was present
3. Marks students accordingly
4. Adds notes for absent students if known reasons

Result: Attendance recorded retroactively
```

### Scenario 3: Student Excused Absence
```
Student emails professor about absence

Professor:
1. Goes to Attendance → View by Lesson
2. Finds student's record (may show "Absent")
3. Edits record to "Excused"
4. Adds note: "Medical appointment - documentation provided"

Result: Student record updated, doesn't count against attendance rate
```

### Scenario 4: Export for University Records
```
End of semester:

Professor:
1. Attendance tab → Select cohort
2. Click "Export to CSV"
3. Downloads complete attendance_export_2026-06-15.csv
4. Submits to university administration

Result: Complete attendance records for all students
```

## Status Types

- **Present**: Student attended class (counts toward attendance rate)
- **Absent**: Student did not attend (counts against attendance rate)
- **Late**: Student arrived late (counts toward attendance rate but marked)
- **Excused**: Approved absence (does not count against attendance rate)

## Best Practices

### For Professors
1. **Create sessions at start of class** - Most efficient method
2. **Set appropriate duration** - 30 min for regular classes, longer for exams
3. **Use manual recording for makeup** - When sessions weren't created
4. **Add notes for excused absences** - Documentation is important
5. **Review summary regularly** - Identify students with low attendance early
6. **Export data periodically** - Backup records

### For Students
1. **Check in promptly** - Sessions expire
2. **Keep login credentials safe** - Can't check in without them
3. **Contact professor if issues** - Technical problems or legitimate absences
4. **Monitor your attendance rate** - Dashboard shows your rate

## Troubleshooting

### "Invalid or expired session code"
- Session may have expired (check duration)
- Code may have been entered incorrectly
- Ask professor to create a new session

### "Already checked in for this lesson today"
- Cannot check in twice for same lesson on same day
- If error, contact professor to manually adjust

### Cannot see attendance records
- Students: Check you're enrolled in active cohort
- Professors: Ensure you have professor role

## Technical Details

- Session codes: Random 6-digit numbers
- Default duration: 30 minutes (configurable 5-180 minutes)
- Check-in time: Recorded to the second
- Attendance date: Based on server date
- Database: SQLite (D1) with automatic indexing
- Export format: CSV (Excel-compatible)

