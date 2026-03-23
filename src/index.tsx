import { Hono } from 'hono';
import { cors } from 'hono/cors';

import auth from './routes/auth';
import lessons from './routes/lessons';
import dashboard from './routes/dashboard';
import admin from './routes/admin';
import files from './routes/files';
import download from './routes/download';
import attendance from './routes/attendance';
import assignments from './routes/assignments';
import qa from './routes/qa';
import emailRoutes from './routes/email';
import { queryOne } from './utils/pg';

const app = new Hono();

app.use('/api/*', cors());

app.route('/api/auth', auth);
app.route('/api/lessons', lessons);
app.route('/api/dashboard', dashboard);
app.route('/api/admin', admin);
app.route('/api/admin/files', files);
app.route('/api/files', download);
app.route('/api/attendance', attendance);
app.route('/api/assignments', assignments);
app.route('/api/qa', qa);
app.route('/api/admin/email', emailRoutes);

app.get('/api/users/:id/photo', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const tokenParam = c.req.query('token');
    const token = authHeader?.replace('Bearer ', '') || tokenParam;
    if (!token) {
      return c.text('Unauthorized', 401);
    }
    const { verifyToken } = await import('./utils/auth');
    const payload = await verifyToken(token);
    if (!payload) {
      return c.text('Unauthorized', 401);
    }

    const userId = parseInt(c.req.param('id'));
    const user = await queryOne<{ photo_data: Buffer; photo_mime: string }>(
      'SELECT photo_data, photo_mime FROM users WHERE id = $1 AND photo_data IS NOT NULL',
      [userId]
    );
    if (!user || !user.photo_data) {
      return c.text('No photo', 404);
    }
    const photoBuffer = Buffer.isBuffer(user.photo_data) ? user.photo_data : Buffer.from(user.photo_data);
    c.header('Content-Type', user.photo_mime || 'image/jpeg');
    c.header('Cache-Control', 'private, max-age=3600');
    return c.body(photoBuffer);
  } catch (error) {
    return c.text('Error', 500);
  }
});

