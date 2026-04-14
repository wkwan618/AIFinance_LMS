// Finance Course LMS Frontend JavaScript

const API_BASE = '/api';
let currentUser = null;
let authToken = null;
let viewingAsStudent = false;
let notificationPollInterval = null;

// Setup axios interceptor to handle expired tokens
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      console.log('Token expired or invalid, logging out...');
      handleLogout();
    }
    return Promise.reject(error);
  }
);

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  // Check if user is already logged in
  authToken = localStorage.getItem('authToken');
  if (localStorage.getItem('viewAsStudent') === '1') {
    viewingAsStudent = true;
    localStorage.removeItem('viewAsStudent');
  }
  if (authToken) {
    validateToken();
  }
  
  // Tab switching
  document.getElementById('login-tab')?.addEventListener('click', () => {
    showLoginForm();
  });
  
  document.getElementById('register-tab')?.addEventListener('click', () => {
    showRegisterForm();
  });
  
  // Form submissions
  document.getElementById('login-form')?.addEventListener('submit', handleLogin);
  document.getElementById('register-form')?.addEventListener('submit', handleRegister);
  document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
});

// Show login form
function showLoginForm() {
  document.getElementById('login-form').classList.remove('hidden');
  document.getElementById('register-form').classList.add('hidden');
  document.getElementById('login-tab').classList.add('text-indigo-600', 'border-b-2', 'border-indigo-600');
  document.getElementById('login-tab').classList.remove('text-gray-500');
  document.getElementById('register-tab').classList.remove('text-indigo-600', 'border-b-2', 'border-indigo-600');
  document.getElementById('register-tab').classList.add('text-gray-500');
}

// Show register form
function showRegisterForm() {
  document.getElementById('register-form').classList.remove('hidden');
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('register-tab').classList.add('text-indigo-600', 'border-b-2', 'border-indigo-600');
  document.getElementById('register-tab').classList.remove('text-gray-500');
  document.getElementById('login-tab').classList.remove('text-indigo-600', 'border-b-2', 'border-indigo-600');
  document.getElementById('login-tab').classList.add('text-gray-500');
}

// Handle login
async function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const errorDiv = document.getElementById('login-error');
  
  try {
    const response = await axios.post(`${API_BASE}/auth/login`, {
      email,
      password
    });
    
    if (response.data.success) {
      authToken = response.data.data.token;
      currentUser = response.data.data.user;
      localStorage.setItem('authToken', authToken);
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      
      showDashboard();
    } else {
      errorDiv.textContent = response.data.error || 'Login failed';
      errorDiv.classList.remove('hidden');
    }
  } catch (error) {
    console.error('Login error:', error);
    errorDiv.textContent = error.response?.data?.error || 'Login failed. Please try again.';
    errorDiv.classList.remove('hidden');
  }
}

// Handle register
async function handleRegister(e) {
  e.preventDefault();
  
  const fullName = document.getElementById('register-name').value;
  const studentId = document.getElementById('register-student-id').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const errorDiv = document.getElementById('register-error');
  
  try {
    const response = await axios.post(`${API_BASE}/auth/register`, {
      email,
      password,
      fullName,
      studentId: studentId || null
    });
    
    if (response.data.success) {
      authToken = response.data.data.token;
      currentUser = response.data.data.user;
      localStorage.setItem('authToken', authToken);
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
      
      showDashboard();
    } else {
      errorDiv.textContent = response.data.error || 'Registration failed';
      errorDiv.classList.remove('hidden');
    }
  } catch (error) {
    console.error('Registration error:', error);
    errorDiv.textContent = error.response?.data?.error || 'Registration failed. Please try again.';
    errorDiv.classList.remove('hidden');
  }
}

// Validate token
async function validateToken() {
  try {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      currentUser = JSON.parse(storedUser);
      showDashboard();
    }
  } catch (error) {
    console.error('Token validation error:', error);
    handleLogout();
  }
}

// Show dashboard
async function showDashboard() {
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('dashboard-screen').classList.remove('hidden');
  document.getElementById('user-name').textContent = currentUser.fullName;
  
  updateViewToggleButton();
  loadNotificationCount();
  if (notificationPollInterval) clearInterval(notificationPollInterval);
  notificationPollInterval = setInterval(loadNotificationCount, 60000);
  
  if (currentUser.role === 'student') {
    await loadStudentDashboard();
  } else if (currentUser.role === 'professor' || currentUser.role === 'admin') {
    if (viewingAsStudent) {
      await loadStudentDashboard();
    } else {
      await loadProfessorDashboard();
    }
  }
}

function updateViewToggleButton() {
  const isProfessor = currentUser.role === 'professor' || currentUser.role === 'admin';
  let toggleBtn = document.getElementById('view-toggle-btn');
  
  if (!isProfessor) {
    if (toggleBtn) toggleBtn.remove();
    return;
  }
  
  const navActions = document.querySelector('#dashboard-screen nav .flex.items-center.space-x-6');
  if (!navActions) return;
  
  if (!toggleBtn) {
    toggleBtn = document.createElement('button');
    toggleBtn.id = 'view-toggle-btn';
    toggleBtn.className = 'px-3 py-1.5 rounded-lg text-sm font-semibold transition';
    toggleBtn.addEventListener('click', toggleStudentView);
    navActions.insertBefore(toggleBtn, navActions.firstChild);
  }
  
  if (viewingAsStudent) {
    toggleBtn.innerHTML = '<i class="fas fa-chalkboard-teacher mr-1"></i>Back to Professor';
    toggleBtn.className = 'px-3 py-1.5 rounded-lg text-sm font-semibold transition bg-amber-100 text-amber-700 hover:bg-amber-200';
  } else {
    toggleBtn.innerHTML = '<i class="fas fa-user-graduate mr-1"></i>View as Student';
    toggleBtn.className = 'px-3 py-1.5 rounded-lg text-sm font-semibold transition bg-indigo-100 text-indigo-700 hover:bg-indigo-200';
  }
}

async function toggleStudentView() {
  viewingAsStudent = !viewingAsStudent;
  updateViewToggleButton();
  
  if (viewingAsStudent) {
    await loadStudentDashboard();
  } else {
    await loadProfessorDashboard();
  }
}
window.viewToggle = toggleStudentView;

