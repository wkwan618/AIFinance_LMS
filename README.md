# Finance Course LMS - Advanced Derivatives & AI in Finance

A comprehensive Learning Management System for the MBA course "Applications of Advanced Derivatives and AI in Finance" at CityU. Built with modern web technologies and deployed on Cloudflare Pages for optimal performance.

## 🎓 **Project Overview**

**Course**: Applications of Advanced Derivatives and AI in Finance  
**Institution**: CityU MBA Program  
**Target**: Next year cohort (2025-2026) support  
**Tech Stack**: Hono + TypeScript + Cloudflare Pages + D1 Database

## 🌐 **Live URLs**

- **Development**: https://3000-i51450ba10eakqbcmws6t-6532622b.e2b.dev
- **API Health**: https://3000-i51450ba10eakqbcmws6t-6532622b.e2b.dev/api/health
- **Production**: (To be deployed to Cloudflare Pages)

## ✨ **Currently Completed Features**

### **Core System**
- ✅ **Authentication System**: JWT-based login/registration with role-based access (student/professor/admin)
- ✅ **User Management**: Professor can add students manually, students can self-register
- ✅ **Cohort System**: Multi-year support (2024-2025, 2025-2026, etc.)
- ✅ **Database**: Complete schema with D1 SQLite (local & production ready)

### **Student Features**
- ✅ **Student Dashboard**: Personal overview with progress tracking
- ✅ **Course Lessons**: Access all 23 lessons organized by module
- ✅ **Progress Tracking**: Track completed lessons and study time
- ✅ **Attendance View**: Check personal attendance records
- ✅ **Assignments View**: See upcoming labs, exercises, and homework
- ✅ **Feedback System**: Receive messages from professors

### **Professor Features**
- ✅ **Professor Dashboard**: Class overview with statistics
- ✅ **Class Statistics**: Total students, average attendance, pending submissions
- ✅ **Admin Panel Access**: Direct link to comprehensive management interface
- ✅ **Recent Activity**: Monitor student submissions and engagement

### **🎉 NEW: Professor Admin Panel**
Complete administrative interface at `/admin` with full CRUD capabilities:

#### **Lesson Management**
- ✅ **View All Lessons**: See all 23 lessons organized by module with publish status
- ✅ **Create Lessons**: Add new lessons with title, description, module, content (HTML)
- ✅ **Edit Lessons**: Modify existing lessons including content and metadata
- ✅ **Delete Lessons**: Remove lessons from the course
- ✅ **Publish Control**: Toggle lesson visibility to students
- ✅ **Rich Content**: Support for HTML content in lessons

#### **Assignment Management**
- ✅ **View All Assignments**: Table view with type, cohort, due date, points
- ✅ **Create Assignments**: Add labs, exercises, homework, or projects
- ✅ **Edit Assignments**: Modify assignment details and deadlines
- ✅ **Delete Assignments**: Remove assignments
- ✅ **Link to Lessons**: Associate assignments with specific lessons
- ✅ **Cohort Assignment**: Assign to specific cohorts
- ✅ **Points Configuration**: Set total points for grading

#### **Student Management**
- ✅ **View All Students**: Table with enrollment status and cohort info
- ✅ **Add Students**: Manually add students with default password
- ✅ **Edit Students**: Update student information
- ✅ **Deactivate Students**: Soft delete (deactivate) student accounts
- ✅ **Cohort Enrollment**: Enroll/unenroll students in cohorts
- ✅ **Bulk Operations**: Manage multiple students efficiently

#### **Cohort Management**
- ✅ **View All Cohorts**: Card view with student count and status
- ✅ **Create Cohorts**: Add new academic year cohorts
- ✅ **Edit Cohorts**: Update cohort details and dates
- ✅ **Activate/Deactivate**: Control which cohorts are accepting enrollments
- ✅ **Student Count**: See enrollment numbers per cohort

#### **🎉 NEW: Attendance System**
Complete attendance tracking with multiple check-in methods:

**Professor Tools:**
- ✅ **Create Check-In Sessions**: Generate 6-digit session codes with expiration
- ✅ **Active Session Monitor**: View all active sessions with countdown timers
- ✅ **QR Code Check-In**: Display session codes for students (QR library recommended)
- ✅ **Manual Recording**: Take attendance for entire class at once
- ✅ **Bulk Operations**: Mark all students present/absent/late/excused
- ✅ **Attendance Summary**: View student attendance rates and statistics
- ✅ **By-Lesson Reports**: See who attended specific lessons
- ✅ **Student History**: View individual student attendance records
- ✅ **Export to CSV**: Download attendance data for analysis
- ✅ **Real-time Statistics**: Present/absent/late/excused counts
- ✅ **Color-Coded Rates**: Green (≥90%), Yellow (75-89%), Red (<75%)

