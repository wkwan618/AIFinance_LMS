# Finance Course LMS

## Overview
A Learning Management System (LMS) designed for the CityU MBA course "Applications of Advanced Derivatives and AI in Finance." This platform facilitates student enrollment, lesson management, QR code-based attendance tracking, assignment submissions with AI-powered grading, and comprehensive administrative tools for professors. The project aims to provide a robust and interactive learning environment tailored for advanced finance education, leveraging AI for efficiency and enhanced learning outcomes.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Backend
- **Framework**: Hono, a lightweight TypeScript web framework optimized for Cloudflare Workers.
- **API**: RESTful API with JWT-based authentication and role-based access control (student, professor, admin).
- **Core Features**:
    - **Bulk Student Import**: Supports Excel/CSV upload for student data.
    - **Student Profiles**: Enhanced with financial industry-specific fields (company, department, job title, work experience).
    - **Attendance System**: Date-based attendance tracking with calendar view, QR code generation for student self-check-in (scoped by date and cohort), and manual recording for any date (including past dates).
    - **AI Grading**: Integration with OpenAI for automated or assisted grading of assignments using custom rubrics and prompts. Supports structured questions.
    - **File Uploads**: Local storage for lesson materials and assignment submissions.
    - **Downloadable Materials**: Professor-controlled release of course materials and sample answers.
    - **Q&A System**: Students can ask questions (public or private), professors can reply and resolve them. Public questions are visible to all cohort members; private questions are only visible to the student and professor. Visibility badges (Public/Private) displayed on question cards.
    - **In-App Notifications**: Bell icon with unread badge count in both student and professor nav bars. Notifications created when questions are posted (notifies professors), replies are added (notifies students), and follow-ups are posted. Dropdown shows recent notifications with click-to-navigate. Polling every 60 seconds for new notifications.
    - **Announcements**: Professors can post global or cohort-specific announcements.
    - **Email System**: Professors can email students via SendGrid with customizable templates and logging. Includes "Missing Assignment Reminders" — auto-generates per-student personalized emails listing each student's missing assignments (with due dates and past-due flagging), with preview-and-confirm flow.

### Frontend
- **Technology**: Vanilla JavaScript with server-rendered HTML pages.
- **Styling**: Tailwind CSS via CDN.
- **Admin Panel**: Separate interface (`/admin`) for managing lessons, assignments, students, cohorts, and attendance.
- **Interactive Lesson Viewer**: Includes slide navigation and progress tracking.

### Database
- **Type**: PostgreSQL, accessed via the `pg` library.
- **Schema**: Comprehensive schema covering users, cohorts, enrollments (with `final_grade_override` for letter-grade overrides), lessons, assignments, submissions, attendance, feedback, Q&A (with `is_public` visibility), announcements, and notifications.
- **Development/Production Sync**: A defined workflow for syncing activity data from production to development and propagating new content from development to production.

### Key Technical Implementations
- **Authentication**: Custom JWT implementation using Web Crypto API, with SHA-256 password hashing.
- **Student Photos**: Stored as BYTEA in the database and served securely, with fallbacks to initials.

### Lesson Content
HTML-based slide content focused on financial concepts, including:
- Derivatives Language Bootcamp
- Black-Scholes Model
- Monte Carlo Simulation (with detailed Inverse Transform Sampling explanation)
- Payoff Engineering (including FCN Case Study and AI Termsheet Extractor exercise)
- Market Maker Hedging
- AI-Assisted Coding for Finance (featuring Product Thinking, AI Coding Tools Landscape, CRISP Prompting)
- Introduction to AI-Powered Research (covering AI Research Stack, Prompt Engineering, Multi-Source Triangulation, Bias Detection)
- Fundamental Research: Mastering the 10-K with AI (leveraging Gemini 2.5, Claude 3.5 Sonnet, SEC EDGAR, Page 42 Test, 7horns.ai platform introduction, and Dify workflow concepts)
- The Research Report: Synthesis & Strategy (Mega-Prompt for Wall Street Report generation, Centaur Model, hands-on Dify workflow lab)
- Convertible Bonds & Credit Stripping via Asset Swaps

## External Dependencies

### Runtime
- `hono`: Web framework.
- `pg`: PostgreSQL client.
- `@sendgrid/mail`: SendGrid email client.

### Development/Deployment
- `wrangler`: Cloudflare Workers CLI.
- `vite`: Build tool.
- `@hono/vite-dev-server`: Vite integration for Hono.

### CDN Resources
- Tailwind CSS.
- Font Awesome icons.
- Axios HTTP client.
- QRCode.js.

### Database
- PostgreSQL (via `DATABASE_URL` environment variable).

### Integrations
- **OpenAI**: Via Replit AI Integrations (using `gpt-4.1-mini`) for AI grading.
- **SendGrid**: Via Replit Integrations for email communication.