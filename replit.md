# Finance Course LMS

## Overview

A Learning Management System (LMS) for the CityU MBA course "Applications of Advanced Derivatives and AI in Finance." The platform supports student enrollment, lesson management, attendance tracking with QR code check-in, assignment submissions with AI-powered grading, and comprehensive admin functionality for professors.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Framework
- **Hono** - Lightweight TypeScript web framework chosen for Cloudflare Workers compatibility
- RESTful API design with routes organized by feature domain (auth, lessons, admin, attendance, assignments)
- JWT-based authentication with role-based access control (student, professor, admin)

### Database
- **PostgreSQL** via `pg` library for data persistence
- Schema includes: users (with profile fields: company, department, job_title, work_experience_years, photo_data BYTEA, photo_mime TEXT), cohorts, enrollments, lessons, lesson_materials, assignments, submissions, attendance, attendance_sessions, feedback, questions, question_replies, announcements, announcement_reads
- Connection pooling through pg.Pool for efficient database connections
- 51 real students imported from FB6783 S61 class roster with default password "CityU2025!"

### Frontend
- Vanilla JavaScript with server-rendered HTML pages
- Tailwind CSS for styling (loaded via CDN)
- Separate admin panel (`/admin`) with tabbed interface for lesson, assignment, student, cohort, and attendance management
- Interactive lesson viewer with slide navigation and progress tracking

### Authentication
- Custom JWT implementation using Web Crypto API
- Password hashing with SHA-256 and salt
- Middleware pattern for route protection (`requireAuth`, `requireProfessor`)

### Key Features
- **Bulk Student Import**: Excel/CSV upload via admin panel with smart column mapping, or API endpoint POST /api/admin/students/bulk-import
- **Student Photos**: Extracted from embedded Excel images, stored as BYTEA in users table, served via GET /api/users/:id/photo (auth required via Bearer token or ?token= query param, cached 1h). Displayed as circular avatars in admin student list, student detail modal, and student dashboard welcome area. Fallback to initials when no photo available.
- **Student Profiles**: Extended with company, department, job_title, work_experience_years fields
- **Grading Panel**: Professor can view submissions per assignment, grade/review, export grades as CSV
- **Student Detail View**: Click student in admin to see attendance history, assignment grades, lesson progress
- **Attendance System**: Session codes (6-digit) with QR code generation (QRCode.js), self-service student check-in, manual attendance recording
- **AI Grading**: Fully integrated with OpenAI via Replit AI Integrations. Supports:
  - Structured questions (essay, short answer, multiple choice) with per-question points
  - Auto-grade mode (instant AI grading on submission) or assisted mode (professor review)
  - Custom rubrics/prompts for AI grading context
  - **Rubric Templates**: Save and reuse grading rubrics, set default templates for new assignments
  - Professor grading panel to view submissions, run AI grading, and finalize scores
- **File Uploads**: Support for lesson materials and assignment submissions (local file storage)
- **Downloadable Materials**: Professor-controlled release of sample answers and resources
  - Materials tab in admin panel to view all uploaded files
  - Toggle switch to enable/disable student downloads per file
  - Students see download button in lesson viewer when materials are enabled
  - Useful for releasing sample answers after students complete exercises
- **Lesson Content**: HTML-based slide content with visual payoff diagrams for finance concepts
- **Q&A System**: Students can ask questions (optionally linked to lessons), professors can reply and mark resolved
  - Student dashboard shows "My Questions" and "Announcements" panels with unread badges
  - Admin panel has Q&A tab to view/reply/resolve all student questions
- **Announcements**: Professors can post global or cohort-specific announcements
  - Students see unread count badge, announcements marked as read on view
  - Admin panel has Announcements tab to create/edit/delete announcements
- **Email System**: Professor can email students via SendGrid (Replit integration)
  - Email tab in admin panel with compose form, recipient selection (by cohort, all, or individual students)
  - Pre-built templates (Announcement, Reminder, Assignment)
  - HTML preview, branded email wrapper with course header
  - Test email button to verify SendGrid configuration
  - Email log tracking (sent count, failed count, timestamps)
  - Saved email templates: save/load/delete reusable email drafts (stored in email_templates table)
  - Test email sends composed content (subject + body) when present, not just a generic test
  - Q&A notification: new student questions trigger email to PROFESSOR_NOTIFICATION_EMAIL (wkwan@me.com)
  - API: POST /api/admin/email/send, GET /api/admin/email/log, POST /api/admin/email/test, GET/POST/PUT/DELETE /api/admin/email/templates