**Student Tools:**
- ✅ **Self Check-In**: Students can check in with session code
- ✅ **Check-In Page**: Dedicated `/checkin` page with session code entry
- ✅ **Attendance History**: View personal attendance records
- ✅ **Prevent Duplicates**: Cannot check in twice for same lesson/day
- ✅ **Enrollment Verification**: Automatic cohort validation

**Features:**
- ✅ **Session Codes**: Random 6-digit codes with configurable expiration (5-180 min)
- ✅ **Four Status Types**: Present, Absent, Late, Excused
- ✅ **Time Tracking**: Record check-in times
- ✅ **Notes Field**: Add notes to attendance records
- ✅ **Cohort Filtering**: View attendance by cohort
- ✅ **Date Tracking**: Attendance records include date and time

### **Course Content**
- ✅ **23 Lessons Loaded**: All course content from the curriculum
  - Module 1: Derivatives Fundamentals (Lessons 1-6)
  - Module 2: Exotic Derivatives (Lessons 7-12)
  - Module 3: Market Microstructure (Lessons 13-16)
  - Module 4: AI in Finance (Lessons 17-23)

## 📊 **Data Architecture**

### **Database Schema (D1 SQLite)**
- **users**: Students and professors with authentication
- **cohorts**: Year-based cohorts (2024-2025, 2025-2026, etc.)
- **enrollments**: Student-cohort relationships
- **lessons**: 23 course lessons with descriptions and modules
- **lesson_materials**: File attachments (PDFs, PPTx, Excel) - R2 storage
- **attendance_sessions**: Check-in sessions with session codes and expiration
- **attendance**: Daily attendance records with status and notes
- **assignments**: Labs, exercises, homework, projects
- **submissions**: Student work submissions with grades
- **feedback**: Bidirectional messaging (professor ↔ students)
- **progress**: Student learning progress tracking

### **Storage Services**
- **D1 Database**: Relational data (SQLite-based, globally distributed)
- **R2 Storage**: Lecture materials (coming soon for PDF, PPTx, Excel uploads)
- **Local Development**: Uses `.wrangler/state/v3/d1` for local SQLite

## 🚀 **API Endpoints**

### **Authentication**
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/register` - Register new student account
- `GET /api/auth/me` - Get current user info

### **Lessons**
- `GET /api/lessons` - Get all published lessons (grouped by module)
- `GET /api/lessons/:id` - Get specific lesson with materials
- `POST /api/lessons/:id/progress` - Update student progress

### **Dashboard**
- `GET /api/dashboard/student/:userId` - Student dashboard data
- `GET /api/dashboard/professor/:userId` - Professor dashboard data

### **Attendance** (🆕)
- `POST /api/attendance/session` - Create check-in session (professor)
- `GET /api/attendance/sessions` - Get active sessions (professor)
- `POST /api/attendance/checkin` - Student self check-in
- `POST /api/attendance/record` - Manual record (professor)
- `POST /api/attendance/record-bulk` - Bulk record (professor)
- `GET /api/attendance/lesson/:lessonId` - Get lesson attendance
- `GET /api/attendance/cohort/:cohortId` - Get cohort attendance
- `GET /api/attendance/summary/:cohortId` - Get summary stats
- `GET /api/attendance/student/:studentId` - Get student history
- `PUT /api/attendance/:id` - Update record (professor)
- `DELETE /api/attendance/:id` - Delete record (professor)
- `GET /api/attendance/export/:cohortId` - Export to CSV (professor)

### **Admin Panel** (Professor Only)
- `GET /api/admin/lessons` - Manage lessons (CRUD)
- `GET /api/admin/assignments` - Manage assignments (CRUD)
- `GET /api/admin/students` - Manage students (CRUD)
- `GET /api/admin/cohorts` - Manage cohorts (CRUD)
- `POST /api/admin/files/upload` - Upload lecture materials

### **Health Check**
- `GET /api/health` - API health status

## 🎯 **Features NOT Yet Implemented**

### **Priority: High**
- 🔲 Assignment submission system (file uploads)
- 🔲 Grading interface with rubrics
- 🔲 Lecture materials upload interface (R2 integration needed)

### **Priority: Medium**
- 🔲 Feedback messaging UI (professor-student communication)
- 🔲 Rich text editor for lesson content (WYSIWYG)
- 🔲 Email notifications for assignments and deadlines
- 🔲 QR code generation library integration (currently placeholder)

### **Priority: Low**
- 🔲 Calendar integration
- 🔲 Advanced analytics and insights
- 🔲 Mobile app

## 📋 **Recommended Next Steps**

1. **Phase 1: Essential Submission Tools** (Week 1)
   - Build assignment submission interface with file uploads
   - Add basic grading functionality with rubrics
   - Enable students to upload homework/lab reports

2. **Phase 2: Communication** (Week 2)
   - Complete feedback messaging UI
   - Add announcement system for professors
   - Implement real-time notifications

3. **Phase 3: Content Enhancement** (Week 3)
   - Add rich text editor (WYSIWYG) for lesson content
   - Complete R2 integration for lecture materials
   - Email notification system

4. **Phase 4: Production Ready** (Week 4)
   - Deploy to Cloudflare Pages
   - Set up production database (D1 + R2)
   - Configure environment variables
   - User acceptance testing with real cohort

## 💻 **Local Development**

### **Prerequisites**
- Node.js 18+
- npm or yarn
- Wrangler CLI (included in project)

### **Setup**
```bash
# Clone repository
git clone <repository-url>
cd webapp

