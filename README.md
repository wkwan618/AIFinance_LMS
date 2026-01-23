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
- **attendance**: Daily attendance records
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

### **Health Check**
- `GET /api/health` - API health status

## 🎯 **Features NOT Yet Implemented**

### **Priority: High**
- 🔲 Attendance tracking system (manual recording, QR code check-in)
- 🔲 Assignment submission system (file uploads)
- 🔲 Grading interface with rubrics

### **Priority: Medium**
- 🔲 R2 file storage integration (lecture materials upload/download)
- 🔲 Feedback messaging UI (professor-student communication)
- 🔲 Rich text editor for lesson content (WYSIWYG)
- 🔲 Email notifications for assignments and deadlines

### **Priority: Low**
- 🔲 Export features (attendance/grades to CSV/Excel)
- 🔲 Calendar integration
- 🔲 Advanced analytics and insights
- 🔲 Mobile app

## 📋 **Recommended Next Steps**

1. **Phase 1: Essential Tools** (Week 1)
   - Implement attendance recording system
   - Build assignment submission interface
   - Add basic grading functionality

2. **Phase 2: File Management** (Week 2)
   - Integrate R2 storage for lecture materials
   - Enable file uploads/downloads
   - Link materials to specific lessons

3. **Phase 3: Communication** (Week 3)
   - Complete feedback messaging UI
   - Add announcement system
   - Implement notifications

4. **Phase 4: Production Ready** (Week 4)
   - Deploy to Cloudflare Pages
   - Set up production database
   - Configure environment variables
   - User acceptance testing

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
- **Demo Login**: 
  - Professor: `professor@cityu.edu.hk` / `Admin123!`
  - Student: `student1@cityu.edu.hk` / `Admin123!`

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

**Current Phase**: MVP - Core features completed  
**Deployment Status**: Development (local sandbox)  
**Database**: Local D1 SQLite with seed data  
**Production Ready**: 60% complete  

**Last Updated**: January 23, 2026  
**Version**: 1.0.0-beta

## 👥 **Support**

For issues or questions about the system:
- Open an issue in the repository
- Contact the development team
- Review the API documentation above

---

**Built with ❤️ for CityU MBA Finance Course**
