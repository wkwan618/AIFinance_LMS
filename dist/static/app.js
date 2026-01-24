// Finance Course LMS Frontend JavaScript

const API_BASE = '/api';
let currentUser = null;
let authToken = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  // Check if user is already logged in
  authToken = localStorage.getItem('authToken');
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
  
  // Load dashboard based on role
  if (currentUser.role === 'student') {
    await loadStudentDashboard();
  } else if (currentUser.role === 'professor' || currentUser.role === 'admin') {
    await loadProfessorDashboard();
  }
}

// Load student dashboard
async function loadStudentDashboard() {
  try {
    const response = await axios.get(`${API_BASE}/dashboard/student/${currentUser.id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      const data = response.data.data;
      renderStudentDashboard(data);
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
function renderStudentDashboard(data) {
  const progressPercent = data.totalLessons > 0 
    ? Math.round((data.completedLessons / data.totalLessons) * 100) 
    : 0;
  
  const html = `
    <div class="mb-8">
      <h2 class="text-3xl font-bold text-gray-800 mb-2">Welcome back, ${data.user.full_name}!</h2>
      <p class="text-gray-600">Student ID: ${data.user.student_id || 'N/A'} | Cohort: ${data.cohort?.name || 'Not enrolled'}</p>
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
          <button onclick="loadStudentAssignments()" class="text-indigo-600 hover:text-indigo-800 font-semibold">
            View All <i class="fas fa-arrow-right ml-1"></i>
          </button>
        </div>
        ${data.upcomingAssignments.length > 0 ? 
          data.upcomingAssignments.map(a => `
            <div class="mb-4 p-4 bg-gray-50 rounded-lg">
              <h4 class="font-semibold text-gray-800">${a.title}</h4>
              <p class="text-sm text-gray-600 mt-1">${a.type.toUpperCase()}</p>
              <p class="text-xs text-gray-500 mt-2">
                <i class="fas fa-calendar mr-1"></i>Due: ${new Date(a.due_date).toLocaleDateString()}
              </p>
            </div>
          `).join('') 
          : '<p class="text-gray-500 text-center py-4">No upcoming assignments</p>'
        }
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
  authToken = null;
  currentUser = null;
  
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

// Open lesson viewer
async function openLessonViewer(lessonId) {
  try {
    // Fetch lesson details with HTML content
    const response = await axios.get(`${API_BASE}/lessons/${lessonId}`);
    
    if (!response.data.success) {
      alert('Failed to load lesson');
      return;
    }

    const lesson = response.data.data.lesson;
    const materials = response.data.data.materials || [];
    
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
      // Display HTML content
      contentDiv.innerHTML = lesson.content_html;
      
      // Count slides
      const slides = contentDiv.querySelectorAll('.lesson-slide');
      totalSlides = slides.length;
      
      if (totalSlides > 0) {
        // Show first slide
        showSlide(1);
        
        // Update navigation
        updateNavigation();
        
        // Show viewer
        document.getElementById('lesson-viewer-modal').classList.add('active');
      } else {
        alert('No slides found in this lesson');
      }
    } else {
      // No HTML content, show message with download link
      let html = `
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
          <button class="lesson-viewer-close" onclick="closeLessonViewer()">
            <i class="fas fa-times"></i>
          </button>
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

// ============================================
// STUDENT ASSIGNMENTS (Phase 2)
// ============================================

async function loadStudentAssignments() {
  try {
    const token = localStorage.getItem('authToken');
    
    const response = await axios.get(`${API_BASE}/assignments/student`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.success) {
      renderStudentAssignments(response.data.data);
    }
  } catch (error) {
    console.error('Load assignments error:', error);
    document.getElementById('dashboard-content').innerHTML = `
      <div class="text-center py-12">
        <i class="fas fa-exclamation-circle text-4xl text-red-600"></i>
        <p class="mt-4 text-gray-600">Failed to load assignments</p>
      </div>
    `;
  }
}

function renderStudentAssignments(assignments) {
  const now = new Date();
  
  // Separate assignments by status
  const upcoming = assignments.filter(a => !a.submission_id && new Date(a.due_date) > now);
  const overdue = assignments.filter(a => !a.submission_id && new Date(a.due_date) <= now);
  const submitted = assignments.filter(a => a.submission_id);
  
  const html = `
    <div class="mb-8">
      <h2 class="text-3xl font-bold text-gray-800 mb-4">
        <i class="fas fa-clipboard-list mr-2"></i>My Assignments
      </h2>
      <button onclick="showDashboard()" class="text-indigo-600 hover:text-indigo-800">
        <i class="fas fa-arrow-left mr-1"></i>Back to Dashboard
      </button>
    </div>
    
    <!-- Assignment Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">To Do</p>
            <p class="text-3xl font-bold text-orange-600">${upcoming.length}</p>
          </div>
          <i class="fas fa-clock text-3xl text-orange-200"></i>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Overdue</p>
            <p class="text-3xl font-bold text-red-600">${overdue.length}</p>
          </div>
          <i class="fas fa-exclamation-triangle text-3xl text-red-200"></i>
        </div>
      </div>
      
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Submitted</p>
            <p class="text-3xl font-bold text-green-600">${submitted.length}</p>
          </div>
          <i class="fas fa-check-circle text-3xl text-green-200"></i>
        </div>
      </div>
    </div>
    
    <!-- Upcoming Assignments -->
    ${upcoming.length > 0 ? `
      <div class="mb-8">
        <h3 class="text-2xl font-bold text-gray-800 mb-4">
          <i class="fas fa-clock mr-2 text-orange-600"></i>Upcoming
        </h3>
        <div class="space-y-4">
          ${upcoming.map(a => renderAssignmentCard(a, 'upcoming')).join('')}
        </div>
      </div>
    ` : ''}
    
    <!-- Overdue Assignments -->
    ${overdue.length > 0 ? `
      <div class="mb-8">
        <h3 class="text-2xl font-bold text-gray-800 mb-4">
          <i class="fas fa-exclamation-triangle mr-2 text-red-600"></i>Overdue
        </h3>
        <div class="space-y-4">
          ${overdue.map(a => renderAssignmentCard(a, 'overdue')).join('')}
        </div>
      </div>
    ` : ''}
    
    <!-- Submitted Assignments -->
    ${submitted.length > 0 ? `
      <div class="mb-8">
        <h3 class="text-2xl font-bold text-gray-800 mb-4">
          <i class="fas fa-check-circle mr-2 text-green-600"></i>Submitted
        </h3>
        <div class="space-y-4">
          ${submitted.map(a => renderAssignmentCard(a, 'submitted')).join('')}
        </div>
      </div>
    ` : ''}
    
    ${assignments.length === 0 ? `
      <div class="text-center py-12">
        <i class="fas fa-clipboard text-6xl text-gray-300 mb-4"></i>
        <p class="text-xl text-gray-500">No assignments yet</p>
      </div>
    ` : ''}
    
    <!-- Submission Modal -->
    <div id="submission-modal" class="modal fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" style="display: none;">
      <div class="bg-white rounded-lg shadow-xl p-8 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-2xl font-bold text-gray-800" id="submission-modal-title">Submit Assignment</h3>
          <button onclick="closeSubmissionModal()" class="text-gray-500 hover:text-gray-700">
            <i class="fas fa-times text-2xl"></i>
          </button>
        </div>
        
        <div id="submission-modal-content"></div>
      </div>
    </div>
  `;
  
  document.getElementById('dashboard-content').innerHTML = html;
}

function renderAssignmentCard(assignment, status) {
  const dueDate = new Date(assignment.due_date);
  const now = new Date();
  const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
  
  const statusColors = {
    upcoming: 'border-orange-300 bg-orange-50',
    overdue: 'border-red-300 bg-red-50',
    submitted: 'border-green-300 bg-green-50'
  };
  
  const typeColors = {
    lab: 'bg-green-100 text-green-800',
    homework: 'bg-blue-100 text-blue-800',
    exercise: 'bg-yellow-100 text-yellow-800',
    project: 'bg-red-100 text-red-800'
  };
  
  return `
    <div class="border-2 ${statusColors[status]} rounded-lg p-6 hover:shadow-md transition">
      <div class="flex justify-between items-start mb-4">
        <div class="flex-1">
          <div class="flex items-center gap-3 mb-2">
            <h4 class="text-xl font-bold text-gray-800">${assignment.title}</h4>
            <span class="px-3 py-1 rounded-full text-sm font-semibold ${typeColors[assignment.type]}">
              ${assignment.type.toUpperCase()}
            </span>
            ${assignment.ai_grading_enabled ? `
              <span class="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold">
                <i class="fas fa-robot mr-1"></i>AI Graded
              </span>
            ` : ''}
          </div>
          
          ${assignment.description ? `
            <p class="text-gray-600 mb-3">${assignment.description}</p>
          ` : ''}
          
          <div class="flex flex-wrap gap-4 text-sm text-gray-600">
            ${assignment.lesson_title ? `
              <span><i class="fas fa-book mr-1"></i>${assignment.lesson_title}</span>
            ` : ''}
            <span>
              <i class="fas fa-calendar mr-1"></i>
              Due: ${formatDate(assignment.due_date)}
            </span>
            <span><i class="fas fa-star mr-1"></i>${assignment.total_points} points</span>
            ${status === 'upcoming' && daysUntilDue <= 3 ? `
              <span class="text-orange-600 font-semibold">
                <i class="fas fa-exclamation-circle mr-1"></i>
                Due in ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''}
              </span>
            ` : ''}
          </div>
          
          ${status === 'submitted' ? `
            <div class="mt-3 p-3 bg-white rounded border border-green-200">
              <p class="text-sm text-green-800">
                <i class="fas fa-check-circle mr-1"></i>
                Submitted: ${formatDate(assignment.submitted_at)}
              </p>
              ${assignment.grade !== null && assignment.grade !== undefined ? `
                <p class="text-sm text-gray-700 mt-1">
                  <i class="fas fa-star mr-1"></i>
                  Grade: ${assignment.grade}/${assignment.total_points}
                </p>
              ` : `
                <p class="text-sm text-gray-600 mt-1">
                  <i class="fas fa-hourglass-half mr-1"></i>
                  Awaiting grade
                </p>
              `}
            </div>
          ` : ''}
        </div>
        
        <div class="ml-4">
          ${status !== 'submitted' ? `
            <button onclick='openSubmissionModal(${JSON.stringify(assignment).replace(/'/g, "&apos;")})' 
                    class="px-6 py-3 ${status === 'overdue' ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white rounded-lg font-semibold transition">
              <i class="fas fa-upload mr-2"></i>Submit
            </button>
          ` : `
            <button onclick='viewSubmission(${assignment.submission_id})' 
                    class="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition">
              <i class="fas fa-eye mr-2"></i>View
            </button>
          `}
        </div>
      </div>
    </div>
  `;
}

// Open submission modal
let currentAssignment = null;
let uploadedFiles = [];

function openSubmissionModal(assignment) {
  currentAssignment = assignment;
  uploadedFiles = [];
  
  const modal = document.getElementById('submission-modal');
  const title = document.getElementById('submission-modal-title');
  const content = document.getElementById('submission-modal-content');
  
  title.textContent = `Submit: ${assignment.title}`;
  
  content.innerHTML = `
    <div class="mb-6">
      <div class="bg-gray-50 rounded-lg p-4 mb-4">
        <h4 class="font-semibold text-gray-800 mb-2">Assignment Details</h4>
        <div class="text-sm text-gray-600 space-y-1">
          <p><strong>Type:</strong> ${assignment.type}</p>
          <p><strong>Points:</strong> ${assignment.total_points}</p>
          <p><strong>Due:</strong> ${formatDate(assignment.due_date)}</p>
          ${assignment.description ? `<p class="mt-2">${assignment.description}</p>` : ''}
        </div>
      </div>
      
      ${assignment.ai_grading_enabled ? `
        <div class="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
          <p class="text-sm text-purple-800">
            <i class="fas fa-robot mr-2"></i>
            <strong>AI Grading Enabled:</strong> Your submission will be automatically graded by AI.
            ${assignment.ai_grading_mode === 'auto' ? 'You will receive instant feedback!' : 'The professor will review the AI-suggested grade before it\'s finalized.'}
          </p>
        </div>
      ` : ''}
      
      <!-- Written Response -->
      <div class="mb-4">
        <label class="block text-sm font-semibold text-gray-700 mb-2">
          Written Response / Notes (Optional)
        </label>
        <textarea id="submission-text" rows="4" 
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Add any comments or explanations about your submission..."></textarea>
      </div>
      
      <!-- File Upload -->
      <div class="mb-6">
        <label class="block text-sm font-semibold text-gray-700 mb-2">
          Upload Files (Screenshots, PDFs, Documents)*
        </label>
        
        <!-- Drag & Drop Area -->
        <div id="drop-zone" 
             class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500 transition cursor-pointer"
             onclick="document.getElementById('file-input').click()">
          <i class="fas fa-cloud-upload-alt text-5xl text-gray-400 mb-3"></i>
          <p class="text-gray-600 font-semibold mb-1">Drop files here or click to upload</p>
          <p class="text-sm text-gray-500">PNG, JPG, PDF, DOCX (Max 10MB per file)</p>
          <input type="file" id="file-input" multiple accept=".png,.jpg,.jpeg,.pdf,.docx" 
                 onchange="handleFileSelect(event)" class="hidden">
        </div>
        
        <!-- Uploaded Files List -->
        <div id="uploaded-files-list" class="mt-4"></div>
      </div>
    </div>
    
    <div class="flex gap-3">
      <button onclick="submitAssignment()" 
              class="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold transition">
        <i class="fas fa-paper-plane mr-2"></i>Submit Assignment
      </button>
      <button onclick="closeSubmissionModal()" 
              class="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition">
        Cancel
      </button>
    </div>
  `;
  
  modal.style.display = 'flex';
  
  // Setup drag and drop
  const dropZone = document.getElementById('drop-zone');
  
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('border-indigo-500', 'bg-indigo-50');
  });
  
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('border-indigo-500', 'bg-indigo-50');
  });
  
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('border-indigo-500', 'bg-indigo-50');
    const files = Array.from(e.dataTransfer.files);
    addFiles(files);
  });
}

function closeSubmissionModal() {
  document.getElementById('submission-modal').style.display = 'none';
  currentAssignment = null;
  uploadedFiles = [];
}

function handleFileSelect(event) {
  const files = Array.from(event.target.files);
  addFiles(files);
}

function addFiles(files) {
  // Validate files
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  
  for (const file of files) {
    if (file.size > maxSize) {
      alert(`File ${file.name} is too large. Max size is 10MB.`);
      continue;
    }
    
    if (!allowedTypes.includes(file.type)) {
      alert(`File ${file.name} is not supported. Please upload PNG, JPG, PDF, or DOCX files.`);
      continue;
    }
    
    uploadedFiles.push(file);
  }
  
  renderUploadedFiles();
}

function renderUploadedFiles() {
  const listEl = document.getElementById('uploaded-files-list');
  
  if (uploadedFiles.length === 0) {
    listEl.innerHTML = '';
    return;
  }
  
  listEl.innerHTML = `
    <div class="space-y-2">
      ${uploadedFiles.map((file, index) => `
        <div class="flex items-center justify-between bg-gray-50 rounded-lg p-3">
          <div class="flex items-center gap-3">
            <i class="fas ${getFileIcon(file.type)} text-2xl text-indigo-600"></i>
            <div>
              <p class="font-semibold text-gray-800">${file.name}</p>
              <p class="text-xs text-gray-500">${formatFileSize(file.size)}</p>
            </div>
          </div>
          <button onclick="removeFile(${index})" class="text-red-600 hover:text-red-800">
            <i class="fas fa-times"></i>
          </button>
        </div>
      `).join('')}
    </div>
  `;
}

function removeFile(index) {
  uploadedFiles.splice(index, 1);
  renderUploadedFiles();
}

function getFileIcon(mimeType) {
  if (mimeType.startsWith('image/')) return 'fa-image';
  if (mimeType === 'application/pdf') return 'fa-file-pdf';
  if (mimeType.includes('word')) return 'fa-file-word';
  return 'fa-file';
}

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

async function submitAssignment() {
  if (uploadedFiles.length === 0) {
    alert('Please upload at least one file.');
    return;
  }
  
  const submissionText = document.getElementById('submission-text').value;
  
  try {
    const token = localStorage.getItem('authToken');
    
    // Create FormData for file upload
    const formData = new FormData();
    formData.append('assignment_id', currentAssignment.id);
    formData.append('submission_text', submissionText);
    
    uploadedFiles.forEach((file, index) => {
      formData.append(`files`, file);
    });
    
    const response = await axios.post(`${API_BASE}/assignments/submit`, formData, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    
    if (response.data.success) {
      alert('Assignment submitted successfully!');
      closeSubmissionModal();
      loadStudentAssignments(); // Reload assignments list
    }
  } catch (error) {
    console.error('Submit assignment error:', error);
    alert('Failed to submit assignment: ' + (error.response?.data?.error || error.message));
  }
}

async function viewSubmission(submissionId) {
  // TODO: Implement submission detail view
  alert(`Viewing submission ${submissionId} - Coming in next update!`);
}

function formatDate(dateString) {
  if (!dateString) return 'No date';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