# Install dependencies
npm install

# Build the project
npm run build

# Apply database migrations
npm run db:migrate:local

# Seed database with sample data
npm run db:seed

# Start development server
npm run dev:sandbox
# Or with PM2:
pm2 start ecosystem.config.cjs
```

### **Access**
- **Local**: http://localhost:3000
- **Check-In Page**: http://localhost:3000/checkin
- **Admin Panel**: http://localhost:3000/admin (professor only)
- **Demo Accounts**: 
  - Professor: Register, then update role in DB
  - Student: Self-register at login page

### **Useful Commands**
```bash
# Database management
npm run db:migrate:local     # Apply migrations locally
npm run db:seed              # Seed sample data
npm run db:reset             # Reset and reseed database
npm run db:console:local     # Open local DB console

# Development
npm run clean-port           # Clean port 3000
npm run build                # Build for production
pm2 logs finance-lms         # View logs
pm2 restart finance-lms      # Restart server
```

## 🚀 **Production Deployment (Cloudflare Pages)**

### **Prerequisites**
1. Cloudflare account
2. API token configured
3. GitHub repository set up

### **Deployment Steps**
```bash
# 1. Create production D1 database
npm run db:create

# 2. Update wrangler.jsonc with database_id

# 3. Apply migrations to production
npm run db:migrate:prod

# 4. Build and deploy
npm run deploy:prod
```

## 🔐 **Access Information**

### **New Users - Registration (Recommended)**
Students can self-register at the login page:
1. Click "Register" tab
2. Fill in: Full Name, Student ID (optional), Email, Password
3. Automatically enrolled in active cohort (2024-2025)

### **Existing Users - Login**
Use the email and password you registered with.

### **Creating Professor Account**
For professor access, you need to:
1. Register a normal account first
2. Manually update the database to change role to 'professor':
   ```bash
   npm run db:console:local
   # Then run:
   UPDATE users SET role = 'professor' WHERE email = 'your.email@cityu.edu.hk';
   ```

**Note**: The authentication system uses SHA-256 hashing. For production, consider implementing bcrypt or using an external auth service like Auth0 or Clerk.

## 📚 **Course Structure**

### **Module 1: Derivatives Fundamentals** (Lessons 1-6)
1. Derivatives Language Bootcamp
2. Risk-Neutral Pricing Revolution
3. Black-Scholes Formula Deep Dive
4. Volatility: The Hidden Variable
5. Greeks: Managing Option Sensitivities
6. Monte Carlo Simulation for Pricing

### **Module 2: Exotic Derivatives** (Lessons 7-12)
7. Path-Dependent Options
8. Multi-Asset Derivatives
9. Convertible Bonds & Structured Products
10. Credit Derivatives & CDS
11. Interest Rate Derivatives
12. Commodity & Energy Derivatives

### **Module 3: Market Microstructure** (Lessons 13-16)
13. Market Making & Bid-Ask Spreads
14. Delta Hedging & Gamma Scalping
15. High-Frequency Trading Fundamentals
16. Execution Algorithms & VWAP

### **Module 4: AI in Finance** (Lessons 17-23)
17. Machine Learning for Price Prediction
18. Deep Learning for Time Series
19. Reinforcement Learning for Trading
20. Natural Language Processing for Market Sentiment
21. Portfolio Optimization with AI
22. Explainable AI in Finance
23. AI Ethics & Future of Finance

## 🛠 **Technology Stack**

- **Backend**: Hono (lightweight web framework)
- **Runtime**: Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite)
- **Storage**: Cloudflare R2 (planned for file uploads)
- **Frontend**: Vanilla JavaScript + TailwindCSS
- **Development**: Wrangler + PM2
- **Version Control**: Git

## 📝 **Project Status**

**Current Phase**: MVP+ - Core features + Attendance System completed  
**Deployment Status**: Development (local sandbox)  
**Database**: Local D1 SQLite with seed data  
**Production Ready**: 85% complete  

**Last Updated**: January 23, 2026  
**Version**: 1.1.0-beta (with Attendance System)

## 👥 **Support**

For issues or questions about the system:
- Open an issue in the repository
- Contact the development team
- Review the API documentation above

---

**Built with ❤️ for CityU MBA Finance Course**
