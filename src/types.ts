export type UserRole = 'student' | 'professor' | 'admin';

export interface User {
  id: number;
  email: string;
  password_hash: string;
  role: UserRole;
  full_name: string;
  student_id: string | null;
  profile_picture: string | null;
  company: string | null;
  department: string | null;
  job_title: string | null;
  work_experience_years: number | null;
  created_at: string;
  last_login: string | null;
  is_active: boolean;
}

export interface Cohort {
  id: number;
  name: string;
  year: number;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Enrollment {
  id: number;
  student_id: number;
  cohort_id: number;
  enrollment_date: string;
  status: 'active' | 'completed' | 'withdrawn';
}

export interface Lesson {
  id: number;
  lesson_number: number;
  title: string;
  description: string | null;
  content_html: string | null;
  announcement_html: string | null;
  module: string | null;
  order_index: number | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface LessonMaterial {
  id: number;
  lesson_id: number;
  file_name: string;
  file_type: string | null;
  file_size: number | null;
  r2_key: string;
  download_url: string | null;
  is_downloadable: boolean;
  uploaded_at: string;
}

export interface Attendance {
  id: number;
  student_id: number;
  cohort_id: number;
  lesson_id: number | null;
  attendance_date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  check_in_time: string | null;
  notes: string | null;
  recorded_by: number | null;
  created_at: string;
}

export interface Assignment {
  id: number;
  cohort_id: number;
  lesson_id: number | null;
  title: string;
  description: string | null;
  type: 'lab' | 'exercise' | 'homework' | 'project';
  due_date: string | null;
  total_points: number;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface Submission {
  id: number;
  assignment_id: number;
  student_id: number;
  submission_text: string | null;
  file_r2_key: string | null;
  submitted_at: string;
  grade: number | null;
  graded_at: string | null;
  graded_by: number | null;
  feedback: string | null;
  status: 'draft' | 'submitted' | 'graded';
}

export interface Feedback {
  id: number;
  from_user_id: number;
  to_user_id: number;
  cohort_id: number | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  parent_id: number | null;
  created_at: string;
}

export interface Progress {
  id: number;
  student_id: number;
  lesson_id: number;
  status: 'not_started' | 'in_progress' | 'completed';
  completion_date: string | null;
  time_spent: number;
  last_accessed: string | null;
}

export interface JWTPayload {
  userId: number;
  email: string;
  role: UserRole;
  exp: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface StudentDashboard {
  user: User;
  cohort: Cohort | null;
  totalLessons: number;
  completedLessons: number;
  attendanceRate: number;
  upcomingAssignments: Assignment[];
  recentFeedback: Feedback[];
}

export interface ProfessorDashboard {
  user: User;
  activeCohort: Cohort | null;
  totalStudents: number;
  averageAttendance: number;
  lessonsCompleted: number;
  totalLessons: number;
  pendingSubmissions: number;
  recentActivity: any[];
}

export interface Question {
  id: number;
  student_id: number;
  cohort_id: number;
  lesson_id: number | null;
  title: string;
  content: string;
  status: 'open' | 'resolved';
  created_at: string;
  updated_at: string;
}

export interface QuestionReply {
  id: number;
  question_id: number;
  user_id: number;
  content: string;
  created_at: string;
}

export interface Announcement {
  id: number;
  author_id: number;
  cohort_id: number | null;
  title: string;
  content: string;
  is_global: boolean;
  created_at: string;
  updated_at: string;
}

export interface AnnouncementRead {
  id: number;
  announcement_id: number;
  user_id: number;
  read_at: string;
}

export type AuthBindings = {};