### Build and Development
- **Vite** for development server and build tooling
- **Wrangler** for Cloudflare Workers deployment
- Development runs on port 5000, sandbox on port 3000

## External Dependencies

### Runtime Dependencies
- `hono` - Web framework
- `pg` - PostgreSQL client
- `@types/pg` - TypeScript types for pg
- `@sendgrid/mail` - SendGrid email client (via Replit integration)

### Development/Deployment
- `wrangler` - Cloudflare Workers CLI
- `vite` - Build tool
- `@hono/vite-dev-server` - Vite integration for Hono

### CDN Resources (Frontend)
- Tailwind CSS
- Font Awesome icons
- Axios HTTP client
- QRCode.js for QR code generation

### Database
- PostgreSQL database (connection via DATABASE_URL environment variable)
- Originally designed for Cloudflare D1 SQLite, migrated to PostgreSQL

### Lesson Content
- Lesson HTML content stored in database `lessons.content_html` column
- Source files persisted in `src/data/lessons/` directory
- **Lesson 1**: Derivatives Language Bootcamp - interactive SVG payoff diagrams (Long Call, Long Put, Bull Call Spread, Bear Put Spread), Moneyness spectrum visual
- **Lesson 2**: Black-Scholes - intrinsic/time value bar charts, risk-neutral bridge diagram, log-normal distribution curves, Excel implementation guide
- **Lesson 3**: Monte Carlo Simulation (17 slides) - three pricing methods comparison, GBM formula with components, **Inverse Transform Sampling** (7-part series: core problem, why not just use RAND() with histogram comparison, PDF/CDF/Inverse CDF concepts, 3-step mathematical intuition, visual demonstration, NORM.INV(RAND()) in GBM, log-normal connection explaining why stock prices are log-normal), convergence chart, variance reduction techniques, step-by-step Excel exercise
- **Lesson 4**: Payoff Engineering (20 slides) - building blocks review (Short Put + Long Call = Risk Reversal), Bull Call Spread and Bear Put Spread with SVG payoff diagrams, magnitude vs probability trade-off, **Path Dependence** (Asian/Barrier options, why BS fails), **FCN Case Study** (anatomy, investor vs bank motivation, KI/KO barriers, 4 payoff scenarios with probabilities, EKI vs AKI shark analogy, real GOOGL+MRVL term sheet analysis with downloadable PDF), **AI Termsheet Extractor** exercise (first AI application in course)
- **Lesson 5**: Market Maker Hedging (9 slides, Supplementary Material) - gamma definition & curve diagram, **Short Gamma Mechanics** (rehedging cycle, buy-high-sell-low trap), **Delta Hedging** (continuous rebalancing, transaction costs), **Realized vs Implied Volatility** (profit/breakeven/loss scenarios with bar chart), **Case Study** (numerical rehedging P&L table showing $3K premium vs $5.8K loss), key takeaways & discussion questions. Original PPTX available as downloadable material.
- **Lesson 6**: AI-Assisted Coding for Finance (14 slides, Module 2: AI in Finance) - **From Excel to App** (trade-off comparison table), **Product Thinking Framework** (6-step SVG flow diagram: Persona→Problem→Value→UX→Build→Iterate), **I/O/UX Design** (three-column layout), **AI Coding Tools Landscape** (Cursor, Replit, Claude Artifacts, GitHub Copilot comparison), **CRISP Prompting Framework** (Context/Requirements/Inputs/Specification/Presentation SVG), **Starter Prompts** (BS, MC, FCN ready-to-use prompts), **Intermediate & Advanced Features** (progression from 5min to 30min apps), **Monte Carlo & Barriers** (5-step simulation flow), **FCN Payoff Logic** (decision tree flowchart + pseudocode), **Centaur Model** (AI + Human = Alpha), **End-to-End FCN Workflow** (4-step pipeline). Three companion PDFs as downloadable materials.
- **Lesson 7**: Introduction to AI-Powered Research (19 slides, Module 2: AI in Finance) - **The Research Revolution** (traditional vs AI-assisted comparison), **The AI Research Stack** (4-layer architecture: Foundation Models→Reasoning→Tools→Integration), **Deep Research Tools** (Perplexity/ChatGPT Deep Research/Claude comparison table), **Prompt Engineering for Research** (FRAME framework: Focus/Role/Audience/Method/Evidence), **Multi-Source Triangulation** (3-source Venn diagram with confidence scoring), **Bias Detection Framework** (5-bias radar chart: Confirmation/Anchoring/Survivorship/Recency/Authority), **Case Study: NVIDIA Analysis** (7-step workflow from question to report), **AI-Assisted Literature Review** (4-step pipeline with SVG flow), **Structured Output Design** (JSON schema for research reports), **The Centaur Researcher** (Human+AI collaboration model with capability comparison), **Ethics & Limitations** (4-quadrant responsible use framework), **Building Your Research Workflow** (5-step implementation roadmap). Original PPTX available as downloadable material.
- **Lesson 8**: Fundamental Research: Mastering the 10-K with AI (13 slides, Module 2: AI in Finance) - **The 10-K Problem** (manual vs AI analysis comparison, 200 pages in 8-10 hours vs 30 seconds), **Why Gemini 2.5** (context window comparison SVG bar chart: Standard AI 32k → GPT-4 128k → Claude 200k → Gemini 1M+ tokens), **The Toolkit** (Claude 3.5 Sonnet as Brain + Gemini 2.5 Pro as Library + SEC EDGAR as data source, workflow diagram), **The Fundamental Analyst Prompt** (terminal-style prompt with safety kill-switch for no hallucination), **Deconstructing the Prompt** (4-step analysis: Segmentation→Extraction→Consistency→Safety), **Live Demo: Tesla 10-K** (4-step flow with expected output preview), **Interpreting Output** (Tone Shift, Numbers, Say-Do Gap analysis), **Page 42 Test** (3-step AI validation methodology), **Lab Exercise** (20-min hands-on 10-K analysis), **Discussion & Homework** (comparative analysis of two competitors). Original PPTX available as downloadable material.
- **Lesson 9**: The Research Report: Synthesis & Strategy (10 slides, Module 2: AI in Finance, Module 2 Finale) - **The Synthesis Challenge** (Market Sentiment vs Fundamentals comparison, cognitive gap between CEO interviews and balance sheets), **The Research Report Mega-Prompt** (4-part structure: Persona→Inputs→Synthesis→Format, 70/30 weighting of fundamentals vs sentiment), **Anatomy of a Wall Street Report Prompt** (three constraints: 38,000-char length, 20+ direct quotes, Financial Ratios Table), **Live Demo** (SVG flow: News Sentiment + 10-K Analysis → Mega-Prompt → Investment Memo with BUY verdict), **Where You Add Value** (commodity processing vs strategic insight, Data + Judgment = Alpha), **Lab Exercise** (30-min investment thesis: synthesize, validate, decide with confidence score), **Peer Review: Bull vs. Bear** (thesis defense vs red team attack), **Capstone Project** (sector selection, reusable Prompt Stack, 10-min Sector Strategy pitch), **AI-Augmented Centaur** (module closing: Prompts + Workflow + Mindset). Original PPTX available as downloadable material.
- **Lesson 10**: Convertible Bonds & Credit Stripping via Asset Swaps (9 slides, Supplementary Material) - **CB Anatomy & Pricing Framework** (Bond + Call Option structure, Conversion Ratio/Price/Premium, CB = Bond Floor + Conversion Option Value formula with Bond Floor and Conversion Value calculations), **Asset Swap Definition & Pricing** (Bond + IRS = Asset Swap structure diagram, separating credit from interest rate risk, 3-step pricing: Bond Valuation→IRS Valuation→Calculate Spread), **Asset Swap with Embedded Call Option** (call option mechanics, cash flow structure, pricing economics), **Credit Stripping Mechanics** (CB + Asset Swap = Pure Equity Option decomposition diagram), **Numerical Example** (full worked case study with Bond Floor, Conversion Value, Option Value, Credit and Equity component calculations), **Hands-On Exercise** (5-step CB decomposition with given data: S=$50, CR=20, Coupon=3.5%, Maturity=5yr), **AI-Assisted Development** (prompt template for building CB & Asset Swap Calculator with Claude/Cursor). Original PPTX available as downloadable material.
- To reload lesson content: `npm run db:load-lessons`

### Integrations
- **OpenAI via Replit AI Integrations**: Uses gpt-4.1-mini model for AI grading (no API key needed, uses AI_INTEGRATIONS_OPENAI_* env vars automatically configured by Replit)
- **SendGrid via Replit Integrations**: Email sending for professor-to-student communication. Credentials managed via Replit connectors (REPLIT_CONNECTORS_HOSTNAME). Client in src/utils/sendgrid.ts, routes in src/routes/email.ts