app.get('/api/health', (c) => {
  return c.json({ 
    success: true, 
    message: 'Finance Course LMS API is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/admin', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin Panel - Finance Course LMS</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <link href="/static/lesson-viewer.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"></script>
        <script src="https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"></script>
        <style>
          .tab-active { border-bottom: 2px solid #4f46e5; color: #4f46e5; }
          .modal { display: none; }
          .modal.active { display: flex; }
        </style>
    </head>
    <body class="bg-gray-50">
        <nav class="bg-indigo-600 text-white shadow-lg">
            <div class="max-w-7xl mx-auto px-4 py-4">
                <div class="flex justify-between items-center">
                    <div class="flex items-center space-x-4">
                        <i class="fas fa-cog text-2xl"></i>
                        <h1 class="text-xl font-bold">Professor Admin Panel</h1>
                    </div>
                    <div class="flex items-center space-x-6">
                        <div id="admin-notification-bell" class="relative cursor-pointer" onclick="toggleAdminNotificationDropdown()">
                            <i class="fas fa-bell text-white text-xl hover:text-indigo-200 transition"></i>
                            <span id="admin-notification-badge" class="hidden absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold"></span>
                            <div id="admin-notification-dropdown" class="hidden absolute right-0 top-10 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
                                <div class="p-3 border-b flex justify-between items-center">
                                    <h3 class="font-semibold text-gray-800">Notifications</h3>
                                    <button onclick="event.stopPropagation(); markAllAdminNotificationsRead()" class="text-xs text-indigo-600 hover:text-indigo-800">Mark all read</button>
                                </div>
                                <div id="admin-notification-list" class="divide-y">
                                    <div class="p-4 text-center text-gray-500 text-sm">Loading...</div>
                                </div>
                            </div>
                        </div>
                        <a href="/" class="hover:text-indigo-200" onclick="localStorage.setItem('viewAsStudent','1')"><i class="fas fa-user-graduate mr-1"></i>View as Student</a>
                        <a href="/" class="hover:text-indigo-200"><i class="fas fa-home mr-1"></i>Dashboard</a>
                        <button id="admin-logout-btn" class="hover:text-red-200">
                            <i class="fas fa-sign-out-alt mr-1"></i>Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
        
        <div class="max-w-7xl mx-auto px-4 py-8">
            <div class="bg-white rounded-lg shadow mb-6">
                <div class="flex border-b">
                    <button class="tab-btn flex-1 py-4 font-semibold tab-active" data-tab="lessons">
                        <i class="fas fa-book mr-2"></i>Lessons
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="assignments">
                        <i class="fas fa-clipboard-list mr-2"></i>Assignments
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="students">
                        <i class="fas fa-users mr-2"></i>Students
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="cohorts">
                        <i class="fas fa-calendar-alt mr-2"></i>Cohorts
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="attendance">
                        <i class="fas fa-clipboard-check mr-2"></i>Attendance
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="qa">
                        <i class="fas fa-question-circle mr-2"></i>Q&A
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="announcements">
                        <i class="fas fa-bullhorn mr-2"></i>Announcements
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="materials">
                        <i class="fas fa-file-download mr-2"></i>Materials
                    </button>
                    <button class="tab-btn flex-1 py-4 font-semibold" data-tab="email">
                        <i class="fas fa-envelope mr-2"></i>Email
                    </button>
                </div>
            </div>
            
            <div id="lessons-panel" class="tab-content"></div>
            <div id="assignments-panel" class="tab-content hidden"></div>
            <div id="students-panel" class="tab-content hidden"></div>
            <div id="cohorts-panel" class="tab-content hidden"></div>
            <div id="attendance-panel" class="tab-content hidden"></div>
            <div id="qa-panel" class="tab-content hidden"></div>
            <div id="announcements-panel" class="tab-content hidden"></div>
            <div id="materials-panel" class="tab-content hidden"></div>
            <div id="email-panel" class="tab-content hidden"></div>
        </div>
        
        <div id="lesson-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="lesson-modal-title">Add/Edit Lesson</h2>
                    <button onclick="closeModal('lesson-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="lesson-form"></form>
            </div>
        </div>
        
        <div id="assignment-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="assignment-modal-title">Add/Edit Assignment</h2>
                    <button onclick="closeModal('assignment-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="assignment-form"></form>
            </div>
        </div>
        
        <div id="student-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="student-modal-title">Add/Edit Student</h2>
                    <button onclick="closeModal('student-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="student-form"></form>
            </div>
        </div>
        
        <div id="announcement-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="announcement-modal-title">Add/Edit Announcement</h2>
                    <button onclick="closeModal('announcement-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <form id="announcement-form"></form>
            </div>
        </div>
        
        <div id="question-modal" class="modal fixed inset-0 bg-black bg-opacity-50 items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold" id="question-modal-title">Question Details</h2>
                    <button onclick="closeModal('question-modal')" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                <div id="question-details"></div>
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/admin.js"></script>
    </body>
    </html>
  `);
});

app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Finance Course LMS - Advanced Derivatives & AI</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <link href="/static/lesson-viewer.css" rel="stylesheet">
        <script src="https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
        <style>
          .gradient-bg {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          .card-hover {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }
          .card-hover:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
          }
        </style>
    </head>
    <body class="bg-gray-50">
        <div id="app">
            <div id="login-screen" class="min-h-screen gradient-bg flex items-center justify-center p-4">
                <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
                    <div class="text-center mb-8">
                        <i class="fas fa-graduation-cap text-5xl text-indigo-600 mb-4"></i>
                        <h1 class="text-3xl font-bold text-gray-800 mb-2">Finance Course LMS</h1>
                        <p class="text-gray-600">Advanced Derivatives & AI in Finance</p>
                        <p class="text-sm text-gray-500 mt-1">CityU MBA Program</p>
                    </div>
                    
                    <div class="mb-6">
                        <div class="flex border-b border-gray-200">
                            <button id="login-tab" class="flex-1 py-3 text-center font-semibold text-indigo-600 border-b-2 border-indigo-600">
                                Login
                            </button>
                            <button id="register-tab" class="flex-1 py-3 text-center font-semibold text-gray-500">
                                Register
                            </button>
                        </div>
                    </div>
                    
                    <form id="login-form" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                <i class="fas fa-envelope mr-2"></i>Email
                            </label>
                            <input type="email" id="login-email" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                   placeholder="your.email@cityu.edu.hk">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">
                                <i class="fas fa-lock mr-2"></i>Password
                            </label>
                            <input type="password" id="login-password" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                   placeholder="Enter your password">
                        </div>
                        <div id="login-error" class="hidden text-red-600 text-sm"></div>
                        <button type="submit" class="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
                            <i class="fas fa-sign-in-alt mr-2"></i>Login
                        </button>
                    </form>
                    
                    <form id="register-form" class="space-y-4 hidden">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                            <input type="text" id="register-name" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="John Doe">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Student ID (Optional)</label>
                            <input type="text" id="register-student-id" 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="S001">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                            <input type="email" id="register-email" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="your.email@cityu.edu.hk">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <input type="password" id="register-password" required 
                                   class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                   placeholder="Create a password">
                        </div>
                        <div id="register-error" class="hidden text-red-600 text-sm"></div>
                        <button type="submit" class="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition">
                            <i class="fas fa-user-plus mr-2"></i>Register
                        </button>
                    </form>
                    
                </div>
            </div>
            
            <div id="dashboard-screen" class="hidden">
                <nav class="bg-white shadow-md">
                    <div class="max-w-7xl mx-auto px-4 py-4">
                        <div class="flex justify-between items-center">
                            <div class="flex items-center space-x-4">
                                <i class="fas fa-graduation-cap text-2xl text-indigo-600"></i>
                                <h1 class="text-xl font-bold text-gray-800">Finance Course LMS</h1>
                            </div>
                            <div class="flex items-center space-x-6">
                                <div id="notification-bell-container" class="relative cursor-pointer" onclick="toggleNotificationDropdown()">
                                    <i class="fas fa-bell text-gray-600 text-xl hover:text-indigo-600 transition"></i>
                                    <span id="notification-badge" class="hidden absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold"></span>
                                    <div id="notification-dropdown" class="hidden absolute right-0 top-10 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
                                        <div class="p-3 border-b flex justify-between items-center">
                                            <h3 class="font-semibold text-gray-800">Notifications</h3>
                                            <button onclick="event.stopPropagation(); markAllNotificationsRead()" class="text-xs text-indigo-600 hover:text-indigo-800">Mark all read</button>
                                        </div>
                                        <div id="notification-list" class="divide-y">
                                            <div class="p-4 text-center text-gray-500 text-sm">Loading...</div>
                                        </div>
                                    </div>
                                </div>
                                <span id="user-name" class="text-gray-700"></span>
                                <button id="logout-btn" class="text-red-600 hover:text-red-800">
                                    <i class="fas fa-sign-out-alt mr-1"></i>Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </nav>
                
                <div class="max-w-7xl mx-auto px-4 py-8">
                    <div id="dashboard-content">
                        <div class="text-center py-12">
                            <i class="fas fa-spinner fa-spin text-4xl text-indigo-600"></i>
                            <p class="mt-4 text-gray-600">Loading dashboard...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `);
});

app.get('/checkin', (c) => {
  const code = c.req.query('code');
  
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Check-in - Finance Course LMS</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    </head>
    <body class="bg-gradient-to-br from-indigo-500 to-purple-600 min-h-screen flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
            <div class="text-center mb-8">
                <i class="fas fa-qrcode text-6xl text-indigo-600 mb-4"></i>
                <h1 class="text-3xl font-bold text-gray-800 mb-2">Attendance Check-in</h1>
                <p class="text-gray-600">Finance Course LMS</p>
            </div>
            
            <div id="checkin-form">
                ${code ? `
                <div class="mb-6 p-4 bg-indigo-50 rounded-lg text-center">
                    <p class="text-sm text-gray-600 mb-2">Session Code:</p>
                    <p class="text-2xl font-bold text-indigo-600">${code}</p>
                </div>
                ` : ''}
                
                <div id="message" class="hidden mb-4 p-4 rounded-lg"></div>
                
                <form id="login-checkin-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input type="email" id="checkin-email" required 
                               class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                               placeholder="your.email@cityu.edu.hk">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
                        <input type="password" id="checkin-password" required 
                               class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                               placeholder="Your password">
                    </div>
                    <button type="submit" class="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700">
                        <i class="fas fa-check-circle mr-2"></i>Check In
                    </button>
                </form>
                
                <div class="mt-6 text-center">
                    <a href="/" class="text-sm text-indigo-600 hover:text-indigo-800">
                        <i class="fas fa-arrow-left mr-1"></i>Back to Dashboard
                    </a>
                </div>
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script>
          const code = '${code || ''}';
          
          document.getElementById('login-checkin-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('checkin-email').value;
            const password = document.getElementById('checkin-password').value;
            const messageDiv = document.getElementById('message');
            
            try {
              const loginResponse = await axios.post('/api/auth/login', { email, password });
              
              if (!loginResponse.data.success) {
                throw new Error(loginResponse.data.error || 'Login failed');
              }
              
              const token = loginResponse.data.data.token;
              
              const checkinResponse = await axios.post('/api/attendance/checkin',
                { sessionCode: code },
                { headers: { Authorization: \`Bearer \${token}\` }}
              );
              
              if (checkinResponse.data.success) {
                messageDiv.className = 'block mb-4 p-4 rounded-lg bg-green-50 border border-green-200';
                messageDiv.innerHTML = \`
                  <div class="flex items-center text-green-700">
                    <i class="fas fa-check-circle text-2xl mr-3"></i>
                    <div>
                      <p class="font-semibold">Check-in Successful!</p>
                      <p class="text-sm">Your attendance has been recorded.</p>
                    </div>
                  </div>
                \`;
                document.getElementById('login-checkin-form').style.display = 'none';
                
                setTimeout(() => { window.location.href = '/'; }, 3000);
              } else {
                throw new Error(checkinResponse.data.error || 'Check-in failed');
              }
            } catch (error) {
              console.error('Check-in error:', error);
              messageDiv.className = 'block mb-4 p-4 rounded-lg bg-red-50 border border-red-200';
              messageDiv.innerHTML = \`
                <div class="flex items-center text-red-700">
                  <i class="fas fa-exclamation-circle text-2xl mr-3"></i>
                  <div>
                    <p class="font-semibold">Check-in Failed</p>
                    <p class="text-sm">\${error.response?.data?.error || error.message}</p>
                  </div>
                </div>
              \`;
            }
          });
        </script>
    </body>
    </html>
  `);
});

export default app;