// Load student dashboard
async function loadStudentDashboard() {
  try {
    const [dashboardResponse, unreadResponse] = await Promise.all([
      axios.get(`${API_BASE}/dashboard/student/${currentUser.id}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      }),
      axios.get(`${API_BASE}/qa/unread-count`, {
        headers: { Authorization: `Bearer ${authToken}` }
      }).catch(() => ({ data: { success: true, data: { unreadAnnouncements: 0, unansweredQuestions: 0 } } }))
    ]);
    
    if (dashboardResponse.data.success) {
      const data = dashboardResponse.data.data;
      const unreadData = unreadResponse.data.success ? unreadResponse.data.data : { unreadAnnouncements: 0, unansweredQuestions: 0 };
      renderStudentDashboard(data, unreadData);
    }
  } catch (error) {
    console.error('Load student dashboard error:', error);
    document.getElementById('dashboard-content').innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-exclamation-circle text-4xl text-red-600"></i>
        <p class="mt-4 text-gray-600">Failed to load dashboard</p>
      </div>
    `;
  }
}

// Load professor dashboard
async function loadProfessorDashboard() {
  try {
    const response = await axios.get(`${API_BASE}/dashboard/professor/${currentUser.id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      const data = response.data.data;
      renderProfessorDashboard(data);
    }
  } catch (error) {
    console.error('Load professor dashboard error:', error);
    document.getElementById('dashboard-content').innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-exclamation-circle text-4xl text-red-600"></i>
        <p class="mt-4 text-gray-600">Failed to load dashboard</p>
      </div>
    `;
  }
}

// Render student dashboard
function renderStudentDashboard(data, unreadData = { unreadAnnouncements: 0, unansweredQuestions: 0 }) {
  const progressPercent = data.totalLessons > 0 
    ? Math.round((data.completedLessons / data.totalLessons) * 100) 
    : 0;
  
  const studentViewBanner = viewingAsStudent ? `
    <div class="mb-4 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <i class="fas fa-eye text-amber-600"></i>
        <span class="text-amber-800 font-semibold text-sm">Viewing as Student</span>
        <span class="text-amber-600 text-sm">— This is how students see the dashboard</span>
      </div>
      <button onclick="window.viewToggle()" class="px-3 py-1 bg-amber-600 text-white text-sm rounded-lg hover:bg-amber-700">
        <i class="fas fa-chalkboard-teacher mr-1"></i>Back to Professor
      </button>
    </div>
  ` : '';
  
  const html = `
    ${studentViewBanner}
    <div class="mb-8 flex items-center gap-5">
      <img src="/api/users/${data.user.id}/photo?token=${authToken}" alt="" class="w-20 h-20 rounded-full object-cover bg-gray-200 border-2 border-indigo-200 shadow-sm" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
      <div class="w-20 h-20 rounded-full bg-indigo-100 text-indigo-600 items-center justify-center text-2xl font-bold shadow-sm" style="display:none">${data.user.full_name.split(' ').map(n => n[0]).join('').substring(0,2)}</div>
      <div>
        <h2 class="text-3xl font-bold text-gray-800 mb-2">Welcome back, ${data.user.full_name}!</h2>
        ${data.user.job_title || data.user.company ? `<p class="text-gray-700 mb-1">${data.user.job_title || ''}${data.user.job_title && data.user.company ? ' at ' : ''}${data.user.company || ''}</p>` : ''}
        <p class="text-gray-600">Student ID: ${data.user.student_id || 'N/A'} | Cohort: ${data.cohort?.name || 'Not enrolled'}</p>
      </div>
    </div>
    
    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow p-6 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Progress</p>
            <p class="text-3xl font-bold text-indigo-600">${progressPercent}%</p>
            <p class="text-xs text-gray-500 mt-1">${data.completedLessons}/${data.totalLessons} lessons</p>
          </div>
          <i class="fas fa-chart-line text-3xl text-indigo-200"></i>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow p-6 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Attendance</p>
            <p class="text-3xl font-bold text-green-600">${data.attendanceRate}%</p>
            <p class="text-xs text-gray-500 mt-1">Average rate</p>
          </div>
          <i class="fas fa-user-check text-3xl text-green-200"></i>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow p-6 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Assignments</p>
            <p class="text-3xl font-bold text-orange-600">${data.upcomingAssignments.length}</p>
            <p class="text-xs text-gray-500 mt-1">Upcoming</p>
          </div>
          <i class="fas fa-clipboard-list text-3xl text-orange-200"></i>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow p-6 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Feedback</p>
            <p class="text-3xl font-bold text-purple-600">${data.recentFeedback.length}</p>
            <p class="text-xs text-gray-500 mt-1">Recent messages</p>
          </div>
          <i class="fas fa-comments text-3xl text-purple-200"></i>
        </div>
      </div>
    </div>
    
    <!-- View My Performance -->
    <div class="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg shadow-lg p-6 mb-8">
      <div class="flex items-center justify-between text-white">
        <div class="flex items-center">
          <i class="fas fa-chart-bar text-4xl mr-4"></i>
          <div>
            <h3 class="text-xl font-bold mb-1">My Performance</h3>
            <p class="text-emerald-100 text-sm">View detailed attendance, submissions, and grades</p>
          </div>
        </div>
        <button onclick="loadStudentPerformance()" class="bg-white text-emerald-600 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition shadow-lg">
          <i class="fas fa-arrow-right mr-2"></i>View Performance
        </button>
      </div>
    </div>
    
    <!-- Quick Check-In Section -->
    <div class="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-lg p-6 mb-8">
      <div class="flex items-center justify-between text-white">
        <div class="flex items-center">
          <i class="fas fa-qrcode text-4xl mr-4"></i>
          <div>
            <h3 class="text-xl font-bold mb-1">Quick Check-In</h3>
            <p class="text-indigo-100 text-sm">Enter session code from your professor</p>
          </div>
        </div>
        <button onclick="showQuickCheckIn()" class="bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition shadow-lg">
          <i class="fas fa-check-circle mr-2"></i>Check In Now
        </button>
      </div>
    </div>
    
    <!-- Main Content -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Lessons -->
      <div class="lg:col-span-2 bg-white rounded-lg shadow p-6">
        <h3 class="text-xl font-bold text-gray-800 mb-4">
          <i class="fas fa-book mr-2 text-indigo-600"></i>Course Lessons
        </h3>
        <div id="lessons-list">
          <button onclick="loadLessons()" class="w-full bg-indigo-50 text-indigo-600 py-3 rounded-lg hover:bg-indigo-100 transition">
            <i class="fas fa-list mr-2"></i>View All ${data.totalLessons} Lessons
          </button>
        </div>
      </div>
      
      <!-- Upcoming Assignments -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-xl font-bold text-gray-800">
            <i class="fas fa-tasks mr-2 text-orange-600"></i>Upcoming Assignments
          </h3>
          <button onclick="loadStudentAssignments()" class="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
            View All <i class="fas fa-arrow-right ml-1"></i>
          </button>
        </div>
        ${data.upcomingAssignments.length > 0 ? 
          data.upcomingAssignments.map(a => `
            <div class="mb-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer" onclick="loadStudentAssignments()">
              <div class="flex justify-between items-start">
                <div>
                  <h4 class="font-semibold text-gray-800">${a.title}</h4>
                  <p class="text-sm text-gray-600 mt-1">${(a.type || 'ASSIGNMENT').toUpperCase()}</p>
                  <p class="text-xs text-gray-500 mt-2">
                    <i class="fas fa-calendar mr-1"></i>Due: ${new Date(a.due_date).toLocaleDateString()}
                  </p>
                </div>
                <span class="text-indigo-600"><i class="fas fa-chevron-right"></i></span>
              </div>
            </div>
          `).join('') 
          : '<p class="text-gray-500 text-center py-4">No upcoming assignments</p>'
        }
      </div>
    </div>
    
    <!-- Q&A and Announcements Section -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
      <!-- Ask a Question Button -->
      <div class="lg:col-span-3 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-lg shadow-lg p-6">
        <div class="flex items-center justify-between text-white">
          <div class="flex items-center">
            <i class="fas fa-question-circle text-4xl mr-4"></i>
            <div>
              <h3 class="text-xl font-bold mb-1">Have a Question?</h3>
              <p class="text-teal-100 text-sm">Ask your professor or classmates for help</p>
            </div>
          </div>
          <button onclick="showAskQuestionModal()" class="bg-white text-teal-600 px-6 py-3 rounded-lg font-semibold hover:bg-teal-50 transition shadow-lg">
            <i class="fas fa-plus-circle mr-2"></i>Ask a Question
          </button>
        </div>
      </div>
      
      <!-- My Questions Card -->
      <div class="lg:col-span-2 bg-white rounded-lg shadow p-6 card-hover cursor-pointer" onclick="loadQuestions()">
        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <div class="bg-teal-100 rounded-full p-4 mr-4">
              <i class="fas fa-question-circle text-2xl text-teal-600"></i>
            </div>
            <div>
              <h3 class="text-xl font-bold text-gray-800">My Questions</h3>
              <p class="text-gray-600 text-sm">View and track your questions</p>
            </div>
          </div>
          <div class="flex items-center">
            ${unreadData.unansweredQuestions > 0 ? `
              <span class="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold mr-3">
                ${unreadData.unansweredQuestions} awaiting reply
              </span>
            ` : ''}
            <i class="fas fa-chevron-right text-gray-400 text-xl"></i>
          </div>
        </div>
      </div>
      
      <!-- Announcements Card -->
      <div class="bg-white rounded-lg shadow p-6 card-hover cursor-pointer" onclick="loadAnnouncements()">
        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <div class="bg-blue-100 rounded-full p-4 mr-4 relative">
              <i class="fas fa-bullhorn text-2xl text-blue-600"></i>
              ${unreadData.unreadAnnouncements > 0 ? `
                <span class="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold">
                  ${unreadData.unreadAnnouncements}
                </span>
              ` : ''}
            </div>
            <div>
              <h3 class="text-xl font-bold text-gray-800">Announcements</h3>
              <p class="text-gray-600 text-sm">Course updates & news</p>
            </div>
          </div>
          <i class="fas fa-chevron-right text-gray-400 text-xl"></i>
        </div>
      </div>
    </div>
  `;
  
  document.getElementById('dashboard-content').innerHTML = html;
}

// Render professor dashboard
function renderProfessorDashboard(data) {
  const html = `
    <div class="mb-8">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-3xl font-bold text-gray-800 mb-2">Professor Dashboard</h2>
          <p class="text-gray-600">Active Cohort: ${data.activeCohort?.name || 'None'}</p>
        </div>
        <a href="/admin" class="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 shadow-lg">
          <i class="fas fa-cog mr-2"></i>Admin Panel
        </a>
      </div>
    </div>
    
    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow p-6 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Students</p>
            <p class="text-3xl font-bold text-blue-600">${data.totalStudents}</p>
            <p class="text-xs text-gray-500 mt-1">Enrolled</p>
          </div>
          <i class="fas fa-users text-3xl text-blue-200"></i>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow p-6 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Avg Attendance</p>
            <p class="text-3xl font-bold text-green-600">${data.averageAttendance}%</p>
            <p class="text-xs text-gray-500 mt-1">Class average</p>
          </div>
          <i class="fas fa-user-check text-3xl text-green-200"></i>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow p-6 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Lessons</p>
            <p class="text-3xl font-bold text-indigo-600">${data.totalLessons}</p>
            <p class="text-xs text-gray-500 mt-1">Total in course</p>
          </div>
          <i class="fas fa-book text-3xl text-indigo-200"></i>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow p-6 card-hover">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Pending</p>
            <p class="text-3xl font-bold text-orange-600">${data.pendingSubmissions}</p>
            <p class="text-xs text-gray-500 mt-1">To grade</p>
          </div>
          <i class="fas fa-clipboard-check text-3xl text-orange-200"></i>
        </div>
      </div>
    </div>
    
    <!-- Quick Actions -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <button class="bg-white rounded-lg shadow p-6 card-hover text-left">
        <i class="fas fa-user-check text-3xl text-blue-600 mb-3"></i>
        <h3 class="font-bold text-gray-800">Take Attendance</h3>
        <p class="text-sm text-gray-600 mt-1">Record student attendance</p>
      </button>
      
      <button class="bg-white rounded-lg shadow p-6 card-hover text-left">
        <i class="fas fa-file-alt text-3xl text-green-600 mb-3"></i>
        <h3 class="font-bold text-gray-800">Create Assignment</h3>
        <p class="text-sm text-gray-600 mt-1">Add new lab or exercise</p>
      </button>
      
      <button class="bg-white rounded-lg shadow p-6 card-hover text-left">
        <i class="fas fa-users text-3xl text-purple-600 mb-3"></i>
        <h3 class="font-bold text-gray-800">Manage Students</h3>
        <p class="text-sm text-gray-600 mt-1">View and manage enrollments</p>
      </button>
    </div>
    
    <!-- Recent Activity -->
    <div class="bg-white rounded-lg shadow p-6">
      <h3 class="text-xl font-bold text-gray-800 mb-4">
        <i class="fas fa-history mr-2 text-gray-600"></i>Recent Activity
      </h3>
      ${data.recentActivity.length > 0 ?
        data.recentActivity.slice(0, 5).map(activity => `
          <div class="border-b border-gray-200 py-3 last:border-b-0">
            <p class="text-gray-800">${activity.student_name} submitted <strong>${activity.title}</strong></p>
            <p class="text-xs text-gray-500 mt-1">${new Date(activity.timestamp).toLocaleString()}</p>
          </div>
        `).join('')
        : '<p class="text-gray-500 text-center py-4">No recent activity</p>'
      }
    </div>
  `;
  
  document.getElementById('dashboard-content').innerHTML = html;
}

// Load lessons
async function loadLessons() {
  try {
    const response = await axios.get(`${API_BASE}/lessons`);
    
    if (response.data.success) {
      const lessons = response.data.data.lessons;
      renderLessonsList(lessons);
    }
  } catch (error) {
    console.error('Load lessons error:', error);
  }
}

// Render lessons list
function renderLessonsList(lessons) {
  const html = lessons.map(lesson => `
    <div class="border-b border-gray-200 py-4 last:border-b-0 hover:bg-gray-50 transition">
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <h4 class="font-semibold text-gray-800">Lesson ${lesson.lesson_number}: ${lesson.title}</h4>
          <p class="text-sm text-gray-600 mt-1">${lesson.description || 'No description'}</p>
          <span class="inline-block mt-2 px-3 py-1 bg-indigo-100 text-indigo-700 text-xs rounded-full">
            ${lesson.module}
          </span>
        </div>
        <button class="ml-4 text-indigo-600 hover:text-indigo-800">
          <i class="fas fa-arrow-right"></i>
        </button>
      </div>
    </div>
  `).join('');
  
  document.getElementById('lessons-list').innerHTML = html;
}

// Handle logout
function handleLogout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
  localStorage.removeItem('viewAsStudent');
  authToken = null;
  currentUser = null;
  viewingAsStudent = false;
  
  const toggleBtn = document.getElementById('view-toggle-btn');
  if (toggleBtn) toggleBtn.remove();
  
  document.getElementById('dashboard-screen').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  showLoginForm();
}

// Load and display lesson materials
async function loadLessonMaterials(lessonId) {
  try {
    const response = await axios.get(`${API_BASE}/files/lesson/${lessonId}`);
    
    if (response.data.success && response.data.data.files.length > 0) {
      return renderMaterialsSection(response.data.data.files);
    }
    return '';
  } catch (error) {
    console.error('Load materials error:', error);
    return '';
  }
}

function renderMaterialsSection(files) {
  if (files.length === 0) return '';
  
  let html = `
    <div class="mt-4 p-4 bg-blue-50 rounded-lg">
      <h4 class="font-semibold text-gray-800 mb-3 flex items-center">
        <i class="fas fa-paperclip mr-2 text-blue-600"></i>
        Course Materials
      </h4>
      <div class="space-y-2">
  `;
  
  files.forEach(file => {
    const fileSizeMB = (file.file_size / (1024 * 1024)).toFixed(2);
    const fileIcon = getFileMaterialIcon(file.file_type);
    
    html += `
      <div class="flex items-center justify-between p-3 bg-white rounded border hover:shadow-sm transition">
        <div class="flex items-center gap-3">
          <i class="fas fa-${fileIcon} text-2xl text-blue-600"></i>
          <div>
            <p class="font-medium text-gray-800">${file.file_name}</p>
            <p class="text-xs text-gray-500">${fileSizeMB} MB</p>
          </div>
        </div>
        <div class="flex gap-2">
          <a href="${API_BASE}/files/view/${file.id}" target="_blank" class="text-blue-600 hover:text-blue-800 px-3 py-1 rounded border border-blue-600 text-sm">
            <i class="fas fa-eye mr-1"></i>View
          </a>
          <a href="${API_BASE}/files/download/${file.id}" class="text-green-600 hover:text-green-800 px-3 py-1 rounded border border-green-600 text-sm">
            <i class="fas fa-download mr-1"></i>Download
          </a>
        </div>
      </div>
    `;
  });
  
  html += `
      </div>
    </div>
  `;
  
  return html;
}

function getFileMaterialIcon(fileType) {
  if (!fileType) return 'file';
  if (fileType.includes('pdf')) return 'file-pdf';
  if (fileType.includes('word') || fileType.includes('document')) return 'file-word';
  if (fileType.includes('excel') || fileType.includes('spreadsheet')) return 'file-excel';
  if (fileType.includes('powerpoint') || fileType.includes('presentation')) return 'file-powerpoint';
  return 'file';
}

// ========================================
// LESSON VIEWER FUNCTIONALITY
// ========================================

let currentSlideIndex = 1;
let totalSlides = 0;
let currentLessonId = null;
let currentLessonMaterials = [];

// Open lesson viewer
async function openLessonViewer(lessonId) {
  try {
    // Fetch lesson details with HTML content
    const response = await axios.get(`${API_BASE}/lessons/${lessonId}`);
    
    // Also fetch available materials for download (public endpoint)
    let materials = [];
    try {
      const materialsResponse = await axios.get(`${API_BASE}/files/lesson/${lessonId}`);
      if (materialsResponse.data.success) {
        materials = materialsResponse.data.data.files || [];
      }
    } catch (e) {
      console.log('No materials available', e);
    }
    currentLessonMaterials = materials;
    
    if (!response.data.success) {
      alert('Failed to load lesson');
      return;
    }

    const lesson = response.data.data.lesson;
    
    currentLessonId = lessonId;
    currentSlideIndex = 1;
    
    // Create viewer modal if it doesn't exist
    if (!document.getElementById('lesson-viewer-modal')) {
      createLessonViewerModal();
    }
    
    // Set viewer title
    document.querySelector('.lesson-viewer-title h2').textContent = lesson.title;
    document.querySelector('.lesson-viewer-title p').textContent = lesson.module || '';
    
    // Load content
    const contentDiv = document.querySelector('.lesson-viewer-content');
    
    if (lesson.content_html) {
      // Display HTML content first
      contentDiv.innerHTML = lesson.content_html;
      
      // Insert announcement banner inside the first slide if it exists
      if (lesson.announcement_html && lesson.announcement_html.trim()) {
        const firstSlide = contentDiv.querySelector('.lesson-slide');
        if (firstSlide) {
          const banner = document.createElement('div');
          banner.className = 'lesson-announcement-banner';
          banner.style.cssText = 'background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px 24px; margin-bottom: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);';
          banner.innerHTML = `
            <div style="display: flex; align-items: flex-start; gap: 12px;">
              <i class="fas fa-bullhorn" style="color: #4f46e5; font-size: 1.25rem; margin-top: 2px; flex-shrink: 0;"></i>
              <div>
                <h4 style="margin: 0 0 8px 0; font-weight: 700; color: #1f2937; font-size: 1rem;">Announcement / Discussion Points</h4>
                <div class="announcement-content" style="color: #111827; line-height: 1.6; font-size: 0.95rem;">${lesson.announcement_html}</div>
              </div>
            </div>
          `;
          firstSlide.prepend(banner);
        }
      }
      
      // Count slides
      const slides = contentDiv.querySelectorAll('.lesson-slide');
      totalSlides = slides.length;
      
      if (totalSlides > 0) {
        // Show first slide
        showSlide(1);
        
        // Update navigation
        updateNavigation();
        
        // Show/hide materials button
        const materialsBtn = document.getElementById('lesson-materials-btn');
        if (materialsBtn) {
          materialsBtn.style.display = currentLessonMaterials.length > 0 ? 'inline-flex' : 'none';
        }
        
        // Show viewer
        document.getElementById('lesson-viewer-modal').classList.add('active');
      } else {
        alert('No slides found in this lesson');
      }
    } else {
      // No HTML content, show message with download link
      let html = '';
      if (lesson.announcement_html && lesson.announcement_html.trim()) {
        html += `
          <div class="lesson-announcement-banner" style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px 24px; margin: 20px 20px 0 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
            <div style="display: flex; align-items: flex-start; gap: 12px;">
              <i class="fas fa-bullhorn" style="color: #4f46e5; font-size: 1.25rem; margin-top: 2px; flex-shrink: 0;"></i>
              <div>
                <h4 style="margin: 0 0 8px 0; font-weight: 700; color: #1f2937; font-size: 1rem;">Announcement / Discussion Points</h4>
                <div class="announcement-content" style="color: #111827; line-height: 1.6; font-size: 0.95rem;">${lesson.announcement_html}</div>
              </div>
            </div>
          </div>
        `;
      }
      html += `
        <div style="text-align: center; padding: 60px 20px;">
          <i class="fas fa-file-powerpoint" style="font-size: 4rem; color: #667eea; margin-bottom: 20px;"></i>
          <h3 style="color: #1f2937; margin-bottom: 15px;">Lesson Content Available for Download</h3>
          <p style="color: #6b7280; margin-bottom: 30px;">${lesson.description || ''}</p>
      `;
      
      if (materials.length > 0) {
        html += `<div style="margin-top: 30px;">`;
        materials.forEach(material => {
          const sizeMB = (material.file_size / (1024 * 1024)).toFixed(2);
          html += `
            <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin-bottom: 15px;">
              <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 15px;">
                <div style="display: flex; align-items: center; gap: 15px;">
                  <i class="fas fa-file-powerpoint" style="font-size: 2rem; color: #667eea;"></i>
                  <div style="text-align: left;">
                    <p style="font-weight: 600; color: #1f2937; margin-bottom: 5px;">${material.file_name}</p>
                    <p style="font-size: 0.875rem; color: #6b7280;">${sizeMB} MB</p>
                  </div>
                </div>
                <div style="display: flex; gap: 10px;">
                  <a href="${material.download_url}" target="_blank" class="nav-btn" style="text-decoration: none;">
                    <i class="fas fa-eye"></i> View
                  </a>
                  <a href="${material.download_url}" download class="nav-btn" style="text-decoration: none;">
                    <i class="fas fa-download"></i> Download
                  </a>
                </div>
              </div>
            </div>
          `;
        });
        html += `</div>`;
      }
      
      html += `</div>`;
      contentDiv.innerHTML = html;
      
      // Hide navigation for download-only lessons
      document.querySelector('.lesson-viewer-nav').style.display = 'none';
      
      // Show viewer
      document.getElementById('lesson-viewer-modal').classList.add('active');
    }
    
    // Load and restore progress
    loadLessonProgress(lessonId);
    
  } catch (error) {
    console.error('Error loading lesson:', error);
    alert('Failed to load lesson content');
  }
}

// Create lesson viewer modal
function createLessonViewerModal() {
  const modalHTML = `
    <div id="lesson-viewer-modal" class="lesson-viewer-modal">
      <div class="lesson-viewer">
        <div class="lesson-viewer-header">
          <div class="lesson-viewer-title">
            <h2>Lesson Title</h2>
            <p>Module Info</p>
          </div>
          <div class="lesson-viewer-actions" style="display: flex; align-items: center; gap: 12px;">
            <button id="lesson-materials-btn" class="materials-btn" onclick="showLessonMaterialsPopup()" style="display: none; background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 8px 16px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; font-size: 14px; box-shadow: 0 2px 8px rgba(16,185,129,0.3);">
              <i class="fas fa-file-download" style="margin-right: 6px;"></i>Download Materials
            </button>
            <button class="lesson-viewer-close" onclick="closeLessonViewer()">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
        
        <div class="lesson-viewer-content">
          <!-- Lesson content will be loaded here -->
        </div>
        
        <div class="lesson-viewer-nav">
          <div class="nav-buttons">
            <button class="nav-btn" id="prev-slide-btn" onclick="previousSlide()">
              <i class="fas fa-chevron-left"></i> Previous
            </button>
            <button class="nav-btn" id="next-slide-btn" onclick="nextSlide()">
              Next <i class="fas fa-chevron-right"></i>
            </button>
          </div>
          
          <div class="slide-progress">
            <span class="slide-counter" id="slide-counter">Slide 1 of 12</span>
            <div class="progress-bar">
              <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
            </div>
          </div>
          
          <div class="nav-actions">
            <button class="action-btn" onclick="markLessonComplete()">
              <i class="fas fa-check"></i> Mark Complete
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHTML);
  
  // Keyboard navigation
  document.addEventListener('keydown', handleKeyboardNav);
}

// Show materials popup
function showLessonMaterialsPopup() {
  if (currentLessonMaterials.length === 0) return;
  
  // Remove existing popup if any
  const existingPopup = document.getElementById('materials-popup');
  if (existingPopup) existingPopup.remove();
  
  let materialsHtml = currentLessonMaterials.map(mat => {
    const fileSize = formatMaterialFileSize(mat.file_size);
    const icon = getMaterialIcon(mat.file_type);
    return `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 16px; background: #f9fafb; border-radius: 8px; margin-bottom: 12px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <i class="${icon}" style="font-size: 1.5rem;"></i>
          <div>
            <p style="font-weight: 600; color: #1f2937; margin: 0;">${mat.file_name}</p>
            <p style="font-size: 0.75rem; color: #6b7280; margin: 4px 0 0 0;">${fileSize}</p>
          </div>
        </div>
        <a href="${API_BASE}/files/download/${mat.id}" 
           style="display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 10px 20px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px; box-shadow: 0 2px 8px rgba(16,185,129,0.3);">
          <i class="fas fa-download"></i> Download
        </a>
      </div>
    `;
  }).join('');
  
  const popupHtml = `
    <div id="materials-popup" style="position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 10000;">
      <div style="background: white; border-radius: 16px; padding: 24px; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto; box-shadow: 0 20px 40px rgba(0,0,0,0.3);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <h3 style="margin: 0; color: #1f2937; font-size: 1.25rem; font-weight: 700;">
            <i class="fas fa-file-download" style="color: #10b981; margin-right: 8px;"></i>
            Available Materials
          </h3>
          <button onclick="closeMaterialsPopup()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #6b7280; padding: 4px;">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div>
          ${materialsHtml}
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', popupHtml);
  
  // Close on background click
  document.getElementById('materials-popup').addEventListener('click', (e) => {
    if (e.target.id === 'materials-popup') {
      closeMaterialsPopup();
    }
  });
}

function closeMaterialsPopup() {
  const popup = document.getElementById('materials-popup');
  if (popup) popup.remove();
}

function formatMaterialFileSize(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getMaterialIcon(fileType) {
  if (!fileType) return 'fas fa-file text-gray-500';
  if (fileType.includes('spreadsheet') || fileType.includes('excel')) return 'fas fa-file-excel text-green-600';
  if (fileType.includes('pdf')) return 'fas fa-file-pdf text-red-500';
  if (fileType.includes('word') || fileType.includes('document')) return 'fas fa-file-word text-blue-600';
  if (fileType.includes('powerpoint') || fileType.includes('presentation')) return 'fas fa-file-powerpoint text-orange-500';
  return 'fas fa-file text-gray-500';
}

// Show specific slide
function showSlide(index) {
  const slides = document.querySelectorAll('.lesson-slide');
  
  if (index < 1) index = 1;
  if (index > slides.length) index = slides.length;
  
  // Hide all slides
  slides.forEach(slide => slide.classList.remove('active'));
  
  // Show current slide
  if (slides[index - 1]) {
    slides[index - 1].classList.add('active');
    currentSlideIndex = index;
    
    // Update navigation
    updateNavigation();
    
    // Save progress
    saveLessonProgress(currentLessonId, index);
    
    // Scroll to top
    document.querySelector('.lesson-viewer-content').scrollTop = 0;
  }
}

// Update navigation buttons and progress
function updateNavigation() {
  const prevBtn = document.getElementById('prev-slide-btn');
  const nextBtn = document.getElementById('next-slide-btn');
  const counter = document.getElementById('slide-counter');
  const progressFill = document.getElementById('progress-fill');
  
  // Update counter
  counter.textContent = `Slide ${currentSlideIndex} of ${totalSlides}`;
  
  // Update progress bar
  const progress = ((currentSlideIndex - 1) / (totalSlides - 1)) * 100;
  progressFill.style.width = `${progress}%`;
  
  // Enable/disable buttons
  prevBtn.disabled = currentSlideIndex === 1;
  nextBtn.disabled = currentSlideIndex === totalSlides;
  
  // Change last slide button text
  if (currentSlideIndex === totalSlides) {
    nextBtn.innerHTML = '<i class="fas fa-check"></i> Finish';
  } else {
    nextBtn.innerHTML = 'Next <i class="fas fa-chevron-right"></i>';
  }
}

// Navigation functions
function previousSlide() {
  showSlide(currentSlideIndex - 1);
}

function nextSlide() {
  if (currentSlideIndex < totalSlides) {
    showSlide(currentSlideIndex + 1);
  } else {
    // On last slide, mark as complete
    markLessonComplete();
  }
}

// Keyboard navigation
function handleKeyboardNav(e) {
  const modal = document.getElementById('lesson-viewer-modal');
  if (!modal || !modal.classList.contains('active')) return;
  
  if (e.key === 'ArrowLeft') {
    previousSlide();
  } else if (e.key === 'ArrowRight') {
    nextSlide();
  } else if (e.key === 'Escape') {
    closeLessonViewer();
  }
}

function viewModelAnswer(materialId) {
  var viewer = document.getElementById('model-answer-viewer');
  var viewBtn = document.getElementById('model-answer-view-btn');
  if (viewer && viewer.style.display !== 'none') {
    viewer.style.display = 'none';
    if (viewBtn) viewBtn.innerHTML = '<i class="fas fa-eye"></i> View Model Prompt';
    return;
  }
  if (viewBtn) viewBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
  fetch('/api/files/download/' + materialId)
    .then(function(r) {
      if (!r.ok) {
        if (viewer) viewer.style.display = 'none';
        var locked = document.getElementById('model-answer-locked');
        if (locked) locked.style.display = 'flex';
        if (viewBtn) { viewBtn.style.display = 'none'; }
        var dlBtn = document.getElementById('model-answer-download');
        if (dlBtn) dlBtn.style.display = 'none';
        return;
      }
      return r.text();
    })
    .then(function(md) {
      if (!md) return;
      if (viewer) {
        var html = typeof marked !== 'undefined' ? marked.parse(md) : md.replace(/\n/g, '<br>');
        viewer.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">'
          + '<span style="font-weight:700;color:#047857;font-size:0.95rem;"><i class="fas fa-file-alt"></i> Model AI Prompt</span>'
          + '<button onclick="viewModelAnswer(' + materialId + ')" style="background:#ef4444;color:white;border:none;border-radius:4px;padding:0.25rem 0.5rem;cursor:pointer;font-size:0.75rem;"><i class="fas fa-times"></i> Close</button>'
          + '</div>'
          + '<div class="markdown-body" style="font-size:0.82rem;line-height:1.6;max-height:50vh;overflow-y:auto;">' + html + '</div>'
          + '<div style="margin-top:0.75rem;text-align:center;">'
          + '<button onclick="viewModelAnswer(' + materialId + ')" style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.5rem 1.25rem;background:#3b82f6;color:white;border:none;border-radius:6px;cursor:pointer;font-size:0.85rem;font-weight:600;"><i class="fas fa-arrow-left"></i> Back to Lesson</button>'
          + '</div>';
        viewer.style.display = 'block';
      }
      if (viewBtn) viewBtn.innerHTML = '<i class="fas fa-eye-slash"></i> Hide Model Prompt';
    })
    .catch(function() {
      if (viewBtn) viewBtn.innerHTML = '<i class="fas fa-eye"></i> View Model Prompt';
    });
}

var quizData = [
  {
    q: "From the GOOGL + MRVL FCN termsheet: What is the Strike Level?",
    opts: [
      "A) 60%",
      "B) 76.48%",
      "C) 90%",
      "D) 100%"
    ],
    ans: 1,
    explain: "The Strike Level is 76.48% of the initial price. This is the level that determines whether the investor receives cash or shares at maturity if knock-in has occurred."
  },
  {
    q: "From the GOOGL + MRVL FCN termsheet: What is the Knock-In (KI) Barrier Level?",
    opts: [
      "A) 76.48%",
      "B) 90%",
      "C) 60%",
      "D) 50%"
    ],
    ans: 2,
    explain: "The Knock-In Barrier is set at 60% of the initial price. If the worst-of stock falls to or below this level, the investor's principal protection is lost."
  },
  {
    q: "From the GOOGL + MRVL FCN termsheet: What is the Knock-Out (KO) / AutoCall Level?",
    opts: [
      "A) 100%",
      "B) 76.48%",
      "C) 60%",
      "D) 90%"
    ],
    ans: 3,
    explain: "The Knock-Out (AutoCall) level is 90% of the initial price. If the worst-of stock is at or above 90% on an observation date, the FCN terminates early and the investor gets principal + coupon back."
  },
  {
    q: "What is the difference between American Knock-In (AKI) and European Knock-In (EKI)?",
    opts: [
      "A) AKI checks the barrier only at maturity; EKI monitors continuously",
      "B) AKI monitors the barrier continuously throughout the term; EKI checks only at maturity",
      "C) AKI applies to call options only; EKI applies to put options only",
      "D) There is no difference — both check the barrier daily"
    ],
    ans: 1,
    explain: "American Knock-In (AKI) monitors the barrier continuously — if the price touches the barrier at any point during the term, knock-in is triggered. European Knock-In (EKI) only checks the barrier at maturity, so temporary dips below the barrier during the term don't count."
  },
  {
    q: "From the GOOGL + MRVL FCN termsheet: What Knock-In style does this FCN use?",
    opts: [
      "A) American Knock-In (AKI) — barrier monitored continuously",
      "B) European Knock-In (EKI) — barrier checked only at maturity",
      "C) No knock-in barrier exists in this FCN",
      "D) Both AKI and EKI are used for different underlyings"
    ],
    ans: 1,
    explain: "This FCN uses European Knock-In (EKI), meaning the barrier is only assessed at the final valuation date (maturity). This is why MRVL could drop to 61.4% during the term and still not trigger knock-in — only the final price matters."
  },
  {
    q: "During the life of the GOOGL + MRVL FCN, MRVL dropped as low as 55% of its initial price before recovering to 61.4% at maturity. Was knock-in triggered?",
    opts: [
      "A) Yes — MRVL breached the 60% KI barrier during the term",
      "B) No — this FCN uses EKI, so only the price at maturity matters",
      "C) Yes — both stocks must be above the barrier at all times",
      "D) No — knock-in only applies to GOOGL, not MRVL"
    ],
    ans: 1,
    explain: "Because this FCN uses European Knock-In (EKI), the barrier is only checked at maturity. Even though MRVL dropped to 55% during the term (below the 60% KI barrier), it recovered to 61.4% by maturity — above the 60% barrier — so knock-in was NOT triggered. If this were AKI, the investor would have lost principal protection."
  },
  {
    q: "The FCN has Nominal $1,000,000, coupon 15% p.a., and 6-month maturity. No KI or KO is triggered. What does the investor receive?",
    opts: [
      "A) $1,000,000 — principal only",
      "B) $1,150,000 — principal + full year coupon",
      "C) $1,075,000 — principal + half-year coupon",
      "D) $75,000 — coupon only"
    ],
    ans: 2,
    explain: "No KI and no KO = best case scenario. The investor receives full principal ($1,000,000) plus the pro-rated coupon (15% x 6/12 x $1,000,000 = $75,000) = $1,075,000 total."
  }
];
var quizCurrent = 0;
var quizScore = 0;
var quizAnswered = false;

function initQuiz() {
  quizCurrent = 0;
  quizScore = 0;
  quizAnswered = false;
  renderQuizQuestion();
}

function renderQuizQuestion() {
  var container = document.getElementById('quiz-container');
  if (!container) return;
  if (quizCurrent >= quizData.length) {
    var pct = Math.round((quizScore / quizData.length) * 100);
    var emoji = pct === 100 ? '&#127942;' : pct >= 60 ? '&#128170;' : '&#128218;';
    var msg = pct === 100 ? 'Perfect score! You\'ve mastered FCN concepts.' : pct >= 60 ? 'Good job! Review the questions you missed.' : 'Keep studying — revisit the FCN slides and try again.';
    container.innerHTML = '<div style="text-align:center;padding:2rem;">'
      + '<div style="font-size:3rem;margin-bottom:1rem;">' + emoji + '</div>'
      + '<h4 style="margin:0 0 0.5rem 0;color:#1f2937;font-size:1.3rem;">Quiz Complete!</h4>'
      + '<div style="font-size:2rem;font-weight:bold;color:' + (pct >= 60 ? '#10b981' : '#ef4444') + ';margin:0.75rem 0;">' + quizScore + ' / ' + quizData.length + '</div>'
      + '<p style="color:#4b5563;margin:0 0 1.5rem 0;">' + msg + '</p>'
      + '<button onclick="initQuiz()" style="padding:0.6rem 1.5rem;background:#667eea;color:white;border:none;border-radius:8px;cursor:pointer;font-size:0.9rem;font-weight:600;"><i class="fas fa-redo"></i> Try Again</button>'
      + '</div>';
    return;
  }
  quizAnswered = false;
  var item = quizData[quizCurrent];
  var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">'
    + '<span style="font-size:0.8rem;color:#64748b;">Question ' + (quizCurrent + 1) + ' of ' + quizData.length + '</span>'
    + '<span style="font-size:0.8rem;color:#667eea;font-weight:600;">Score: ' + quizScore + '/' + quizData.length + '</span>'
    + '</div>';
  html += '<div style="display:flex;gap:0.25rem;margin-bottom:1.25rem;">';
  for (var p = 0; p < quizData.length; p++) {
    var c = p < quizCurrent ? '#10b981' : p === quizCurrent ? '#667eea' : '#e2e8f0';
    html += '<div style="flex:1;height:4px;background:' + c + ';border-radius:2px;"></div>';
  }
  html += '</div>';
  html += '<div style="padding:1.25rem;background:linear-gradient(135deg,#f0f4ff,#ede9fe);border-radius:12px;margin-bottom:1.25rem;">'
    + '<p style="margin:0;font-size:0.95rem;color:#1f2937;font-weight:500;line-height:1.5;">' + item.q + '</p></div>';
  html += '<div style="display:flex;flex-direction:column;gap:0.6rem;" id="quiz-options">';
  for (var i = 0; i < item.opts.length; i++) {
    html += '<button onclick="selectQuizAnswer(' + i + ')" id="quiz-opt-' + i + '" style="text-align:left;padding:0.75rem 1rem;background:white;border:2px solid #e2e8f0;border-radius:8px;cursor:pointer;font-size:0.85rem;color:#374151;transition:all 0.2s;">' + item.opts[i] + '</button>';
  }
  html += '</div>';
  html += '<div id="quiz-feedback" style="display:none;margin-top:1rem;"></div>';
  html += '<div id="quiz-next-btn" style="display:none;margin-top:1rem;text-align:right;">'
    + '<button onclick="nextQuizQuestion()" style="padding:0.5rem 1.25rem;background:#667eea;color:white;border:none;border-radius:8px;cursor:pointer;font-size:0.85rem;font-weight:600;">'
    + (quizCurrent < quizData.length - 1 ? 'Next Question <i class="fas fa-arrow-right"></i>' : 'See Results <i class="fas fa-trophy"></i>') + '</button></div>';
  container.innerHTML = html;
}

function selectQuizAnswer(idx) {
  if (quizAnswered) return;
  quizAnswered = true;
  var item = quizData[quizCurrent];
  var correct = idx === item.ans;
  if (correct) quizScore++;
  for (var i = 0; i < item.opts.length; i++) {
    var btn = document.getElementById('quiz-opt-' + i);
    if (!btn) continue;
    btn.style.cursor = 'default';
    if (i === item.ans) {
      btn.style.borderColor = '#10b981';
      btn.style.background = '#ecfdf5';
      btn.style.color = '#047857';
      btn.style.fontWeight = '600';
    } else if (i === idx && !correct) {
      btn.style.borderColor = '#ef4444';
      btn.style.background = '#fef2f2';
      btn.style.color = '#dc2626';
    } else {
      btn.style.opacity = '0.5';
    }
  }
  var fb = document.getElementById('quiz-feedback');
  if (fb) {
    var icon = correct ? '<i class="fas fa-check-circle" style="color:#10b981;"></i>' : '<i class="fas fa-times-circle" style="color:#ef4444;"></i>';
    var label = correct ? 'Correct!' : 'Not quite.';
    fb.innerHTML = '<div style="padding:1rem;background:' + (correct ? '#f0fdf4' : '#fef2f2') + ';border-radius:8px;border-left:4px solid ' + (correct ? '#10b981' : '#ef4444') + ';">'
      + '<div style="font-weight:600;margin-bottom:0.4rem;color:' + (correct ? '#047857' : '#dc2626') + ';">' + icon + ' ' + label + '</div>'
      + '<p style="margin:0;font-size:0.82rem;color:#4b5563;line-height:1.5;">' + item.explain + '</p></div>';
    fb.style.display = 'block';
  }
  var nb = document.getElementById('quiz-next-btn');
  if (nb) nb.style.display = 'block';
}

function nextQuizQuestion() {
  quizCurrent++;
  renderQuizQuestion();
}

// Close lesson viewer
function closeLessonViewer() {
  const modal = document.getElementById('lesson-viewer-modal');
  if (modal) {
    modal.classList.remove('active');
  }
  
  // Save progress before closing
  if (currentLessonId) {
    saveLessonProgress(currentLessonId, currentSlideIndex);
  }
}

// Save lesson progress
function saveLessonProgress(lessonId, slideIndex) {
  const progress = {
    lessonId,
    slideIndex,
    totalSlides,
    lastViewed: new Date().toISOString(),
    completed: slideIndex === totalSlides
  };
  
  localStorage.setItem(`lesson_progress_${lessonId}`, JSON.stringify(progress));
}

// Load lesson progress
function loadLessonProgress(lessonId) {
  const savedProgress = localStorage.getItem(`lesson_progress_${lessonId}`);
  if (savedProgress) {
    try {
      const progress = JSON.parse(savedProgress);
      if (progress.slideIndex && progress.slideIndex > 1) {
        // Restore to last viewed slide
        showSlide(progress.slideIndex);
        
        // Show notification
        const notification = document.createElement('div');
        notification.style.cssText = `
          position: fixed;
          top: 100px;
          right: 20px;
          background: #667eea;
          color: white;
          padding: 15px 20px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          z-index: 10000;
          animation: slideIn 0.3s ease;
        `;
        notification.innerHTML = `
          <i class="fas fa-info-circle"></i>
          Resumed from Slide ${progress.slideIndex}
          <button onclick="this.parentElement.remove()" style="background: transparent; border: none; color: white; margin-left: 10px; cursor: pointer;">
            <i class="fas fa-times"></i>
          </button>
        `;
        document.body.appendChild(notification);
        
        // Auto-remove after 3 seconds
        setTimeout(() => notification.remove(), 3000);
      }
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  }
}

// Mark lesson as complete
async function markLessonComplete() {
  if (!currentLessonId) return;
  
  try {
    // Save completion status
    const progress = {
      lessonId: currentLessonId,
      slideIndex: totalSlides,
      totalSlides,
      lastViewed: new Date().toISOString(),
      completed: true
    };
    
    localStorage.setItem(`lesson_progress_${currentLessonId}`, JSON.stringify(progress));
    
    // Show success message
    alert('✅ Lesson marked as complete! Great job!');
    
    // Optionally close viewer
    closeLessonViewer();
    
    // Reload dashboard to update progress
    if (currentUser && currentUser.role === 'student') {
      loadStudentDashboard(currentUser.id);
    }
    
  } catch (error) {
    console.error('Error marking lesson complete:', error);
    alert('Failed to mark lesson as complete');
  }
}

// Update renderLessonsList function to add view button
const originalRenderLessonsList = window.renderLessonsList;
window.renderLessonsList = function(lessons) {
  const html = lessons.map(lesson => `
    <div class="bg-white p-5 rounded-lg border border-gray-200 hover:shadow-md transition">
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <h4 class="font-semibold text-gray-800">Lesson ${lesson.lesson_number}: ${lesson.title}</h4>
          <p class="text-sm text-gray-600 mt-1">${lesson.description || 'No description'}</p>
          <span class="inline-block mt-2 px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">
            ${lesson.module}
          </span>
        </div>
        <div class="ml-4 flex gap-2">
          <button onclick="openLessonViewer(${lesson.id})" class="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition flex items-center gap-2">
            <i class="fas fa-book-open"></i>
            View Lesson
          </button>
        </div>
      </div>
    </div>
  `).join('');

  document.getElementById('lessons-list').innerHTML = html;
};

console.log('✅ Lesson Viewer initialized');


// ==================== QUICK CHECK-IN ====================

function showQuickCheckIn() {
  const modal = document.createElement('div');
  modal.id = 'quick-checkin-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          <i class="fas fa-qrcode text-indigo-600 mr-2"></i>Quick Check-In
        </h2>
        <button onclick="closeQuickCheckIn()" class="text-gray-500 hover:text-gray-700">
          <i class="fas fa-times text-2xl"></i>
        </button>
      </div>
      
      <div id="checkin-message" class="hidden mb-4 p-4 rounded-lg"></div>
      
      <form id="quick-checkin-form" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            <i class="fas fa-hashtag mr-1"></i>Session Code
          </label>
          <input type="text" id="session-code-input" required 
                 class="w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-2xl font-bold text-center tracking-widest"
                 placeholder="000000"
                 maxlength="6"
                 pattern="[0-9]{6}">
          <p class="text-xs text-gray-500 mt-2">Enter the 6-digit code displayed by your professor</p>
        </div>
        
        <button type="submit" class="w-full bg-indigo-600 text-white py-4 rounded-lg font-semibold hover:bg-indigo-700 transition shadow-lg">
          <i class="fas fa-check-circle mr-2"></i>Check In
        </button>
      </form>
      
      <div class="mt-6 p-4 bg-blue-50 rounded-lg">
        <p class="text-sm text-blue-800">
          <i class="fas fa-info-circle mr-2"></i>
          <strong>Tip:</strong> Ask your professor for today's session code. You can only check in once per lesson per day.
        </p>
      </div>
      
      <div class="mt-4 text-center">
        <p class="text-sm text-gray-600 mb-2">or</p>
        <button onclick="showQRScanner()" class="text-indigo-600 hover:text-indigo-800 font-semibold">
          <i class="fas fa-camera mr-2"></i>Scan QR Code
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Focus on input
  setTimeout(() => {
    document.getElementById('session-code-input').focus();
  }, 100);
  
  // Handle form submission
  document.getElementById('quick-checkin-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await performQuickCheckIn();
  });
}

function closeQuickCheckIn() {
  const modal = document.getElementById('quick-checkin-modal');
  if (modal) {
    modal.remove();
  }
}

async function performQuickCheckIn() {
  const sessionCode = document.getElementById('session-code-input').value.trim();
  const messageDiv = document.getElementById('checkin-message');
  const submitBtn = document.querySelector('#quick-checkin-form button[type="submit"]');
  
  if (!sessionCode || sessionCode.length !== 6) {
    showCheckinMessage('Please enter a valid 6-digit session code', 'error');
    return;
  }
  
  // Disable button
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Checking in...';
  
  try {
    // First, we need to find which lesson this session belongs to
    // Check with the API
    const response = await axios.post(`${API_BASE}/attendance/checkin`, {
      sessionCode: sessionCode
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      showCheckinMessage('✅ Check-in successful! Have a great class!', 'success');
      
      // Close modal after 2 seconds and reload dashboard
      setTimeout(() => {
        closeQuickCheckIn();
        loadDashboard(); // Reload to update attendance stats
      }, 2000);
    } else {
      showCheckinMessage(response.data.error || 'Check-in failed', 'error');
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-check-circle mr-2"></i>Check In';
    }
  } catch (error) {
    console.error('Check-in error:', error);
    const errorMsg = error.response?.data?.error || 'Check-in failed. Please try again.';
    showCheckinMessage(errorMsg, 'error');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-check-circle mr-2"></i>Check In';
  }
}

function showCheckinMessage(message, type) {
  const messageDiv = document.getElementById('checkin-message');
  messageDiv.className = `mb-4 p-4 rounded-lg ${type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`;
  messageDiv.innerHTML = `
    <div class="flex items-center">
      <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'} mr-2"></i>
      <span>${message}</span>
    </div>
  `;
  messageDiv.classList.remove('hidden');
}

// ==================== QR CODE SCANNER ====================

function showQRScanner() {
  closeQuickCheckIn();
  
  const modal = document.createElement('div');
  modal.id = 'qr-scanner-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          <i class="fas fa-camera text-indigo-600 mr-2"></i>Scan QR Code
        </h2>
        <button onclick="closeQRScanner()" class="text-gray-500 hover:text-gray-700">
          <i class="fas fa-times text-2xl"></i>
        </button>
      </div>
      
      <div id="qr-reader" class="mb-4 bg-black rounded-lg overflow-hidden" style="width: 100%; aspect-ratio: 1;"></div>
      
      <div id="qr-scan-message" class="hidden mb-4 p-4 rounded-lg"></div>
      
      <div class="p-4 bg-blue-50 rounded-lg">
        <p class="text-sm text-blue-800">
          <i class="fas fa-info-circle mr-2"></i>
          Point your camera at the QR code displayed by your professor
        </p>
      </div>
      
      <div class="mt-4 text-center">
        <button onclick="closeQRScanner(); showQuickCheckIn();" class="text-indigo-600 hover:text-indigo-800">
          <i class="fas fa-keyboard mr-2"></i>Enter code manually instead
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Use Html5Qrcode library for QR scanning
  if (typeof Html5Qrcode !== 'undefined') {
    const html5QrCode = new Html5Qrcode("qr-reader");
    
    html5QrCode.start(
      { facingMode: "environment" },
      {
        fps: 10,
        qrbox: { width: 250, height: 250 }
      },
      (decodedText, decodedResult) => {
        // QR code successfully scanned
        html5QrCode.stop().then(() => {
          // Extract session code from URL
          const url = new URL(decodedText);
          const sessionCode = url.searchParams.get('code');
          
          if (sessionCode) {
            closeQRScanner();
            // Auto check-in with scanned code
            performQRCheckIn(sessionCode);
          } else {
            showQRScanMessage('Invalid QR code. Please try again.', 'error');
          }
        });
      },
      (errorMessage) => {
        // QR code scan error (ignore, continuous scanning)
      }
    ).catch(err => {
      showQRScanMessage('Camera access denied. Please allow camera access or enter code manually.', 'error');
    });
    
    // Store reference for cleanup
    window.currentQRScanner = html5QrCode;
  } else {
    showQRScanMessage('QR scanner not available. Please enter code manually.', 'error');
    setTimeout(() => {
      closeQRScanner();
      showQuickCheckIn();
    }, 2000);
  }
}

function closeQRScanner() {
  if (window.currentQRScanner) {
    window.currentQRScanner.stop().catch(err => console.error('Error stopping scanner:', err));
    window.currentQRScanner = null;
  }
  
  const modal = document.getElementById('qr-scanner-modal');
  if (modal) modal.remove();
}

async function performQRCheckIn(sessionCode) {
  const modal = document.createElement('div');
  modal.id = 'qr-checkin-progress';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
      <i class="fas fa-spinner fa-spin text-5xl text-indigo-600 mb-4"></i>
      <p class="text-xl font-semibold text-gray-800">Checking in...</p>
      <p class="text-sm text-gray-600 mt-2">Session Code: ${sessionCode}</p>
    </div>
  `;
  document.body.appendChild(modal);
  
  try {
    const response = await axios.post(`${API_BASE}/attendance/checkin`, {
      sessionCode: sessionCode
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
          <i class="fas fa-check-circle text-6xl text-green-600 mb-4"></i>
          <p class="text-2xl font-bold text-gray-800 mb-2">Check-in Successful!</p>
          <p class="text-gray-600">Have a great class!</p>
        </div>
      `;
      
      setTimeout(() => {
        modal.remove();
        loadDashboard();
      }, 2000);
    } else {
      modal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
          <i class="fas fa-exclamation-circle text-6xl text-red-600 mb-4"></i>
          <p class="text-xl font-bold text-gray-800 mb-2">Check-in Failed</p>
          <p class="text-gray-600">${response.data.error}</p>
          <button onclick="document.getElementById('qr-checkin-progress').remove(); showQuickCheckIn();" 
                  class="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg">
            Try Again
          </button>
        </div>
      `;
    }
  } catch (error) {
    modal.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
        <i class="fas fa-exclamation-circle text-6xl text-red-600 mb-4"></i>
        <p class="text-xl font-bold text-gray-800 mb-2">Check-in Failed</p>
        <p class="text-gray-600">${error.response?.data?.error || 'Please try again'}</p>
        <button onclick="document.getElementById('qr-checkin-progress').remove(); showQuickCheckIn();" 
                class="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg">
          Try Again
        </button>
      </div>
    `;
  }
}

function showQRScanMessage(message, type) {
  const messageDiv = document.getElementById('qr-scan-message');
  if (messageDiv) {
    messageDiv.className = `mb-4 p-4 rounded-lg ${type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`;
    messageDiv.innerHTML = `
      <div class="flex items-center">
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'} mr-2"></i>
        <span>${message}</span>
      </div>
    `;
    messageDiv.classList.remove('hidden');
  }
}

// ==================== STUDENT ASSIGNMENTS ====================

let studentAssignments = [];
let uploadedFiles = [];

async function loadStudentAssignments() {
  try {
    const response = await axios.get(`${API_BASE}/assignments/student`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      studentAssignments = response.data.data || [];
      renderStudentAssignments();
    } else {
      throw new Error(response.data.error || 'Failed to load assignments');
    }
  } catch (error) {
    console.error('Error loading assignments:', error);
    const errorMsg = error.response?.data?.error || error.message || 'Unknown error';
    document.getElementById('dashboard-content').innerHTML = `
      <div class="text-center text-red-600 p-8">
        <i class="fas fa-exclamation-circle text-4xl mb-4"></i>
        <p>Failed to load assignments: ${errorMsg}</p>
        <button onclick="loadStudentDashboard()" class="mt-4 text-indigo-600 hover:text-indigo-800">
          <i class="fas fa-arrow-left mr-2"></i>Back to Dashboard
        </button>
      </div>
    `;
  }
}

function formatAssignmentDescription(text, options = {}) {
  if (!text) return '';
  const { truncate = false, maxLines = 3 } = options;
  
  const lines = text.split('\n').filter(l => l.trim());
  const formatted = lines.map(line => {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const content = trimmed.substring(2);
      return `<li class="flex items-start gap-2 ${truncate ? 'text-sm' : ''}">
        <span class="text-indigo-400 mt-0.5 flex-shrink-0"><i class="fas fa-chevron-right text-xs"></i></span>
        <span>${content}</span>
      </li>`;
    }
    if (/^\d+[\.\)]\s/.test(trimmed)) {
      const match = trimmed.match(/^(\d+)[\.\)]\s(.*)/);
      return `<li class="flex items-start gap-2 ${truncate ? 'text-sm' : ''}">
        <span class="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">${match[1]}</span>
        <span>${match[2]}</span>
      </li>`;
    }
    return `<p class="${truncate ? 'text-sm' : ''}">${trimmed}</p>`;
  });
  
  if (truncate && formatted.length > maxLines) {
    return `<div class="space-y-1.5">${formatted.slice(0, maxLines).join('')}<p class="text-xs text-gray-400 italic">...click to see full details</p></div>`;
  }
  
  const hasList = formatted.some(f => f.startsWith('<li'));
  if (hasList) {
    return `<ul class="space-y-2">${formatted.join('')}</ul>`;
  }
  return `<div class="space-y-2">${formatted.join('')}</div>`;
}

function renderStudentAssignments() {
  const now = new Date();
  
  const upcoming = studentAssignments.filter(a => !a.submission_id && new Date(a.due_date) >= now);
  const overdue = studentAssignments.filter(a => !a.submission_id && new Date(a.due_date) < now);
  const submitted = studentAssignments.filter(a => a.submission_id);
  const totalPoints = studentAssignments.reduce((s, a) => s + (a.total_points || 100), 0);
  const earnedPoints = submitted.reduce((s, a) => s + (a.final_grade || 0), 0);
  
  const contentArea = document.getElementById('dashboard-content');
  contentArea.innerHTML = `
    <div class="max-w-5xl mx-auto">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h2 class="text-3xl font-bold text-gray-900">My Assignments</h2>
          <p class="text-gray-500 mt-1">${studentAssignments.length} assignment${studentAssignments.length !== 1 ? 's' : ''} total</p>
        </div>
        <button onclick="loadStudentDashboard()" class="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
          <i class="fas fa-arrow-left text-sm"></i>
          <span>Dashboard</span>
        </button>
      </div>
      
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div class="relative overflow-hidden bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-100">
          <div class="absolute top-3 right-3 w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
            <i class="fas fa-clock text-amber-600"></i>
          </div>
          <div class="text-4xl font-extrabold text-amber-600">${upcoming.length}</div>
          <div class="text-amber-800 font-medium mt-1">To Do</div>
          <div class="mt-3 h-1.5 bg-amber-100 rounded-full overflow-hidden">
            <div class="h-full bg-amber-400 rounded-full" style="width: ${studentAssignments.length > 0 ? Math.round(upcoming.length / studentAssignments.length * 100) : 0}%"></div>
          </div>
        </div>
        <div class="relative overflow-hidden bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl p-5 border border-red-100">
          <div class="absolute top-3 right-3 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
            <i class="fas fa-exclamation-triangle text-red-500"></i>
          </div>
          <div class="text-4xl font-extrabold text-red-600">${overdue.length}</div>
          <div class="text-red-800 font-medium mt-1">Overdue</div>
          <div class="mt-3 h-1.5 bg-red-100 rounded-full overflow-hidden">
            <div class="h-full bg-red-400 rounded-full" style="width: ${studentAssignments.length > 0 ? Math.round(overdue.length / studentAssignments.length * 100) : 0}%"></div>
          </div>
        </div>
        <div class="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-5 border border-emerald-100">
          <div class="absolute top-3 right-3 w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
            <i class="fas fa-check-circle text-emerald-500"></i>
          </div>
          <div class="text-4xl font-extrabold text-emerald-600">${submitted.length}</div>
          <div class="text-emerald-800 font-medium mt-1">Submitted</div>
          <div class="mt-3 h-1.5 bg-emerald-100 rounded-full overflow-hidden">
            <div class="h-full bg-emerald-400 rounded-full" style="width: ${studentAssignments.length > 0 ? Math.round(submitted.length / studentAssignments.length * 100) : 0}%"></div>
          </div>
        </div>
      </div>
      
      <!-- Upcoming -->
      ${upcoming.length > 0 ? `
        <div class="mb-8">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
              <i class="fas fa-clock text-amber-600 text-sm"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-800">Upcoming</h3>
            <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">${upcoming.length}</span>
          </div>
          <div class="space-y-4">
            ${upcoming.map(a => renderAssignmentCard(a, 'upcoming')).join('')}
          </div>
        </div>
      ` : ''}
      
      <!-- Overdue -->
      ${overdue.length > 0 ? `
        <div class="mb-8">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
              <i class="fas fa-exclamation-triangle text-red-500 text-sm"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-800">Overdue</h3>
            <span class="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold">${overdue.length}</span>
          </div>
          <div class="space-y-4">
            ${overdue.map(a => renderAssignmentCard(a, 'overdue')).join('')}
          </div>
        </div>
      ` : ''}
      
      <!-- Submitted -->
      ${submitted.length > 0 ? `
        <div class="mb-8">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <i class="fas fa-check-circle text-emerald-500 text-sm"></i>
            </div>
            <h3 class="text-lg font-bold text-gray-800">Submitted</h3>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">${submitted.length}</span>
          </div>
          <div class="space-y-4">
            ${submitted.map(a => renderAssignmentCard(a, 'submitted')).join('')}
          </div>
        </div>
      ` : ''}
      
      ${studentAssignments.length === 0 ? `
        <div class="text-center py-16">
          <div class="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <i class="fas fa-clipboard-list text-3xl text-gray-400"></i>
          </div>
          <p class="text-gray-500 text-lg">No assignments available yet.</p>
          <p class="text-gray-400 text-sm mt-1">Check back later for new assignments from your professor.</p>
        </div>
      ` : ''}
    </div>
  `;
}

function renderAssignmentCard(assignment, status) {
  const dueDate = new Date(assignment.due_date);
  const now = new Date();
  const daysUntil = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
  const hoursUntil = Math.ceil((dueDate - now) / (1000 * 60 * 60));
  
  const statusConfig = {
    upcoming: { border: 'border-amber-400', bg: 'from-amber-50', icon: 'fa-clock', iconColor: 'text-amber-500' },
    overdue: { border: 'border-red-400', bg: 'from-red-50', icon: 'fa-exclamation-circle', iconColor: 'text-red-500' },
    submitted: { border: 'border-emerald-400', bg: 'from-emerald-50', icon: 'fa-check-circle', iconColor: 'text-emerald-500' }
  };
  const cfg = statusConfig[status] || statusConfig.upcoming;
  
  const typeConfig = {
    'lab': { bg: 'bg-purple-100 text-purple-700', icon: 'fa-flask' },
    'homework': { bg: 'bg-blue-100 text-blue-700', icon: 'fa-pencil-alt' },
    'exercise': { bg: 'bg-amber-100 text-amber-700', icon: 'fa-dumbbell' },
    'project': { bg: 'bg-pink-100 text-pink-700', icon: 'fa-project-diagram' },
    'quiz': { bg: 'bg-teal-100 text-teal-700', icon: 'fa-question-circle' }
  };
  const tc = typeConfig[assignment.type?.toLowerCase()] || { bg: 'bg-gray-100 text-gray-700', icon: 'fa-file-alt' };
  
  let urgencyBadge = '';
  if (status === 'upcoming') {
    if (hoursUntil <= 24 && hoursUntil > 0) {
      urgencyBadge = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold animate-pulse"><i class="fas fa-fire text-xs"></i>${hoursUntil}h left</span>`;
    } else if (daysUntil <= 3 && daysUntil > 0) {
      urgencyBadge = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold"><i class="fas fa-hourglass-half text-xs"></i>${daysUntil}d left</span>`;
    } else if (daysUntil <= 7) {
      urgencyBadge = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-semibold">${daysUntil}d left</span>`;
    }
  }

  const gradePct = assignment.final_grade !== null && assignment.final_grade !== undefined 
    ? Math.round((assignment.final_grade / (assignment.total_points || 100)) * 100) : null;
  
  return `
    <div class="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg hover:border-gray-300 transition-all duration-200">
      <div class="flex items-stretch">
        <!-- Left Accent -->
        <div class="w-1.5 bg-gradient-to-b ${cfg.bg} to-transparent flex-shrink-0" style="background: linear-gradient(to bottom, ${status === 'upcoming' ? '#f59e0b' : status === 'overdue' ? '#ef4444' : '#10b981'}, transparent)"></div>
        
        <!-- Main Content -->
        <div class="flex-1 p-5">
          <div class="flex items-start justify-between gap-4">
            <div class="flex-1 min-w-0">
              <!-- Tags Row -->
              <div class="flex items-center flex-wrap gap-2 mb-2.5">
                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${tc.bg}">
                  <i class="fas ${tc.icon} text-xs"></i>
                  ${(assignment.type || 'ASSIGNMENT').toUpperCase()}
                </span>
                ${assignment.ai_grading_enabled ? `
                  <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700">
                    <i class="fas fa-robot text-xs"></i>AI Graded
                  </span>
                ` : ''}
                ${urgencyBadge}
              </div>
              
              <!-- Title -->
              <h4 class="font-bold text-gray-900 text-lg leading-tight group-hover:text-indigo-700 transition-colors">${assignment.title}</h4>
              
              <!-- Lesson Link -->
              ${assignment.lesson_title ? `
                <div class="flex items-center gap-1.5 mt-1.5">
                  <i class="fas fa-book-open text-indigo-400 text-xs"></i>
                  <span class="text-sm text-indigo-500 font-medium">${assignment.lesson_title}</span>
                </div>
              ` : ''}
              
              <!-- Description -->
              ${assignment.description ? `
                <div class="text-gray-500 mt-2.5 leading-relaxed">${formatAssignmentDescription(assignment.description, { truncate: true, maxLines: 2 })}</div>
              ` : ''}
            </div>
            
            <!-- Right Side: Points & Date -->
            <div class="flex flex-col items-end gap-2 flex-shrink-0">
              <div class="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 rounded-xl">
                <i class="fas fa-star text-indigo-400 text-xs"></i>
                <span class="text-lg font-bold text-indigo-600">${assignment.total_points || 100}</span>
                <span class="text-xs text-indigo-400 font-medium">pts</span>
              </div>
              <div class="flex items-center gap-1.5 text-gray-400 text-sm">
                <i class="far fa-calendar-alt text-xs"></i>
                <span>${dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
              ${gradePct !== null ? `
                <div class="mt-1 flex items-center gap-2">
                  <div class="w-12 h-12 rounded-full flex items-center justify-center border-3 ${gradePct >= 80 ? 'border-emerald-400 bg-emerald-50' : gradePct >= 60 ? 'border-yellow-400 bg-yellow-50' : 'border-red-400 bg-red-50'}" style="border-width: 3px">
                    <span class="text-sm font-bold ${gradePct >= 80 ? 'text-emerald-600' : gradePct >= 60 ? 'text-yellow-600' : 'text-red-600'}">${gradePct}%</span>
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
          
          <!-- Footer: Actions -->
          <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
            <div class="text-xs text-gray-400">
              ${status === 'submitted' ? `
                <span class="inline-flex items-center gap-1">
                  <i class="fas fa-check text-emerald-400"></i>
                  ${assignment.submission_status === 'graded' ? 'Graded' : 'Awaiting grade'}
                </span>
                ${(assignment.max_attempts || 1) > 1 ? `
                  <span class="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold">
                    <i class="fas fa-layer-group text-xs"></i>
                    Attempt ${assignment.attempt_count || 1} of ${assignment.max_attempts}
                  </span>
                ` : ''}
              ` : status === 'overdue' ? `
                <span class="inline-flex items-center gap-1 text-red-400">
                  <i class="fas fa-exclamation-circle"></i>
                  Past due date
                </span>
              ` : `
                <span class="inline-flex items-center gap-1">
                  <i class="far fa-clock"></i>
                  Due ${dueDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
                ${(assignment.max_attempts || 1) > 1 ? `
                  <span class="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold">
                    <i class="fas fa-layer-group text-xs"></i>
                    ${assignment.max_attempts} attempts allowed
                  </span>
                ` : ''}
              `}
            </div>
            <div class="flex gap-2">
              ${status === 'submitted' ? `
                <button onclick="viewSubmission(${assignment.id})" 
                        class="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 border border-gray-200 transition-all text-sm font-medium">
                  <i class="fas fa-eye text-xs"></i>View
                </button>
                ${(assignment.attempt_count || 1) < (assignment.max_attempts || 1) ? `
                  <button onclick="openSubmissionModal(${assignment.id})" 
                          class="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all text-sm font-medium shadow-sm">
                    <i class="fas fa-redo text-xs"></i>Resubmit
                  </button>
                ` : ''}
              ` : `
                <button onclick="openSubmissionModal(${assignment.id})" 
                        class="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all text-sm font-medium shadow-sm shadow-indigo-200 hover:shadow-indigo-300">
                  <i class="fas fa-paper-plane text-xs"></i>Start Assignment
                </button>
              `}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function openSubmissionModal(assignmentId) {
  const assignment = studentAssignments.find(a => a.id === assignmentId);
  if (!assignment) return;
  
  uploadedFiles = [];
  
  let questions = [];
  let existingAnswers = [];
  
  try {
    const response = await axios.get(`${API_BASE}/assignments/${assignmentId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data.success) {
      questions = response.data.data.assignment.questions || [];
      if (response.data.data.submission?.answers) {
        existingAnswers = response.data.data.submission.answers;
      }
    }
  } catch (error) {
    console.error('Error loading assignment details:', error);
  }
  
  const hasQuestions = questions.length > 0;
  
  const modal = document.createElement('div');
  modal.id = 'submission-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
      <div class="p-6 border-b">
        <div class="flex justify-between items-start">
          <div>
            <h2 class="text-2xl font-bold text-gray-800">Submit Assignment</h2>
            <p class="text-gray-600 mt-1">${assignment.title}</p>
          </div>
          <button onclick="closeSubmissionModal()" class="text-gray-400 hover:text-gray-600 text-2xl">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
      
      <div class="p-6 space-y-6">
        <!-- Assignment Details -->
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-gray-500">Due Date:</span>
              <span class="font-semibold ml-2">${new Date(assignment.due_date).toLocaleString()}</span>
            </div>
            <div>
              <span class="text-gray-500">Points:</span>
              <span class="font-semibold ml-2">${assignment.total_points || 100}</span>
            </div>
          </div>
          ${assignment.description ? `
            <div class="text-gray-700 mt-3 leading-relaxed">${formatAssignmentDescription(assignment.description)}</div>
          ` : ''}
          ${assignment.ai_grading_enabled ? `
            <div class="mt-3 flex items-center text-sm text-purple-700">
              <i class="fas fa-robot mr-2"></i>
              This assignment uses AI-powered grading
            </div>
          ` : ''}
        </div>
        
        ${hasQuestions ? `
          <!-- Questions Progress -->
          <div class="bg-indigo-50 rounded-xl p-4 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                <i class="fas fa-list-ol text-indigo-600"></i>
              </div>
              <div>
                <div class="font-semibold text-indigo-900">${questions.length} Question${questions.length > 1 ? 's' : ''}</div>
                <div class="text-sm text-indigo-600">Total: ${questions.reduce((sum, q) => sum + (q.points || 0), 0)} points</div>
              </div>
            </div>
            <div class="flex gap-1">
              ${questions.map((q, idx) => `
                <a href="#question-${q.id}" class="w-8 h-8 rounded-full border-2 border-indigo-200 flex items-center justify-center text-xs font-bold text-indigo-600 hover:bg-indigo-100 transition-colors cursor-pointer">${idx + 1}</a>
              `).join('')}
            </div>
          </div>
          
          <!-- Questions Section -->
          <div id="questions-section" class="space-y-5">
            ${questions.map((q, idx) => {
              const existingAnswer = existingAnswers.find(a => a.questionId === q.id)?.answer || '';
              const typeIcon = q.type === 'multiple_choice' ? 'fa-list-ul' : q.type === 'short_answer' ? 'fa-font' : 'fa-align-left';
              const typeLabel = q.type === 'multiple_choice' ? 'Multiple Choice' : q.type === 'short_answer' ? 'Short Answer' : 'Essay';
              const typeBg = q.type === 'multiple_choice' ? 'bg-blue-50 text-blue-700' : q.type === 'short_answer' ? 'bg-amber-50 text-amber-700' : 'bg-violet-50 text-violet-700';
              return `
                <div id="question-${q.id}" class="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div class="bg-gradient-to-r from-gray-50 to-white px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                      <span class="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold">${idx + 1}</span>
                      <span class="px-2.5 py-1 rounded-full text-xs font-medium ${typeBg}">
                        <i class="fas ${typeIcon} mr-1"></i>${typeLabel}
                      </span>
                    </div>
                    <span class="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-semibold">${q.points} pt${q.points !== 1 ? 's' : ''}</span>
                  </div>
                  <div class="p-5">
                    <p class="text-gray-800 text-base leading-relaxed mb-5">${q.text}</p>
                    ${q.type === 'multiple_choice' && q.options ? `
                      <div class="space-y-2.5">
                        ${q.options.map((opt, optIdx) => `
                          <label class="group flex items-center p-3.5 border-2 rounded-xl cursor-pointer transition-all
                            ${existingAnswer === opt ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-200' : 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50'}">
                            <div class="choice-circle flex items-center justify-center w-7 h-7 rounded-full border-2 mr-3.5 flex-shrink-0 transition-colors
                              ${existingAnswer === opt ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300 group-hover:border-indigo-400'}">
                              ${existingAnswer === opt ? '<i class="fas fa-check text-white text-xs"></i>' : ''}
                            </div>
                            <input type="radio" name="q_${q.id}" value="${opt}" 
                                   ${existingAnswer === opt ? 'checked' : ''}
                                   class="sr-only">
                            <span class="text-gray-700 text-sm leading-relaxed">${opt}</span>
                          </label>
                        `).join('')}
                      </div>
                    ` : q.type === 'short_answer' ? `
                      <input type="text" id="answer_${q.id}" 
                             class="w-full border-2 border-gray-200 rounded-xl p-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-gray-800 placeholder-gray-400"
                             placeholder="Type your answer here..."
                             value="${existingAnswer}">
                    ` : `
                      <textarea id="answer_${q.id}" rows="6" 
                                class="w-full border-2 border-gray-200 rounded-xl p-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors text-gray-800 placeholder-gray-400"
                                placeholder="Write your detailed answer here...">${existingAnswer}</textarea>
                      <div class="mt-2 text-xs text-gray-400 flex items-center gap-1.5">
                        <i class="fas fa-info-circle"></i>
                        Provide a thorough explanation to maximize your score
                      </div>
                    `}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
        
          <!-- File Upload Area (always shown) -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              ${hasQuestions ? 'Attach Files (Optional)' : 'Upload Files <span class="text-red-500">*</span>'}
            </label>
            <p class="text-sm text-gray-500 mb-3">${hasQuestions ? 'Upload screenshots or supporting documents for your answers' : 'Upload your assignment files'}</p>
            <div id="file-drop-zone" 
                 class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors cursor-pointer"
                 ondragover="handleDragOver(event)" 
                 ondragleave="handleDragLeave(event)" 
                 ondrop="handleFileDrop(event)"
                 onclick="document.getElementById('file-input').click()">
              <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-3"></i>
              <p class="text-gray-600">Drag & drop files here or click to browse</p>
              <p class="text-sm text-gray-400 mt-2">All file types accepted (Max 10MB each)</p>
              <input type="file" id="file-input" class="hidden" multiple accept="*/*" onchange="handleFileSelect(event)">
            </div>
            
            <!-- Uploaded Files List -->
            <div id="uploaded-files-list" class="mt-4 space-y-2"></div>
          </div>
          
          <!-- Notes -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea id="submission-notes" rows="4" 
                      class="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Add any comments or explanations for your submission..."></textarea>
          </div>
      </div>
      
      <div class="p-6 border-t bg-gray-50 flex justify-end gap-3">
        <button onclick="closeSubmissionModal()" 
                class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
          Cancel
        </button>
        <button onclick="${hasQuestions ? `submitQuestionAnswers(${assignmentId}, ${JSON.stringify(questions).replace(/"/g, '&quot;')})` : `submitAssignment(${assignmentId})`}" 
                class="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
          <i class="fas fa-paper-plane mr-2"></i>Submit Assignment
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  if (hasQuestions) {
    modal.querySelectorAll('label').forEach(label => {
      const radio = label.querySelector('input[type="radio"]');
      if (!radio) return;
      label.addEventListener('click', function() {
        const name = radio.name;
        modal.querySelectorAll(`input[name="${name}"]`).forEach(r => {
          const lbl = r.closest('label');
          if (lbl) {
            lbl.classList.remove('border-indigo-500', 'bg-indigo-50', 'ring-1', 'ring-indigo-200');
            lbl.classList.add('border-gray-200');
            const circle = lbl.querySelector('.choice-circle');
            if (circle) {
              circle.classList.remove('border-indigo-600', 'bg-indigo-600');
              circle.classList.add('border-gray-300');
              circle.innerHTML = '';
            }
          }
        });
        this.classList.remove('border-gray-200');
        this.classList.add('border-indigo-500', 'bg-indigo-50', 'ring-1', 'ring-indigo-200');
        const circle = this.querySelector('.choice-circle');
        if (circle) {
          circle.classList.remove('border-gray-300');
          circle.classList.add('border-indigo-600', 'bg-indigo-600');
          circle.innerHTML = '<i class="fas fa-check text-white text-xs"></i>';
        }
      });
    });
  }
}

function closeSubmissionModal() {
  const modal = document.getElementById('submission-modal');
  if (modal) modal.remove();
  uploadedFiles = [];
}

function handleDragOver(e) {
  e.preventDefault();
  e.currentTarget.classList.add('border-indigo-500', 'bg-indigo-50');
}

function handleDragLeave(e) {
  e.preventDefault();
  e.currentTarget.classList.remove('border-indigo-500', 'bg-indigo-50');
}

function handleFileDrop(e) {
  e.preventDefault();
  e.currentTarget.classList.remove('border-indigo-500', 'bg-indigo-50');
  
  const files = e.dataTransfer.files;
  addFiles(files);
}

function handleFileSelect(e) {
  const files = e.target.files;
  addFiles(files);
}

function addFiles(files) {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf', 
                        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                        'application/msword'];
  
  for (const file of files) {
    if (file.size > maxSize) {
      alert(`File "${file.name}" is too large. Maximum size is 10MB.`);
      continue;
    }
    
    if (!allowedTypes.includes(file.type)) {
      alert(`File "${file.name}" is not a supported type. Use PNG, JPG, PDF, or DOCX.`);
      continue;
    }
    
    // Check for duplicates
    if (uploadedFiles.some(f => f.name === file.name && f.size === file.size)) {
      continue;
    }
    
    uploadedFiles.push(file);
  }
  
  renderUploadedFiles();
}

function renderUploadedFiles() {
  const container = document.getElementById('uploaded-files-list');
  if (!container) return;
  
  if (uploadedFiles.length === 0) {
    container.innerHTML = '';
    return;
  }
  
  container.innerHTML = uploadedFiles.map((file, index) => {
    const icon = file.type.includes('image') ? 'fa-image text-blue-500' :
                 file.type.includes('pdf') ? 'fa-file-pdf text-red-500' :
                 'fa-file-word text-blue-700';
    
    const size = file.size < 1024 ? `${file.size} B` :
                 file.size < 1024 * 1024 ? `${(file.size / 1024).toFixed(1)} KB` :
                 `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
    
    return `
      <div class="flex items-center justify-between bg-gray-50 rounded-lg p-3">
        <div class="flex items-center gap-3">
          <i class="fas ${icon} text-xl"></i>
          <div>
            <div class="font-medium text-gray-800">${file.name}</div>
            <div class="text-sm text-gray-500">${size}</div>
          </div>
        </div>
        <button onclick="removeFile(${index})" class="text-red-500 hover:text-red-700">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;
  }).join('');
}

function removeFile(index) {
  uploadedFiles.splice(index, 1);
  renderUploadedFiles();
}

async function submitAssignment(assignmentId) {
  if (uploadedFiles.length === 0) {
    alert('Please upload at least one file.');
    return;
  }
  
  const notes = document.getElementById('submission-notes')?.value || '';
  
  const formData = new FormData();
  formData.append('assignment_id', assignmentId);
  formData.append('submission_text', notes);
  
  for (const file of uploadedFiles) {
    formData.append('files', file);
  }
  
  try {
    const submitBtn = document.querySelector('#submission-modal button[onclick^="submitAssignment"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Submitting...';
    }
    
    const response = await axios.post(`${API_BASE}/assignments/submit`, formData, {
      headers: { 
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    
    if (response.data.success) {
      closeSubmissionModal();
      
      // Show success message
      const successModal = document.createElement('div');
      successModal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
      successModal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md">
          <i class="fas fa-check-circle text-6xl text-green-500 mb-4"></i>
          <h3 class="text-2xl font-bold text-gray-800 mb-2">Submitted!</h3>
          <p class="text-gray-600">Your assignment has been submitted successfully.</p>
          <p class="text-sm text-gray-500 mt-2">${response.data.data.filesUploaded} file(s) uploaded</p>
          ${response.data.data.maxAttempts > 1 ? `<p class="text-sm text-indigo-600 mt-1">Attempt ${response.data.data.attemptNumber} of ${response.data.data.maxAttempts}</p>` : ''}
        </div>
      `;
      document.body.appendChild(successModal);
      
      setTimeout(() => {
        successModal.remove();
        loadStudentAssignments();
      }, 2000);
    } else {
      alert(response.data.error || 'Failed to submit assignment');
    }
  } catch (error) {
    console.error('Submit error:', error);
    alert(error.response?.data?.error || 'Failed to submit assignment. Please try again.');
  }
}

async function viewSubmission(assignmentId) {
  try {
    const response = await axios.get(`${API_BASE}/assignments/${assignmentId}/my-submission`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (!response.data.success || !response.data.data) {
      alert('Submission not found');
      return;
    }
    
    const submission = response.data.data;
    const assignment = studentAssignments.find(a => a.id === assignmentId);
    


    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.id = 'view-submission-modal';

    function renderSubmissionDetails(sub) {
      const detailsContainer = modal.querySelector('#submission-details-content');
      if (!detailsContainer) return;
      detailsContainer.innerHTML = `
          <div class="flex items-center gap-4">
            <span class="px-3 py-1 rounded-full text-sm font-semibold ${
              sub.status === 'graded' ? 'bg-green-100 text-green-800' :
              sub.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
              'bg-gray-100 text-gray-800'
            }">
              ${sub.status?.toUpperCase() || 'SUBMITTED'}
            </span>
            <span class="text-gray-500">
              Submitted: ${new Date(sub.submitted_at).toLocaleString()}
            </span>
            ${sub.attempt_number ? `<span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">Attempt ${sub.attempt_number}</span>` : ''}
          </div>
          
          ${sub.final_grade !== null && sub.final_grade !== undefined ? `
            <div class="bg-green-50 border border-green-200 rounded-lg p-4">
              <div class="text-3xl font-bold text-green-600">
                ${sub.final_grade}/${sub.total_points || submission.total_points || 100}
              </div>
              <div class="text-green-700">Final Grade</div>
            </div>
          ` : ''}

          ${sub.submission_text ? `
            <div>
              <h4 class="font-semibold text-gray-800 mb-3">Notes</h4>
              <div class="bg-gray-50 rounded-lg p-4 text-gray-700 whitespace-pre-wrap">${sub.submission_text}</div>
            </div>
          ` : ''}

          ${sub.files && sub.files.length > 0 ? `
            <div>
              <h4 class="font-semibold text-gray-800 mb-3">Uploaded Files</h4>
              <div class="space-y-2">
                ${sub.files.map(f => `
                  <div class="flex items-center gap-3 bg-gray-50 rounded-lg p-3">
                    <i class="fas ${f.file_type?.includes('image') ? 'fa-image text-blue-500' : 
                                    f.file_type?.includes('pdf') ? 'fa-file-pdf text-red-500' : 
                                    'fa-file text-gray-500'}"></i>
                    <div>
                      <div class="font-medium">${f.file_name}</div>
                      <div class="text-sm text-gray-500">${(f.file_size / 1024).toFixed(1)} KB</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${sub.questions && sub.questions.length > 0 && sub.answers && sub.answers.length > 0 ? `
            <div>
              <h4 class="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <i class="fas fa-pencil-alt text-indigo-600"></i>
                Your Answers
              </h4>
              <div class="space-y-3">
                ${sub.questions.map((q, idx) => {
                  const answer = sub.answers.find(a => a.questionId === q.id);
                  const aiResult = sub.ai_feedback?.results?.find(r => r.questionId === q.id || r.questionId === idx + 1);
                  const typeIcon = q.type === 'multiple_choice' ? 'fa-list-ul' : q.type === 'short_answer' ? 'fa-font' : 'fa-align-left';
                  const typeBg = q.type === 'multiple_choice' ? 'bg-blue-50 text-blue-700' : q.type === 'short_answer' ? 'bg-amber-50 text-amber-700' : 'bg-violet-50 text-violet-700';
                  return `
                    <div class="border border-gray-200 rounded-xl overflow-hidden">
                      <div class="bg-gradient-to-r from-gray-50 to-white px-4 py-2.5 border-b border-gray-100 flex items-center justify-between">
                        <div class="flex items-center gap-2">
                          <span class="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">${idx + 1}</span>
                          <span class="px-2 py-0.5 rounded-full text-xs font-medium ${typeBg}">
                            <i class="fas ${typeIcon} mr-1"></i>${q.type === 'multiple_choice' ? 'MC' : q.type === 'short_answer' ? 'Short' : 'Essay'}
                          </span>
                        </div>
                        <span class="text-xs font-semibold text-indigo-600">${q.points} pts</span>
                      </div>
                      <div class="p-4">
                        <p class="text-sm text-gray-800 font-medium mb-3">${q.text}</p>
                        <div class="bg-indigo-50 border border-indigo-100 rounded-lg p-3">
                          <div class="text-xs text-indigo-500 font-medium mb-1">Your Answer</div>
                          <p class="text-sm text-gray-700">${answer?.answer || '<span class="italic text-gray-400">No answer provided</span>'}</p>
                        </div>
                        ${aiResult ? `
                          <div class="mt-2 bg-purple-50 border border-purple-100 rounded-lg p-3">
                            <div class="flex items-center justify-between mb-1">
                              <div class="text-xs text-purple-500 font-medium"><i class="fas fa-robot mr-1"></i>AI Feedback</div>
                              <span class="text-xs font-bold ${aiResult.score === aiResult.maxScore ? 'text-green-600' : 'text-orange-600'}">${aiResult.score}/${aiResult.maxScore}</span>
                            </div>
                            <p class="text-xs text-gray-600">${aiResult.feedback}</p>
                          </div>
                        ` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          ${sub.ai_feedback ? `
            <div>
              <h4 class="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <i class="fas fa-robot text-purple-600"></i>
                AI Grading Results
              </h4>
              <div class="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-5 space-y-5">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-4">
                    <div class="w-16 h-16 rounded-full bg-white border-4 ${(sub.ai_feedback.percentage || 0) >= 80 ? 'border-green-400' : (sub.ai_feedback.percentage || 0) >= 60 ? 'border-yellow-400' : 'border-red-400'} flex items-center justify-center">
                      <span class="text-xl font-bold ${(sub.ai_feedback.percentage || 0) >= 80 ? 'text-green-600' : (sub.ai_feedback.percentage || 0) >= 60 ? 'text-yellow-600' : 'text-red-600'}">${sub.ai_feedback.percentage || 0}%</span>
                    </div>
                    <div>
                      <div class="text-2xl font-bold text-purple-800">${sub.ai_feedback.totalScore || 0}/${sub.ai_feedback.maxScore || 100}</div>
                      <div class="text-sm text-purple-600">Total Score</div>
                    </div>
                  </div>
                </div>
                ${sub.ai_feedback.overallFeedback ? `
                  <div class="mt-3 pt-3 border-t border-purple-200">
                    <p class="text-purple-800">${sub.ai_feedback.overallFeedback}</p>
                  </div>
                ` : ''}
              </div>
            </div>
          ` : ''}

          ${sub.professor_comments || sub.feedback ? `
            <div>
              <h4 class="font-semibold text-gray-800 mb-2">Professor Feedback</h4>
              <p class="text-gray-600 bg-yellow-50 rounded-lg p-3">${sub.professor_comments || sub.feedback}</p>
            </div>
          ` : ''}
      `;
    }

    modal.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b">
          <div class="flex justify-between items-start">
            <div>
              <h2 class="text-2xl font-bold text-gray-800">Submission Details</h2>
              <p class="text-gray-600 mt-1">${assignment?.title || 'Assignment'}</p>
            </div>
            <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600 text-2xl">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>

        ${submission.all_attempts && submission.all_attempts.length > 1 ? `
        <div class="px-6 pt-4">
          <h4 class="font-semibold text-gray-700 mb-2 text-sm">Attempt History</h4>
          <div class="flex flex-wrap gap-2" id="attempt-history-tabs">
            ${submission.all_attempts.map(a => `
              <button data-attempt-id="${a.id}" 
                      class="attempt-tab px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${a.id === submission.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'}">
                Attempt ${a.attempt_number}
                ${a.status === 'graded' ? `<span class="ml-1 text-xs">(${a.final_grade !== null ? a.final_grade + ' pts' : 'Graded'})</span>` : ''}
              </button>
            `).join('')}
          </div>
        </div>
        ` : ''}
        
        <div class="p-6 space-y-6" id="submission-details-content">
        </div>
        
        <div class="p-6 border-t bg-gray-50 flex justify-end">
          <button onclick="this.closest('.fixed').remove()" 
                  class="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
            Close
          </button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    renderSubmissionDetails(submission);

    if (submission.all_attempts && submission.all_attempts.length > 1) {
      const tabs = modal.querySelectorAll('.attempt-tab');
      tabs.forEach(tab => {
        tab.addEventListener('click', async function() {
          const attemptId = this.dataset.attemptId;
          tabs.forEach(t => {
            t.className = 'attempt-tab px-3 py-1.5 rounded-lg text-sm font-medium border transition-all bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600';
          });
          this.className = 'attempt-tab px-3 py-1.5 rounded-lg text-sm font-medium border transition-all bg-indigo-600 text-white border-indigo-600';
          
          const attempt = submission.all_attempts.find(a => String(a.id) === String(attemptId));
          if (attempt && String(attempt.id) === String(submission.id)) {
            renderSubmissionDetails(submission);
          } else if (attempt) {
            try {
              const resp = await axios.get(`${API_BASE}/assignments/${assignmentId}/submission/${attemptId}`, {
                headers: { Authorization: `Bearer ${authToken}` }
              });
              if (resp.data.success && resp.data.data) {
                renderSubmissionDetails(resp.data.data);
              }
            } catch (e) {
              renderSubmissionDetails({ ...attempt, questions: submission.questions, answers: [], files: [] });
            }
          }
        });
      });
    }
  } catch (error) {
    console.error('Error loading submission:', error);
    alert('Failed to load submission details');
  }
}

async function submitQuestionAnswers(assignmentId, questions) {
  const answers = [];
  
  for (const q of questions) {
    let answer = '';
    
    if (q.type === 'multiple_choice') {
      const selected = document.querySelector(`input[name="q_${q.id}"]:checked`);
      answer = selected ? selected.value : '';
    } else {
      const input = document.getElementById(`answer_${q.id}`);
      answer = input ? input.value : '';
    }
    
    answers.push({
      questionId: q.id,
      answer: answer
    });
  }
  
  const unanswered = answers.filter(a => !a.answer.trim()).length;
  if (unanswered > 0 && !confirm(`You have ${unanswered} unanswered question(s). Continue anyway?`)) {
    return;
  }
  
  const submitBtn = document.querySelector('#submission-modal button[onclick*="submitQuestionAnswers"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Submitting...';
  }
  
  try {
    const formData = new FormData();
    formData.append('answers', JSON.stringify(answers));
    
    const notes = document.getElementById('submission-notes')?.value || '';
    if (notes) formData.append('notes', notes);
    
    if (uploadedFiles.length > 0) {
      for (const file of uploadedFiles) {
        formData.append('files', file);
      }
    }
    
    const response = await axios.post(`${API_BASE}/assignments/${assignmentId}/submit-answers`, formData, {
      headers: { 
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    
    if (response.data.success) {
      closeSubmissionModal();
      
      const attemptInfo = response.data.data.maxAttempts > 1 ? ` (Attempt ${response.data.data.attemptNumber} of ${response.data.data.maxAttempts})` : '';
      if (response.data.data.autoGraded && response.data.data.gradingResult) {
        const result = response.data.data.gradingResult;
        alert(`Assignment submitted and graded!${attemptInfo}\n\nScore: ${result.totalScore}/${result.maxScore} (${result.percentage}%)\n\n${result.overallFeedback}`);
      } else {
        alert('Assignment submitted successfully!' + attemptInfo);
      }
      
      await loadStudentAssignments();
    }
  } catch (error) {
    console.error('Error submitting answers:', error);
    alert(error.response?.data?.error || 'Failed to submit answers. Please try again.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Submit Assignment';
    }
  }
}

// ==================== Q&A FUNCTIONALITY ====================

let studentQuestions = [];
let availableLessons = [];

async function loadQuestions() {
  try {
    const response = await axios.get(`${API_BASE}/qa/questions`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      studentQuestions = response.data.data.questions || [];
      renderQuestionsView();
    }
  } catch (error) {
    console.error('Error loading questions:', error);
    document.getElementById('dashboard-content').innerHTML = `
      <div class="text-center text-red-600 p-8">
        <i class="fas fa-exclamation-circle text-4xl mb-4"></i>
        <p>Failed to load questions. Please try again.</p>
        <button onclick="loadStudentDashboard()" class="mt-4 text-indigo-600 hover:text-indigo-800">
          <i class="fas fa-arrow-left mr-2"></i>Back to Dashboard
        </button>
      </div>
    `;
  }
}

let questionsViewTab = 'my';

function renderQuestionsView() {
  const myQuestions = studentQuestions.filter(q => q.student_id === currentUser.id);
  const communityQuestions = studentQuestions.filter(q => q.is_public && q.student_id !== currentUser.id);
  const displayQuestions = questionsViewTab === 'my' ? myQuestions : communityQuestions;
  const openQuestions = displayQuestions.filter(q => q.status === 'open');
  const resolvedQuestions = displayQuestions.filter(q => q.status === 'resolved');
  
  const html = `
    <div class="max-w-4xl mx-auto">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          <i class="fas fa-question-circle text-teal-600 mr-2"></i>Questions
        </h2>
        <div class="flex gap-3">
          <button onclick="showAskQuestionModal()" class="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition">
            <i class="fas fa-plus mr-2"></i>Ask Question
          </button>
          <button onclick="loadStudentDashboard()" class="text-indigo-600 hover:text-indigo-800">
            <i class="fas fa-arrow-left mr-2"></i>Back to Dashboard
          </button>
        </div>
      </div>
      
      <div class="flex border-b mb-6">
        <button onclick="questionsViewTab='my'; renderQuestionsView()" 
                class="px-6 py-3 font-semibold text-sm ${questionsViewTab === 'my' ? 'border-b-2 border-teal-600 text-teal-600' : 'text-gray-500 hover:text-gray-700'}">
          <i class="fas fa-user mr-2"></i>My Questions (${myQuestions.length})
        </button>
        <button onclick="questionsViewTab='community'; renderQuestionsView()" 
                class="px-6 py-3 font-semibold text-sm ${questionsViewTab === 'community' ? 'border-b-2 border-teal-600 text-teal-600' : 'text-gray-500 hover:text-gray-700'}">
          <i class="fas fa-users mr-2"></i>Community Questions (${communityQuestions.length})
        </button>
      </div>
      
      <div class="grid grid-cols-2 gap-4 mb-8">
        <div class="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg">
          <div class="text-3xl font-bold text-orange-600">${openQuestions.length}</div>
          <div class="text-orange-700">Open Questions</div>
        </div>
        <div class="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
          <div class="text-3xl font-bold text-green-600">${resolvedQuestions.length}</div>
          <div class="text-green-700">Resolved</div>
        </div>
      </div>
      
      ${openQuestions.length > 0 ? `
        <div class="mb-8">
          <h3 class="text-lg font-semibold text-orange-700 mb-4">
            <i class="fas fa-clock mr-2"></i>Open Questions (${openQuestions.length})
          </h3>
          <div class="space-y-4">
            ${openQuestions.map(q => renderQuestionCard(q)).join('')}
          </div>
        </div>
      ` : ''}
      
      ${resolvedQuestions.length > 0 ? `
        <div class="mb-8">
          <h3 class="text-lg font-semibold text-green-700 mb-4">
            <i class="fas fa-check-circle mr-2"></i>Resolved (${resolvedQuestions.length})
          </h3>
          <div class="space-y-4">
            ${resolvedQuestions.map(q => renderQuestionCard(q)).join('')}
          </div>
        </div>
      ` : ''}
      
      ${displayQuestions.length === 0 ? `
        <div class="text-center text-gray-500 py-12 bg-white rounded-lg shadow">
          <i class="fas fa-question-circle text-4xl mb-4 text-gray-300"></i>
          ${questionsViewTab === 'my' ? `
            <p class="mb-4">You haven't asked any questions yet.</p>
            <button onclick="showAskQuestionModal()" class="bg-teal-600 text-white px-6 py-2 rounded-lg hover:bg-teal-700">
              <i class="fas fa-plus mr-2"></i>Ask Your First Question
            </button>
          ` : `
            <p class="mb-4">No community questions yet from your cohort.</p>
          `}
        </div>
      ` : ''}
    </div>
  `;
  
  document.getElementById('dashboard-content').innerHTML = html;
}

function escapeHtmlSafe(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function renderQuestionCard(question) {
  const statusColor = question.status === 'open' ? 'border-orange-400' : 'border-green-400';
  const statusBadge = question.status === 'open' 
    ? '<span class="px-2 py-1 rounded text-xs font-semibold bg-orange-100 text-orange-800">Open</span>'
    : '<span class="px-2 py-1 rounded text-xs font-semibold bg-green-100 text-green-800">Resolved</span>';
  const visibilityBadge = question.is_public
    ? '<span class="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800"><i class="fas fa-globe mr-1"></i>Public</span>'
    : '<span class="px-2 py-1 rounded text-xs font-semibold bg-gray-100 text-gray-600"><i class="fas fa-lock mr-1"></i>Private</span>';
  const isOwnQuestion = question.student_id === currentUser.id;
  
  return `
    <div class="bg-white rounded-lg shadow-md border-l-4 ${statusColor} p-4 hover:shadow-lg transition-shadow cursor-pointer" onclick="viewQuestion(${question.id})">
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <div class="flex items-center gap-2 mb-2">
            ${statusBadge}
            ${visibilityBadge}
            ${question.lesson_title ? `
              <span class="px-2 py-1 rounded text-xs bg-indigo-100 text-indigo-800">
                <i class="fas fa-book mr-1"></i>${escapeHtmlSafe(question.lesson_title)}
              </span>
            ` : ''}
          </div>
          <h4 class="font-semibold text-gray-800 text-lg">${escapeHtmlSafe(question.title)}</h4>
          ${!isOwnQuestion ? `<p class="text-xs text-gray-500 mt-1">Asked by ${escapeHtmlSafe(question.student_name || 'Student')}</p>` : ''}
          <p class="text-gray-600 text-sm mt-2 line-clamp-2">${escapeHtmlSafe(question.content)}</p>
          <div class="flex items-center gap-4 mt-3 text-sm text-gray-500">
            <span><i class="fas fa-clock mr-1"></i>${new Date(question.created_at).toLocaleDateString()}</span>
            <span><i class="fas fa-comment mr-1"></i>${question.reply_count || 0} replies</span>
          </div>
        </div>
        <i class="fas fa-chevron-right text-gray-400 text-xl ml-4"></i>
      </div>
    </div>
  `;
}

async function showAskQuestionModal() {
  try {
    const response = await axios.get(`${API_BASE}/lessons`);
    if (response.data.success) {
      availableLessons = response.data.data.lessons || [];
    }
  } catch (error) {
    console.error('Error loading lessons:', error);
    availableLessons = [];
  }
  
  const modal = document.createElement('div');
  modal.id = 'ask-question-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
      <div class="p-6 border-b">
        <div class="flex justify-between items-start">
          <div>
            <h2 class="text-2xl font-bold text-gray-800">
              <i class="fas fa-question-circle text-teal-600 mr-2"></i>Ask a Question
            </h2>
            <p class="text-gray-600 mt-1">Get help from your professor or classmates</p>
          </div>
          <button onclick="closeAskQuestionModal()" class="text-gray-400 hover:text-gray-600 text-2xl">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
      
      <div class="p-6 space-y-6">
        <div id="question-error" class="hidden bg-red-100 text-red-700 p-4 rounded-lg"></div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Related Lesson (Optional)
          </label>
          <select id="question-lesson" class="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500">
            <option value="">-- General Question --</option>
            ${availableLessons.map(l => `
              <option value="${l.id}">Lesson ${l.lesson_number}: ${l.title}</option>
            `).join('')}
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Visibility</label>
          <div class="flex items-center gap-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="question-visibility" value="private" checked class="text-teal-600 focus:ring-teal-500">
              <span class="flex items-center gap-1 text-sm">
                <i class="fas fa-lock text-gray-500"></i> Private
              </span>
            </label>
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="question-visibility" value="public" class="text-teal-600 focus:ring-teal-500">
              <span class="flex items-center gap-1 text-sm">
                <i class="fas fa-globe text-blue-500"></i> Public
              </span>
            </label>
            <span class="text-xs text-gray-500 ml-2">Public questions are visible to all classmates in your cohort</span>
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Question Title <span class="text-red-500">*</span>
          </label>
          <input type="text" id="question-title" required 
                 class="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                 placeholder="Brief summary of your question">
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Details <span class="text-red-500">*</span>
          </label>
          <textarea id="question-content" rows="6" required
                    class="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    placeholder="Describe your question in detail. Include any relevant context or what you've already tried."></textarea>
        </div>
      </div>
      
      <div class="p-6 border-t bg-gray-50 flex justify-end gap-3">
        <button onclick="closeAskQuestionModal()" 
                class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
          Cancel
        </button>
        <button onclick="submitQuestionForm()" 
                class="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">
          <i class="fas fa-paper-plane mr-2"></i>Submit Question
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
}

function closeAskQuestionModal() {
  const modal = document.getElementById('ask-question-modal');
  if (modal) modal.remove();
}

async function submitQuestionForm() {
  const title = document.getElementById('question-title').value.trim();
  const content = document.getElementById('question-content').value.trim();
  const lessonId = document.getElementById('question-lesson').value || null;
  const visibilityRadio = document.querySelector('input[name="question-visibility"]:checked');
  const isPublic = visibilityRadio ? visibilityRadio.value === 'public' : false;
  const errorDiv = document.getElementById('question-error');
  
  if (!title || !content) {
    errorDiv.textContent = 'Please fill in both title and details.';
    errorDiv.classList.remove('hidden');
    return;
  }
  
  await submitQuestion(title, content, lessonId, isPublic);
}

async function submitQuestion(title, content, lessonId, isPublic = false) {
  const submitBtn = document.querySelector('#ask-question-modal button[onclick="submitQuestionForm()"]');
  const errorDiv = document.getElementById('question-error');
  
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Submitting...';
  }
  
  try {
    const response = await axios.post(`${API_BASE}/qa/questions`, {
      title,
      content,
      lesson_id: lessonId ? parseInt(lessonId) : null,
      is_public: isPublic
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      closeAskQuestionModal();
      
      const successModal = document.createElement('div');
      successModal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
      successModal.innerHTML = `
        <div class="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md">
          <i class="fas fa-check-circle text-6xl text-green-500 mb-4"></i>
          <h3 class="text-2xl font-bold text-gray-800 mb-2">Question Submitted!</h3>
          <p class="text-gray-600">Your question has been posted. You'll be notified when someone replies.</p>
        </div>
      `;
      document.body.appendChild(successModal);
      
      setTimeout(() => {
        successModal.remove();
        loadQuestions();
      }, 2000);
    } else {
      errorDiv.textContent = response.data.error || 'Failed to submit question';
      errorDiv.classList.remove('hidden');
    }
  } catch (error) {
    console.error('Error submitting question:', error);
    errorDiv.textContent = error.response?.data?.error || 'Failed to submit question. Please try again.';
    errorDiv.classList.remove('hidden');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Submit Question';
    }
  }
}

async function viewQuestion(questionId) {
  const question = studentQuestions.find(q => q.id === questionId);
  if (!question) {
    await loadQuestions();
    return;
  }
  
  const modal = document.createElement('div');
  modal.id = 'view-question-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
      <div class="p-6 border-b">
        <div class="flex justify-between items-start">
          <div>
            <div class="flex items-center gap-2 mb-2">
              ${question.status === 'open' 
                ? '<span class="px-2 py-1 rounded text-xs font-semibold bg-orange-100 text-orange-800">Open</span>'
                : '<span class="px-2 py-1 rounded text-xs font-semibold bg-green-100 text-green-800">Resolved</span>'}
              ${question.is_public
                ? '<span class="px-2 py-1 rounded text-xs font-semibold bg-blue-100 text-blue-800"><i class="fas fa-globe mr-1"></i>Public</span>'
                : '<span class="px-2 py-1 rounded text-xs font-semibold bg-gray-100 text-gray-600"><i class="fas fa-lock mr-1"></i>Private</span>'}
              ${question.lesson_title ? `
                <span class="px-2 py-1 rounded text-xs bg-indigo-100 text-indigo-800">
                  <i class="fas fa-book mr-1"></i>${escapeHtmlSafe(question.lesson_title)}
                </span>
              ` : ''}
            </div>
            <h2 class="text-xl font-bold text-gray-800">${escapeHtmlSafe(question.title)}</h2>
            <p class="text-sm text-gray-500 mt-1">
              Asked on ${new Date(question.created_at).toLocaleDateString()} at ${new Date(question.created_at).toLocaleTimeString()}
            </p>
          </div>
          <button onclick="closeViewQuestionModal()" class="text-gray-400 hover:text-gray-600 text-2xl">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
      
      <div class="p-6">
        <div class="bg-gray-50 rounded-lg p-4 mb-6">
          <p class="text-gray-700 whitespace-pre-wrap">${escapeHtmlSafe(question.content)}</p>
        </div>
        
        <!-- Replies Section -->
        <div class="mb-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">
            <i class="fas fa-comments mr-2 text-teal-600"></i>Replies (${question.replies?.length || 0})
          </h3>
          
          ${question.replies && question.replies.length > 0 ? `
            <div class="space-y-4">
              ${question.replies.map(reply => `
                <div class="border-l-4 ${reply.author_role === 'professor' || reply.author_role === 'admin' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 bg-white'} rounded-lg p-4">
                  <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center gap-2">
                      <span class="font-semibold text-gray-800">${escapeHtmlSafe(reply.author_name)}</span>
                      ${reply.author_role === 'professor' || reply.author_role === 'admin' ? `
                        <span class="px-2 py-0.5 rounded text-xs bg-indigo-200 text-indigo-800">
                          <i class="fas fa-user-tie mr-1"></i>${escapeHtmlSafe(reply.author_role)}
                        </span>
                      ` : ''}
                    </div>
                    <span class="text-sm text-gray-500">${new Date(reply.created_at).toLocaleDateString()}</span>
                  </div>
                  <p class="text-gray-700 whitespace-pre-wrap">${escapeHtmlSafe(reply.content)}</p>
                </div>
              `).join('')}
            </div>
          ` : `
            <p class="text-gray-500 text-center py-4">No replies yet. Check back later!</p>
          `}
        </div>
        
        ${question.student_id === currentUser.id ? `
        <!-- Add Reply Form (only for own questions) -->
        <div class="border-t pt-6">
          <h4 class="font-semibold text-gray-800 mb-3">Add a Follow-up</h4>
          <textarea id="reply-content-${questionId}" rows="3" 
                    class="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 mb-3"
                    placeholder="Add more details or respond to a reply..."></textarea>
          <button onclick="addReply(${questionId})" 
                  class="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 transition">
            <i class="fas fa-reply mr-2"></i>Post Reply
          </button>
        </div>
        ` : ''}
      </div>
      
      <div class="p-6 border-t bg-gray-50 flex justify-end">
        <button onclick="closeViewQuestionModal()" 
                class="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
          Close
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
}

function closeViewQuestionModal() {
  const modal = document.getElementById('view-question-modal');
  if (modal) modal.remove();
}

async function addReply(questionId) {
  const textarea = document.getElementById(`reply-content-${questionId}`);
  const content = textarea?.value.trim();
  
  if (!content) {
    alert('Please enter a reply.');
    return;
  }
  
  try {
    const response = await axios.post(`${API_BASE}/qa/questions/${questionId}/replies`, {
      content
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      closeViewQuestionModal();
      await loadQuestions();
      
      const updatedQuestion = studentQuestions.find(q => q.id === questionId);
      if (updatedQuestion) {
        viewQuestion(questionId);
      }
    } else {
      alert(response.data.error || 'Failed to add reply');
    }
  } catch (error) {
    console.error('Error adding reply:', error);
    alert(error.response?.data?.error || 'Failed to add reply. Please try again.');
  }
}

// ==================== ANNOUNCEMENTS FUNCTIONALITY ====================

let studentAnnouncements = [];

async function loadAnnouncements() {
  try {
    const response = await axios.get(`${API_BASE}/qa/announcements`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      studentAnnouncements = response.data.data.announcements || [];
      renderAnnouncementsView();
    }
  } catch (error) {
    console.error('Error loading announcements:', error);
    document.getElementById('dashboard-content').innerHTML = `
      <div class="text-center text-red-600 p-8">
        <i class="fas fa-exclamation-circle text-4xl mb-4"></i>
        <p>Failed to load announcements. Please try again.</p>
        <button onclick="loadStudentDashboard()" class="mt-4 text-indigo-600 hover:text-indigo-800">
          <i class="fas fa-arrow-left mr-2"></i>Back to Dashboard
        </button>
      </div>
    `;
  }
}

function renderAnnouncementsView() {
  const unreadAnnouncements = studentAnnouncements.filter(a => !a.is_read);
  const readAnnouncements = studentAnnouncements.filter(a => a.is_read);
  
  const html = `
    <div class="max-w-4xl mx-auto">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          <i class="fas fa-bullhorn text-blue-600 mr-2"></i>Announcements
        </h2>
        <button onclick="loadStudentDashboard()" class="text-indigo-600 hover:text-indigo-800">
          <i class="fas fa-arrow-left mr-2"></i>Back to Dashboard
        </button>
      </div>
      
      <!-- Stats -->
      <div class="grid grid-cols-2 gap-4 mb-8">
        <div class="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
          <div class="text-3xl font-bold text-red-600">${unreadAnnouncements.length}</div>
          <div class="text-red-700">Unread</div>
        </div>
        <div class="bg-gray-50 border-l-4 border-gray-500 p-4 rounded-lg">
          <div class="text-3xl font-bold text-gray-600">${readAnnouncements.length}</div>
          <div class="text-gray-700">Read</div>
        </div>
      </div>
      
      <!-- Unread Announcements -->
      ${unreadAnnouncements.length > 0 ? `
        <div class="mb-8">
          <h3 class="text-lg font-semibold text-red-700 mb-4">
            <i class="fas fa-bell mr-2"></i>New (${unreadAnnouncements.length})
          </h3>
          <div class="space-y-4">
            ${unreadAnnouncements.map(a => renderAnnouncementCard(a, false)).join('')}
          </div>
        </div>
      ` : ''}
      
      <!-- Read Announcements -->
      ${readAnnouncements.length > 0 ? `
        <div class="mb-8">
          <h3 class="text-lg font-semibold text-gray-700 mb-4">
            <i class="fas fa-check mr-2"></i>Previously Read (${readAnnouncements.length})
          </h3>
          <div class="space-y-4">
            ${readAnnouncements.map(a => renderAnnouncementCard(a, true)).join('')}
          </div>
        </div>
      ` : ''}
      
      ${studentAnnouncements.length === 0 ? `
        <div class="text-center text-gray-500 py-12 bg-white rounded-lg shadow">
          <i class="fas fa-bullhorn text-4xl mb-4 text-gray-300"></i>
          <p>No announcements yet.</p>
        </div>
      ` : ''}
    </div>
  `;
  
  document.getElementById('dashboard-content').innerHTML = html;
}

function renderAnnouncementCard(announcement, isRead) {
  const borderColor = isRead ? 'border-gray-300' : 'border-blue-500';
  const bgColor = isRead ? 'bg-white' : 'bg-blue-50';
  
  return `
    <div class="${bgColor} rounded-lg shadow-md border-l-4 ${borderColor} p-4 hover:shadow-lg transition-shadow cursor-pointer" 
         onclick="viewAnnouncement(${announcement.id})">
      <div class="flex justify-between items-start">
        <div class="flex-1">
          <div class="flex items-center gap-2 mb-2">
            ${!isRead ? '<span class="px-2 py-1 rounded text-xs font-semibold bg-red-100 text-red-800">New</span>' : ''}
            ${announcement.is_global ? `
              <span class="px-2 py-1 rounded text-xs bg-purple-100 text-purple-800">
                <i class="fas fa-globe mr-1"></i>Global
              </span>
            ` : ''}
          </div>
          <h4 class="font-semibold text-gray-800 text-lg">${announcement.title}</h4>
          <p class="text-gray-600 text-sm mt-2 line-clamp-2">${announcement.content}</p>
          <div class="flex items-center gap-4 mt-3 text-sm text-gray-500">
            <span><i class="fas fa-user mr-1"></i>${announcement.author_name || 'Professor'}</span>
            <span><i class="fas fa-clock mr-1"></i>${new Date(announcement.created_at).toLocaleDateString()}</span>
          </div>
        </div>
        <i class="fas fa-chevron-right text-gray-400 text-xl ml-4"></i>
      </div>
    </div>
  `;
}

async function viewAnnouncement(announcementId) {
  const announcement = studentAnnouncements.find(a => a.id === announcementId);
  if (!announcement) return;
  
  if (!announcement.is_read) {
    await markAnnouncementRead(announcementId);
  }
  
  const modal = document.createElement('div');
  modal.id = 'view-announcement-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
      <div class="p-6 border-b">
        <div class="flex justify-between items-start">
          <div>
            <div class="flex items-center gap-2 mb-2">
              ${announcement.is_global ? `
                <span class="px-2 py-1 rounded text-xs bg-purple-100 text-purple-800">
                  <i class="fas fa-globe mr-1"></i>Global
                </span>
              ` : ''}
            </div>
            <h2 class="text-xl font-bold text-gray-800">${announcement.title}</h2>
            <p class="text-sm text-gray-500 mt-1">
              Posted by ${announcement.author_name || 'Professor'} on ${new Date(announcement.created_at).toLocaleDateString()}
            </p>
          </div>
          <button onclick="closeViewAnnouncementModal()" class="text-gray-400 hover:text-gray-600 text-2xl">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
      
      <div class="p-6">
        <div class="prose max-w-none">
          <p class="text-gray-700 whitespace-pre-wrap">${announcement.content}</p>
        </div>
      </div>
      
      <div class="p-6 border-t bg-gray-50 flex justify-end">
        <button onclick="closeViewAnnouncementModal()" 
                class="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
          Close
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
}

function closeViewAnnouncementModal() {
  const modal = document.getElementById('view-announcement-modal');
  if (modal) modal.remove();
}

async function markAnnouncementRead(announcementId) {
  try {
    await axios.post(`${API_BASE}/qa/announcements/${announcementId}/read`, {}, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    const announcement = studentAnnouncements.find(a => a.id === announcementId);
    if (announcement) {
      announcement.is_read = true;
    }
  } catch (error) {
    console.error('Error marking announcement as read:', error);
  }
}

function escapeNotificationHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function loadNotificationCount() {
  try {
    const response = await axios.get(`${API_BASE}/qa/notifications/unread-count`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data.success) {
      const count = response.data.data.unreadCount || 0;
      const badge = document.getElementById('notification-badge');
      if (badge) {
        if (count > 0) {
          badge.textContent = count > 99 ? '99+' : count;
          badge.classList.remove('hidden');
        } else {
          badge.classList.add('hidden');
        }
      }
    }
  } catch (error) {
    console.error('Error loading notification count:', error);
  }
}

async function toggleNotificationDropdown() {
  const dropdown = document.getElementById('notification-dropdown');
  if (!dropdown) return;
  
  if (dropdown.classList.contains('hidden')) {
    dropdown.classList.remove('hidden');
    await loadNotifications();
  } else {
    dropdown.classList.add('hidden');
  }
}

async function loadNotifications() {
  try {
    const response = await axios.get(`${API_BASE}/qa/notifications`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data.success) {
      const notifications = response.data.data.notifications || [];
      const list = document.getElementById('notification-list');
      if (!list) return;
      
      if (notifications.length === 0) {
        list.innerHTML = '<div class="p-4 text-center text-gray-500 text-sm">No notifications yet</div>';
        return;
      }
      
      list.innerHTML = notifications.slice(0, 20).map(n => {
        const safeMessage = escapeNotificationHtml(n.message);
        return `
        <div class="p-3 hover:bg-gray-50 cursor-pointer ${n.is_read ? 'opacity-60' : ''}" 
             onclick="event.stopPropagation(); handleNotificationClick(${n.id}, ${n.reference_id}, '${n.reference_type || ''}')">
          <div class="flex items-start gap-2">
            <i class="fas ${n.type === 'professor_reply' ? 'fa-reply text-indigo-500' : n.type === 'new_question' ? 'fa-question-circle text-teal-500' : 'fa-comment text-blue-500'} mt-1"></i>
            <div class="flex-1 min-w-0">
              <p class="text-sm text-gray-800 ${n.is_read ? '' : 'font-semibold'}">${safeMessage}</p>
              <p class="text-xs text-gray-500 mt-1">${new Date(n.created_at).toLocaleDateString()} ${new Date(n.created_at).toLocaleTimeString()}</p>
            </div>
            ${!n.is_read ? '<span class="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>' : ''}
          </div>
        </div>
      `;}).join('');
    }
  } catch (error) {
    console.error('Error loading notifications:', error);
  }
}

async function handleNotificationClick(notificationId, referenceId, referenceType) {
  try {
    await axios.post(`${API_BASE}/qa/notifications/${notificationId}/read`, {}, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    loadNotificationCount();
  } catch (error) {
    console.error('Error marking notification as read:', error);
  }
  
  const dropdown = document.getElementById('notification-dropdown');
  if (dropdown) dropdown.classList.add('hidden');
  
  if (referenceType === 'question' && referenceId) {
    await loadQuestions();
    viewQuestion(referenceId);
  }
}

async function markAllNotificationsRead() {
  try {
    await axios.post(`${API_BASE}/qa/notifications/read-all`, {}, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    loadNotificationCount();
    await loadNotifications();
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
  }
}

async function loadStudentPerformance() {
  const content = document.getElementById('dashboard-content');
  content.innerHTML = `
    <div class="text-center py-12">
      <i class="fas fa-spinner fa-spin text-4xl text-indigo-600"></i>
      <p class="mt-4 text-gray-600">Loading performance data...</p>
    </div>
  `;

  try {
    const response = await axios.get(`${API_BASE}/dashboard/student/${currentUser.id}/performance`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      renderStudentPerformance(response.data.data);
    } else {
      content.innerHTML = `
        <div class="text-center py-12">
          <i class="fas fa-exclamation-circle text-4xl text-red-600"></i>
          <p class="mt-4 text-gray-600">${response.data.error || 'Failed to load performance data'}</p>
          <button onclick="loadStudentDashboard()" class="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Back to Dashboard</button>
        </div>
      `;
    }
  } catch (error) {
    console.error('Load student performance error:', error);
    content.innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-exclamation-circle text-4xl text-red-600"></i>
        <p class="mt-4 text-gray-600">Failed to load performance data</p>
        <button onclick="loadStudentDashboard()" class="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Back to Dashboard</button>
      </div>
    `;
  }
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function getStatusBadge(status) {
  const badges = {
    present: '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Present</span>',
    absent: '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Absent</span>',
    late: '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">Late</span>',
    excused: '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Excused</span>'
  };
  return badges[status] || `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">${status}</span>`;
}

function getSubmissionStatusBadge(assignment) {
  if (assignment.submission_status === 'graded') {
    return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Graded</span>';
  }
  if (assignment.submission_status === 'submitted') {
    return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Submitted</span>';
  }
  if (assignment.submission_status === 'draft') {
    return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">Draft</span>';
  }
  if (assignment.due_date && new Date(assignment.due_date) < new Date()) {
    return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Overdue</span>';
  }
  return '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">Pending</span>';
}

function getGradeColor(percent) {
  if (percent >= 80) return 'text-green-600';
  if (percent >= 60) return 'text-amber-600';
  return 'text-red-600';
}

function renderStudentPerformance(data) {
  const { attendance, assignments } = data;

  const attendanceRows = attendance.records.length > 0
    ? attendance.records.map(r => `
        <tr class="border-b border-gray-100 hover:bg-gray-50">
          <td class="py-3 px-4 text-sm text-gray-800">${new Date(r.attendance_date).toLocaleDateString()}</td>
          <td class="py-3 px-4 text-sm text-gray-600">${r.lesson_title ? `Lesson ${r.lesson_number}: ${escapeHtml(r.lesson_title)}` : '-'}</td>
          <td class="py-3 px-4">${getStatusBadge(r.status)}</td>
          <td class="py-3 px-4 text-sm text-gray-500">${r.check_in_time ? new Date(r.check_in_time).toLocaleTimeString() : '-'}</td>
        </tr>
      `).join('')
    : '<tr><td colspan="4" class="py-8 text-center text-gray-500">No attendance records found</td></tr>';

  const assignmentRows = assignments.records.length > 0
    ? assignments.records.map(a => {
        const grade = a.final_grade ?? a.ai_grade ?? a.grade;
        const gradeDisplay = grade !== null && grade !== undefined ? `${grade}/${a.total_points}` : '-';
        const gradePercent = grade !== null && grade !== undefined ? Math.round((grade / a.total_points) * 100) : null;
        return `
          <tr class="border-b border-gray-100 hover:bg-gray-50">
            <td class="py-3 px-4">
              <div class="text-sm font-medium text-gray-800">${escapeHtml(a.title)}</div>
              <div class="text-xs text-gray-500">${(a.type || 'assignment').toUpperCase()}${a.lesson_title ? ` | Lesson ${a.lesson_number}` : ''}</div>
            </td>
            <td class="py-3 px-4">${getSubmissionStatusBadge(a)}</td>
            <td class="py-3 px-4 text-sm text-gray-600">${a.submitted_at ? new Date(a.submitted_at).toLocaleDateString() : '-'}</td>
            <td class="py-3 px-4 text-sm text-gray-600">${a.attempt_count || 0}</td>
            <td class="py-3 px-4 text-sm font-semibold ${gradePercent !== null ? getGradeColor(gradePercent) : 'text-gray-400'}">${gradeDisplay}</td>
            <td class="py-3 px-4 text-sm text-gray-600">${a.due_date ? new Date(a.due_date).toLocaleDateString() : '-'}</td>
          </tr>
        `;
      }).join('')
    : '<tr><td colspan="6" class="py-8 text-center text-gray-500">No assignments found</td></tr>';

  const gradedAssignments = assignments.records.filter(a => a.submission_status === 'graded');
  const gradesRows = gradedAssignments.length > 0
    ? gradedAssignments.map(a => {
        const finalGrade = a.final_grade ?? a.ai_grade ?? a.grade;
        const gradePercent = finalGrade !== null && finalGrade !== undefined ? Math.round((finalGrade / a.total_points) * 100) : null;
        return `
          <div class="bg-white border border-gray-200 rounded-lg p-4 mb-3">
            <div class="flex items-center justify-between mb-2">
              <h4 class="font-semibold text-gray-800">${escapeHtml(a.title)}</h4>
              <span class="text-lg font-bold ${gradePercent !== null ? getGradeColor(gradePercent) : 'text-gray-400'}">
                ${finalGrade !== null && finalGrade !== undefined ? `${finalGrade}/${a.total_points}` : '-'}
                ${gradePercent !== null ? `<span class="text-sm font-normal ml-1">(${gradePercent}%)</span>` : ''}
              </span>
            </div>
            <div class="text-xs text-gray-500 mb-2">${(a.type || 'assignment').toUpperCase()}${a.lesson_title ? ` | Lesson ${a.lesson_number}: ${escapeHtml(a.lesson_title)}` : ''}</div>
            ${a.ai_grade !== null && a.ai_grade !== undefined ? `<div class="text-sm text-gray-600"><span class="font-medium">AI Grade:</span> ${a.ai_grade}/${a.total_points}</div>` : ''}
            ${a.final_grade !== null && a.final_grade !== undefined && a.ai_grade !== null && a.ai_grade !== undefined ? `<div class="text-sm text-gray-600"><span class="font-medium">Final Grade:</span> ${a.final_grade}/${a.total_points}</div>` : ''}
            ${a.feedback ? `<div class="mt-2 text-sm text-gray-600 bg-gray-50 rounded p-2"><span class="font-medium">Feedback:</span> ${escapeHtml(a.feedback)}</div>` : ''}
            ${a.professor_comments ? `<div class="mt-2 text-sm text-gray-600 bg-blue-50 rounded p-2"><span class="font-medium">Professor Comments:</span> ${escapeHtml(a.professor_comments)}</div>` : ''}
          </div>
        `;
      }).join('')
    : '<p class="text-gray-500 text-center py-8">No graded assignments yet</p>';

  const html = `
    <div class="mb-6">
      <button onclick="loadStudentDashboard()" class="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium">
        <i class="fas fa-arrow-left mr-2"></i>Back to Dashboard
      </button>
    </div>

    <div class="mb-8">
      <h2 class="text-3xl font-bold text-gray-800 mb-2"><i class="fas fa-chart-bar mr-3 text-emerald-600"></i>My Performance</h2>
      <p class="text-gray-600">Comprehensive view of your academic performance</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Attendance Rate</p>
            <p class="text-3xl font-bold ${attendance.summary.rate >= 80 ? 'text-green-600' : attendance.summary.rate >= 60 ? 'text-amber-600' : 'text-red-600'}">${attendance.summary.rate}%</p>
            <p class="text-xs text-gray-500 mt-1">${attendance.summary.present} present / ${attendance.summary.total} total</p>
          </div>
          <i class="fas fa-user-check text-3xl text-green-200"></i>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Submission Rate</p>
            <p class="text-3xl font-bold ${assignments.summary.submissionRate >= 80 ? 'text-green-600' : assignments.summary.submissionRate >= 60 ? 'text-amber-600' : 'text-red-600'}">${assignments.summary.submissionRate}%</p>
            <p class="text-xs text-gray-500 mt-1">${assignments.summary.submitted} / ${assignments.summary.total} assignments</p>
          </div>
          <i class="fas fa-paper-plane text-3xl text-blue-200"></i>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Average Grade</p>
            <p class="text-3xl font-bold ${assignments.summary.averageGrade >= 80 ? 'text-green-600' : assignments.summary.averageGrade >= 60 ? 'text-amber-600' : 'text-red-600'}">${assignments.summary.averageGrade}%</p>
            <p class="text-xs text-gray-500 mt-1">${assignments.summary.graded} graded</p>
          </div>
          <i class="fas fa-graduation-cap text-3xl text-purple-200"></i>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Overdue</p>
            <p class="text-3xl font-bold ${assignments.summary.overdue > 0 ? 'text-red-600' : 'text-green-600'}">${assignments.summary.overdue}</p>
            <p class="text-xs text-gray-500 mt-1">${assignments.summary.pending} pending</p>
          </div>
          <i class="fas fa-exclamation-triangle text-3xl text-red-200"></i>
        </div>
      </div>
    </div>

    <div class="mb-6">
      <div class="flex border-b border-gray-200">
        <button onclick="switchPerformanceTab('attendance')" id="perf-tab-attendance" class="px-6 py-3 text-sm font-medium border-b-2 border-emerald-600 text-emerald-600">
          <i class="fas fa-user-check mr-2"></i>Attendance History
        </button>
        <button onclick="switchPerformanceTab('submissions')" id="perf-tab-submissions" class="px-6 py-3 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700">
          <i class="fas fa-clipboard-list mr-2"></i>Submissions Overview
        </button>
        <button onclick="switchPerformanceTab('grades')" id="perf-tab-grades" class="px-6 py-3 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700">
          <i class="fas fa-star mr-2"></i>Grades Summary
        </button>
      </div>
    </div>

    <div id="perf-section-attendance">
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <div class="p-4 border-b border-gray-200 bg-gray-50">
          <div class="flex items-center gap-4 text-sm">
            <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-green-500 inline-block"></span> Present: ${attendance.summary.present}</span>
            <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-red-500 inline-block"></span> Absent: ${attendance.summary.absent}</span>
            <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-amber-500 inline-block"></span> Late: ${attendance.summary.late}</span>
            <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-blue-500 inline-block"></span> Excused: ${attendance.summary.excused}</span>
          </div>
        </div>
        <table class="w-full">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200">
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Date</th>
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Lesson</th>
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Status</th>
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Check-in Time</th>
            </tr>
          </thead>
          <tbody>${attendanceRows}</tbody>
        </table>
      </div>
    </div>

    <div id="perf-section-submissions" style="display:none;">
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <table class="w-full">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200">
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Assignment</th>
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Status</th>
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Submitted</th>
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Attempts</th>
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Grade</th>
              <th class="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Due Date</th>
            </tr>
          </thead>
          <tbody>${assignmentRows}</tbody>
        </table>
      </div>
    </div>

    <div id="perf-section-grades" style="display:none;">
      <div class="bg-white rounded-lg shadow p-6">
        <div class="mb-4 p-4 bg-gray-50 rounded-lg flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Overall Average</p>
            <p class="text-2xl font-bold ${assignments.summary.averageGrade >= 80 ? 'text-green-600' : assignments.summary.averageGrade >= 60 ? 'text-amber-600' : 'text-red-600'}">${assignments.summary.averageGrade}%</p>
          </div>
          <div class="text-right">
            <p class="text-sm text-gray-600">Points Earned</p>
            <p class="text-2xl font-bold text-gray-800">${assignments.summary.earnedPoints} / ${assignments.summary.totalPoints}</p>
          </div>
        </div>
        ${gradesRows}
      </div>
    </div>
  `;

  document.getElementById('dashboard-content').innerHTML = html;
}

function switchPerformanceTab(tab) {
  const tabs = ['attendance', 'submissions', 'grades'];
  tabs.forEach(t => {
    const section = document.getElementById(`perf-section-${t}`);
    const tabBtn = document.getElementById(`perf-tab-${t}`);
    if (t === tab) {
      section.style.display = '';
      tabBtn.classList.add('border-emerald-600', 'text-emerald-600');
      tabBtn.classList.remove('border-transparent', 'text-gray-500');
    } else {
      section.style.display = 'none';
      tabBtn.classList.remove('border-emerald-600', 'text-emerald-600');
      tabBtn.classList.add('border-transparent', 'text-gray-500');
    }
  });
}

document.addEventListener('click', function(e) {
  const bellContainer = document.getElementById('notification-bell-container');
  const dropdown = document.getElementById('notification-dropdown');
  if (bellContainer && dropdown && !bellContainer.contains(e.target)) {
    dropdown.classList.add('hidden');
  }
});
