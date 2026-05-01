// Admin Panel JavaScript for Finance Course LMS

const API_BASE = '/api';
let authToken = null;
let currentTab = 'lessons';
let adminNotificationPollInterval = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  authToken = localStorage.getItem('authToken');
  
  if (!authToken) {
    window.location.href = '/';
    return;
  }
  
  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  
  // Logout
  document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
    localStorage.clear();
    window.location.href = '/';
  });
  
  loadAdminNotificationCount();
  adminNotificationPollInterval = setInterval(loadAdminNotificationCount, 60000);
  
  // Load initial tab
  loadLessons();
});

// Switch tabs
function switchTab(tab) {
  currentTab = tab;
  
  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    if (btn.dataset.tab === tab) {
      btn.classList.add('tab-active');
    } else {
      btn.classList.remove('tab-active');
    }
  });
  
  // Update content panels
  document.querySelectorAll('.tab-content').forEach(panel => {
    panel.classList.add('hidden');
  });
  document.getElementById(`${tab}-panel`).classList.remove('hidden');
  
  // Load data
  switch(tab) {
    case 'lessons': loadLessons(); break;
    case 'assignments': loadAssignments(); break;
    case 'students': loadStudents(); break;
    case 'cohorts': loadCohorts(); break;
    case 'attendance': loadAttendance(); break;
    case 'qa': loadQA(); break;
    case 'announcements': loadAnnouncements(); break;
    case 'materials': loadMaterials(); break;
    case 'grades': loadGradesReport(); break;
    case 'email': loadEmailPanel(); break;
  }
}

// ==================== LESSONS ====================

async function loadLessons() {
  try {
    const response = await axios.get(`${API_BASE}/admin/lessons`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      renderLessons(response.data.data.lessons);
    }
  } catch (error) {
    console.error('Load lessons error:', error);
    alert('Failed to load lessons');
  }
}

function renderLessons(lessons) {
  window._lessonsCache = lessons;
  const grouped = lessons.reduce((acc, lesson) => {
    const module = lesson.module || 'Other';
    if (!acc[module]) acc[module] = [];
    acc[module].push(lesson);
    return acc;
  }, {});
  
  let html = `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Manage Lessons</h2>
        <button onclick="openLessonModal()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-plus mr-2"></i>Add Lesson
        </button>
      </div>
  `;
  
  Object.keys(grouped).sort().forEach(module => {
    html += `
      <div class="mb-6">
        <h3 class="text-lg font-bold text-gray-700 mb-3 flex items-center">
          <i class="fas fa-folder mr-2 text-indigo-600"></i>${module}
          <span class="ml-2 text-sm text-gray-500">(${grouped[module].length} lessons)</span>
        </h3>
        <div class="space-y-2">
    `;
    
    grouped[module].forEach(lesson => {
      html += `
        <div class="border rounded-lg p-4 hover:bg-gray-50 flex justify-between items-start">
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-semibold text-gray-800">Lesson ${lesson.lesson_number}: ${lesson.title}</span>
              ${lesson.is_published ? '<span class="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Published</span>' : '<span class="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">Draft</span>'}
            </div>
            <p class="text-sm text-gray-600">${lesson.description || 'No description'}</p>
          </div>
          <div class="flex gap-2 ml-4">
            <button onclick="exportLessonHTML(${lesson.id})" class="text-green-600 hover:text-green-800" title="Export HTML">
              <i class="fas fa-file-export"></i>
            </button>
            <button onclick="editLesson(${lesson.id})" class="text-blue-600 hover:text-blue-800" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button onclick="deleteLesson(${lesson.id})" class="text-red-600 hover:text-red-800" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      `;
    });
    
    html += `
        </div>
      </div>
    `;
  });
  
  html += `</div>`;
  document.getElementById('lessons-panel').innerHTML = html;
}

function openLessonModal(lesson = null) {
  const modal = document.getElementById('lesson-modal');
  const title = document.getElementById('lesson-modal-title');
  const form = document.getElementById('lesson-form');
  
  title.textContent = lesson ? 'Edit Lesson' : 'Add New Lesson';
  
  form.innerHTML = `
    <div class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Lesson Number *</label>
          <input type="number" id="lesson-number" value="${lesson?.lesson_number || ''}" required
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Order Index</label>
          <input type="number" id="lesson-order" value="${lesson?.order_index || ''}"
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Title *</label>
        <input type="text" id="lesson-title" value="${lesson?.title || ''}" required
               class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Module</label>
        <select id="lesson-module" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
          <option value="">Select Module</option>
          <option value="Module 1: Fundamentals" ${lesson?.module === 'Module 1: Fundamentals' ? 'selected' : ''}>Module 1: Fundamentals</option>
          <option value="Derivatives Fundamentals" ${lesson?.module === 'Derivatives Fundamentals' ? 'selected' : ''}>Derivatives Fundamentals</option>
          <option value="Exotic Derivatives" ${lesson?.module === 'Exotic Derivatives' ? 'selected' : ''}>Exotic Derivatives</option>
          <option value="Market Microstructure" ${lesson?.module === 'Market Microstructure' ? 'selected' : ''}>Market Microstructure</option>
          <option value="AI in Finance" ${lesson?.module === 'AI in Finance' ? 'selected' : ''}>AI in Finance</option>
        </select>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Description</label>
        <textarea id="lesson-description" rows="3" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">${lesson?.description || ''}</textarea>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Content (HTML)</label>
        <textarea id="lesson-content" rows="8" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 font-mono text-sm" placeholder="Enter HTML content for the lesson...">${lesson?.content_html || ''}</textarea>
        <p class="text-xs text-gray-500 mt-1">You can use HTML tags to format your lesson content.</p>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Lesson Announcement / Points to Discuss</label>
        <style>
          #announcement-editor:empty:before { content: attr(data-placeholder); color: #9ca3af; pointer-events: none; }
          #announcement-editor h2 { font-size: 1.25rem; font-weight: 700; margin: 0.5rem 0; }
          #announcement-editor h3 { font-size: 1.1rem; font-weight: 600; margin: 0.5rem 0; }
          #announcement-editor p { margin: 0.4rem 0; }
          #announcement-editor ul, #announcement-editor ol { padding-left: 1.5rem; margin: 0.4rem 0; }
          #announcement-editor ul { list-style: disc; }
          #announcement-editor ol { list-style: decimal; }
          #announcement-editor a { color: #4f46e5; text-decoration: underline; }
        </style>
        <div class="border rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500">
          <div class="bg-gray-50 border-b px-2 py-1.5 flex items-center gap-1 flex-wrap">
            <button type="button" onclick="annCmd('bold')" class="px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Bold"><i class="fas fa-bold"></i></button>
            <button type="button" onclick="annCmd('italic')" class="px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Italic"><i class="fas fa-italic"></i></button>
            <button type="button" onclick="annCmd('underline')" class="px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Underline"><i class="fas fa-underline"></i></button>
            <span class="border-l border-gray-300 mx-1 h-5 inline-block"></span>
            <select onmousedown="event.stopPropagation()" onchange="annCmd('fontSize',this.value);this.value=''" class="px-1 py-1 rounded hover:bg-gray-200 text-xs border-0 bg-transparent cursor-pointer" title="Font Size" style="width:auto">
              <option value="" disabled selected>Size</option>
              <option value="1">Small</option>
              <option value="3">Normal</option>
              <option value="4">Large</option>
              <option value="5">X-Large</option>
              <option value="6">XX-Large</option>
              <option value="7">Huge</option>
            </select>
            <button type="button" onclick="annCmd('formatBlock','<h2>')" class="px-2 py-1 rounded hover:bg-gray-200 text-xs font-bold" title="Heading">H2</button>
            <button type="button" onclick="annCmd('formatBlock','<h3>')" class="px-2 py-1 rounded hover:bg-gray-200 text-xs font-bold" title="Subheading">H3</button>
            <button type="button" onclick="annCmd('formatBlock','<p>')" class="px-2 py-1 rounded hover:bg-gray-200 text-xs" title="Paragraph">P</button>
            <span class="border-l border-gray-300 mx-1 h-5 inline-block"></span>
            <button type="button" onclick="annCmd('insertUnorderedList')" class="px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Bullet List"><i class="fas fa-list-ul"></i></button>
            <button type="button" onclick="annCmd('insertOrderedList')" class="px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Numbered List"><i class="fas fa-list-ol"></i></button>
            <span class="border-l border-gray-300 mx-1 h-5 inline-block"></span>
            <button type="button" onclick="annInsertLink()" class="px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Insert Link"><i class="fas fa-link"></i></button>
            <button type="button" onclick="annCmd('removeFormat')" class="px-2 py-1 rounded hover:bg-gray-200 text-sm text-gray-400" title="Clear Formatting"><i class="fas fa-eraser"></i></button>
            <div class="flex-1"></div>
            <button type="button" onclick="previewAnnouncement()" class="text-xs px-2 py-1 rounded hover:bg-gray-200 text-indigo-600 font-medium" title="Preview as student"><i class="fas fa-eye mr-1"></i>Preview</button>
            <button type="button" onclick="toggleAnnouncementSource()" id="ann-source-toggle" class="text-xs px-2 py-1 rounded hover:bg-gray-200 text-gray-500" title="Toggle HTML source"><i class="fas fa-code mr-1"></i>HTML</button>
          </div>
          <div id="announcement-editor" contenteditable="true" class="w-full px-4 py-3 min-h-[250px] max-h-[400px] overflow-y-auto text-sm focus:outline-none" style="font-family: Arial, sans-serif;" data-placeholder="Write your announcement or discussion points here...">${lesson?.announcement_html || ''}</div>
          <textarea id="announcement-source" class="w-full px-3 py-2 font-mono text-sm min-h-[250px] max-h-[400px] hidden border-0 focus:outline-none resize-y" placeholder="Edit raw HTML here...">${lesson?.announcement_html || ''}</textarea>
        </div>
        <p class="text-xs text-gray-500 mt-1">This will appear as a banner at the top of the lesson for students. Leave empty to show nothing.</p>
      </div>
      
      <div class="flex items-center">
        <input type="checkbox" id="lesson-published" ${lesson?.is_published ? 'checked' : ''} class="mr-2">
        <label for="lesson-published" class="text-sm font-medium">Published (visible to students)</label>
      </div>
      
      ${lesson ? `
      <div class="border-t pt-4">
        <div class="flex justify-between items-center mb-2">
          <h3 class="font-semibold">Attached Files</h3>
          <button type="button" onclick="openFileUpload(${lesson.id})" class="text-sm text-indigo-600 hover:text-indigo-800">
            <i class="fas fa-upload mr-1"></i>Upload File
          </button>
        </div>
        <div id="lesson-files-${lesson.id}" class="text-sm text-gray-500">
          Loading files...
        </div>
      </div>
      ` : ''}
      
      <div class="flex gap-3 pt-4">
        <button type="submit" class="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-save mr-2"></i>Save Lesson
        </button>
        <button type="button" onclick="closeModal('lesson-modal')" class="px-4 py-2 border rounded-lg hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </div>
  `;
  
  form.onsubmit = (e) => {
    e.preventDefault();
    saveLesson(lesson?.id);
  };
  
  modal.classList.add('active');
  
  // Load files if editing existing lesson
  if (lesson) {
    loadLessonFiles(lesson.id);
  }
}

async function saveLesson(id = null) {
  const data = {
    lesson_number: parseInt(document.getElementById('lesson-number').value),
    title: document.getElementById('lesson-title').value,
    module: document.getElementById('lesson-module').value,
    description: document.getElementById('lesson-description').value,
    content_html: document.getElementById('lesson-content').value,
    announcement_html: getAnnouncementHtml(),
    order_index: parseInt(document.getElementById('lesson-order').value) || null,
    is_published: document.getElementById('lesson-published').checked
  };
  
  try {
    const method = id ? 'put' : 'post';
    const url = id ? `${API_BASE}/admin/lessons/${id}` : `${API_BASE}/admin/lessons`;
    
    const response = await axios[method](url, data, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      closeModal('lesson-modal');
      loadLessons();
      alert('Lesson saved successfully!');
    }
  } catch (error) {
    console.error('Save lesson error:', error);
    alert('Failed to save lesson');
  }
}

function editLesson(lessonId) {
  const lesson = window._lessonsCache?.find(l => l.id === lessonId);
  if (lesson) openLessonModal(lesson);
}

async function exportLessonHTML(lessonId) {
  const lesson = window._lessonsCache?.find(l => l.id === lessonId);
  if (!lesson || !lesson.content_html) {
    alert('No HTML content to export for this lesson.');
    return;
  }

  let cssText = '';
  try {
    const cssResponse = await fetch('/static/lesson-viewer.css');
    cssText = await cssResponse.text();
  } catch (e) {
    console.warn('Could not fetch lesson-viewer.css, exporting without styles');
  }

  const contentHtml = lesson.content_html
    .replace(/display:\s*none/g, 'display: block')
    .replace(/\.lesson-slide\s*\{[^}]*display:\s*none[^}]*\}/g, '');

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Lesson ${lesson.lesson_number}: ${lesson.title}</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: #f9fafb;
      color: #1f2937;
      line-height: 1.6;
    }
    .export-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px 40px;
      text-align: center;
    }
    .export-header h1 { font-size: 1.8rem; font-weight: 700; margin-bottom: 5px; }
    .export-header p { font-size: 1rem; opacity: 0.9; }
    .export-body { padding: 40px; max-width: 1000px; margin: 0 auto; }

    ${cssText}

    .lesson-slide { display: block !important; margin-bottom: 60px; page-break-inside: avoid; }
    .lesson-slide:last-child { margin-bottom: 0; }
    .lesson-container { max-width: 900px; margin: 0 auto; }

    @media print {
      .lesson-slide { page-break-after: always; margin-bottom: 0; }
      .export-header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      body { background: white; }
    }
  </style>
</head>
<body>
  <div class="export-header">
    <h1>Lesson ${lesson.lesson_number}: ${lesson.title}</h1>
    <p>${lesson.module || ''} — Applications of Advanced Derivatives & AI in Finance</p>
  </div>
  <div class="export-body">
    ${contentHtml}
  </div>
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const slug = lesson.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  a.download = `lesson-${lesson.lesson_number}-${slug}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function deleteLesson(id) {
  if (!confirm('Are you sure you want to delete this lesson?')) return;
  
  try {
    const response = await axios.delete(`${API_BASE}/admin/lessons/${id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      loadLessons();
      alert('Lesson deleted successfully!');
    }
  } catch (error) {
    console.error('Delete lesson error:', error);
    alert('Failed to delete lesson');
  }
}

// ==================== STUDENTS ====================

async function loadStudents() {
  try {
    const response = await axios.get(`${API_BASE}/admin/students`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      renderStudents(response.data.data.students);
    }
  } catch (error) {
    console.error('Load students error:', error);
    alert('Failed to load students');
  }
}

function renderStudents(students) {
  window._studentsCache = students;
  let html = `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Manage Students</h2>
        <div class="flex gap-2">
          <button onclick="openBulkImportModal()" class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
            <i class="fas fa-file-import mr-2"></i>Import Students
          </button>
          <button onclick="openStudentModal()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
            <i class="fas fa-user-plus mr-2"></i>Add Student
          </button>
        </div>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-semibold">Name</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Student ID</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Email</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Company</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Cohort</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Status</th>
              <th class="px-4 py-3 text-right text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
  `;
  
  students.forEach(student => {
    html += `
      <tr class="hover:bg-gray-50 cursor-pointer" onclick="viewStudentDetail(${student.id})">
        <td class="px-4 py-3">
          <div class="flex items-center gap-3">
            <img src="/api/users/${student.id}/photo?token=${authToken}" alt="" class="w-9 h-9 rounded-full object-cover bg-gray-200" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
            <div class="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 items-center justify-center text-sm font-bold" style="display:none">${student.full_name.split(' ').map(n => n[0]).join('').substring(0,2)}</div>
            <div>
              <div class="font-semibold">${student.full_name}</div>
              ${student.job_title ? `<div class="text-xs text-gray-500">${student.job_title}</div>` : ''}
            </div>
          </div>
        </td>
        <td class="px-4 py-3 text-sm">${student.student_id || '-'}</td>
        <td class="px-4 py-3 text-sm">${student.email}</td>
        <td class="px-4 py-3 text-sm">${student.company || '-'}</td>
        <td class="px-4 py-3 text-sm">${student.cohort_name || 'Not enrolled'}</td>
        <td class="px-4 py-3">
          <span class="text-xs px-2 py-1 rounded ${student.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
            ${student.is_active ? 'Active' : 'Inactive'}
          </span>
        </td>
        <td class="px-4 py-3 text-right" onclick="event.stopPropagation()">
          <button onclick='editStudent(${JSON.stringify(student)})' class="text-blue-600 hover:text-blue-800 mr-3" title="Edit">
            <i class="fas fa-edit"></i>
          </button>
          <button onclick="deleteStudent(${student.id})" class="text-red-600 hover:text-red-800" title="Deactivate">
            <i class="fas fa-user-slash"></i>
          </button>
        </td>
      </tr>
    `;
  });
  
  html += `
          </tbody>
        </table>
      </div>
      <div class="mt-4 text-sm text-gray-500">Total: ${students.length} students</div>
    </div>
    
    <div class="bg-white rounded-lg shadow p-6 mt-6">
      <div class="flex items-center gap-3 mb-3">
        <div class="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
          <i class="fas fa-database text-amber-600"></i>
        </div>
        <div>
          <h3 class="font-bold">Database Sync</h3>
          <p class="text-xs text-gray-500">Pull student activity from production</p>
        </div>
      </div>
      <div class="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-gray-700">
        <p class="mb-2">Dev and production use <strong>separate databases</strong>. To sync student activity (submissions, attendance, Q&A) from production:</p>
        <ol class="list-decimal ml-5 space-y-1 text-sm">
          <li>Ask the agent: <code class="bg-white px-2 py-0.5 rounded border text-xs">"sync activity data from production"</code></li>
          <li>Build new content (lessons, assignments) in dev</li>
          <li>Delete prod DB and redeploy to push everything to production</li>
        </ol>
        <div id="sync-status" class="mt-3 hidden"></div>
      </div>
    </div>
  `;
  
  document.getElementById('students-panel').innerHTML = html;
}

async function openStudentModal(student = null) {
  const cohortsResponse = await axios.get(`${API_BASE}/admin/cohorts`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  const cohorts = cohortsResponse.data.data.cohorts;
  
  const modal = document.getElementById('student-modal');
  const title = document.getElementById('student-modal-title');
  const form = document.getElementById('student-form');
  
  title.textContent = student ? 'Edit Student' : 'Add New Student';
  
  const initials = student ? (student.full_name || '').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : '';
  const photoUrl = student ? `/api/users/${student.id}/photo?t=${Date.now()}` : '';
  
  form.innerHTML = `
    <div class="space-y-4">
      ${student ? `
      <div class="flex items-center gap-4">
        <div id="student-photo-area" class="relative group cursor-pointer" onclick="document.getElementById('photo-file-input').click()">
          <div id="student-photo-preview" class="w-20 h-20 rounded-full overflow-hidden border-2 border-gray-200 flex items-center justify-center bg-indigo-100 text-indigo-600 font-bold text-xl">
            <img src="${photoUrl}" alt="" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <span style="display:none" class="w-full h-full flex items-center justify-center">${initials}</span>
          </div>
          <div class="absolute inset-0 rounded-full bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <i class="fas fa-camera text-white text-lg"></i>
          </div>
        </div>
        <div class="flex-1">
          <div id="photo-drop-zone" class="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center hover:border-indigo-400 hover:bg-indigo-50 transition-colors cursor-pointer"
               onclick="document.getElementById('photo-file-input').click()">
            <p class="text-sm text-gray-500"><i class="fas fa-cloud-upload-alt mr-1"></i>Drag photo here or click to upload</p>
            <p class="text-xs text-gray-400 mt-1">JPG, PNG up to 5MB</p>
          </div>
          <input type="file" id="photo-file-input" accept="image/*" class="hidden">
          <div id="photo-upload-status" class="mt-1"></div>
        </div>
      </div>
      ` : ''}
      
      <div>
        <label class="block text-sm font-medium mb-1">Full Name *</label>
        <input type="text" id="student-name" value="${student?.full_name || ''}" required
               class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Student ID</label>
          <input type="text" id="student-id-field" value="${student?.student_id || ''}"
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Email *</label>
          <input type="email" id="student-email" value="${student?.email || ''}" required
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
      </div>
      
      ${!student ? `
      <div>
        <label class="block text-sm font-medium mb-1">Default Password</label>
        <input type="text" id="student-password" value="changeme123"
               class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        <p class="text-xs text-gray-500 mt-1">Student can change this after first login</p>
      </div>
      ` : ''}
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Company</label>
          <input type="text" id="student-company" value="${student?.company || ''}"
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Department</label>
          <input type="text" id="student-department" value="${student?.department || ''}"
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Job Title</label>
          <input type="text" id="student-job-title" value="${student?.job_title || ''}"
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Work Experience (years)</label>
          <input type="number" id="student-experience" value="${student?.work_experience_years || ''}" min="0" step="0.5"
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Notes</label>
        <textarea id="student-notes" rows="3" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="Professor notes about this student...">${student?.notes || ''}</textarea>
      </div>

      <div>
        <label class="block text-sm font-medium mb-1">Enroll in Cohort</label>
        <select id="student-cohort" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
          <option value="">No enrollment</option>
          ${cohorts.map(c => `<option value="${c.id}" ${student?.cohort_id === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
        </select>
      </div>
      
      ${student ? `
      <div class="flex items-center">
        <input type="checkbox" id="student-active" ${student.is_active ? 'checked' : ''} class="mr-2">
        <label for="student-active" class="text-sm font-medium">Active</label>
      </div>
      ` : ''}
      
      <div class="flex gap-3 pt-4">
        <button type="submit" class="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-save mr-2"></i>Save Student
        </button>
        <button type="button" onclick="closeModal('student-modal')" class="px-4 py-2 border rounded-lg hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </div>
  `;
  
  form.onsubmit = (e) => {
    e.preventDefault();
    saveStudent(student?.id);
  };
  
  if (student) {
    const fileInput = document.getElementById('photo-file-input');
    const dropZone = document.getElementById('photo-drop-zone');
    
    const handlePhotoFile = async (file) => {
      if (!file || !file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('Photo must be under 5MB');
        return;
      }
      
      const statusDiv = document.getElementById('photo-upload-status');
      statusDiv.innerHTML = '<p class="text-xs text-indigo-600"><i class="fas fa-spinner fa-spin mr-1"></i>Uploading...</p>';
      
      const formData = new FormData();
      formData.append('photo', file);
      
      try {
        const res = await axios.post(`${API_BASE}/admin/students/${student.id}/photo`, formData, {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        if (res.data.success) {
          statusDiv.innerHTML = '<p class="text-xs text-green-600"><i class="fas fa-check mr-1"></i>Photo uploaded!</p>';
          const preview = document.querySelector('#student-photo-preview img');
          preview.src = `/api/users/${student.id}/photo?t=${Date.now()}`;
          preview.style.display = 'block';
          preview.nextElementSibling.style.display = 'none';
        } else {
          statusDiv.innerHTML = `<p class="text-xs text-red-600"><i class="fas fa-times mr-1"></i>${res.data.error}</p>`;
        }
      } catch (err) {
        statusDiv.innerHTML = `<p class="text-xs text-red-600"><i class="fas fa-times mr-1"></i>${err.response?.data?.error || 'Upload failed'}</p>`;
      }
    };
    
    fileInput.addEventListener('change', (e) => {
      if (e.target.files[0]) handlePhotoFile(e.target.files[0]);
    });
    
    ['dragenter', 'dragover'].forEach(evt => {
      dropZone.addEventListener(evt, (e) => { e.preventDefault(); e.stopPropagation(); dropZone.classList.add('border-indigo-500', 'bg-indigo-50'); });
    });
    ['dragleave', 'drop'].forEach(evt => {
      dropZone.addEventListener(evt, (e) => { e.preventDefault(); e.stopPropagation(); dropZone.classList.remove('border-indigo-500', 'bg-indigo-50'); });
    });
    dropZone.addEventListener('drop', (e) => {
      const file = e.dataTransfer.files[0];
      if (file) handlePhotoFile(file);
    });
  }
  
  modal.classList.add('active');
}

async function saveStudent(id = null) {
  const data = {
    full_name: document.getElementById('student-name').value,
    student_id: document.getElementById('student-id-field').value || null,
    email: document.getElementById('student-email').value,
    cohort_id: parseInt(document.getElementById('student-cohort').value) || null,
    company: document.getElementById('student-company').value || null,
    department: document.getElementById('student-department').value || null,
    job_title: document.getElementById('student-job-title').value || null,
    work_experience_years: parseFloat(document.getElementById('student-experience').value) || null,
    notes: document.getElementById('student-notes').value || null
  };
  
  if (!id) {
    data.password = document.getElementById('student-password').value;
  } else {
    data.is_active = document.getElementById('student-active').checked;
  }
  
  try {
    const method = id ? 'put' : 'post';
    const url = id ? `${API_BASE}/admin/students/${id}` : `${API_BASE}/admin/students`;
    
    const response = await axios[method](url, data, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      // If cohort_id is provided and this is a new or existing student, enroll them
      if (data.cohort_id) {
        const studentId = id || response.data.data.id;
        await axios.post(`${API_BASE}/admin/students/${studentId}/enroll`, 
          { cohort_id: data.cohort_id },
          { headers: { Authorization: `Bearer ${authToken}` }}
        );
      }
      
      closeModal('student-modal');
      loadStudents();
      alert(response.data.message || 'Student saved successfully!');
    }
  } catch (error) {
    console.error('Save student error:', error);
    alert(error.response?.data?.error || 'Failed to save student');
  }
}

function editStudent(student) {
  openStudentModal(student);
}

async function deleteStudent(id) {
  if (!confirm('Are you sure you want to deactivate this student?')) return;
  
  try {
    const response = await axios.delete(`${API_BASE}/admin/students/${id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      loadStudents();
      alert('Student deactivated successfully!');
    }
  } catch (error) {
    console.error('Delete student error:', error);
    alert('Failed to deactivate student');
  }
}

// ==================== BULK IMPORT ====================

async function openBulkImportModal() {
  const cohortsResponse = await axios.get(`${API_BASE}/admin/cohorts`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  const cohorts = cohortsResponse.data.data.cohorts;

  const modal = document.createElement('div');
  modal.id = 'bulk-import-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          <i class="fas fa-file-import mr-2 text-green-600"></i>Import Students
        </h2>
        <button onclick="document.getElementById('bulk-import-modal').remove()" class="text-gray-500 hover:text-gray-700">
          <i class="fas fa-times text-2xl"></i>
        </button>
      </div>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-2">Enroll in Cohort</label>
          <select id="import-cohort" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
            <option value="">No enrollment</option>
            ${cohorts.map(c => `<option value="${c.id}">${c.name} (${c.year})</option>`).join('')}
          </select>
        </div>
        
        <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-400 transition" id="import-dropzone">
          <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-3"></i>
          <p class="text-gray-600 mb-2">Upload Excel (.xlsx, .xls) or CSV file</p>
          <p class="text-xs text-gray-500 mb-3">Expected columns: email, full_name, student_id, company, department, job_title, work_experience_years</p>
          <input type="file" id="import-file" accept=".xlsx,.xls,.csv" class="hidden" onchange="handleImportFile(event)">
          <button onclick="document.getElementById('import-file').click()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
            <i class="fas fa-file-upload mr-2"></i>Choose File
          </button>
        </div>
        
        <div class="text-center text-sm text-gray-500">- OR -</div>
        
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-2">Paste JSON Array</label>
          <textarea id="import-json" rows="6" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                    placeholder='[{"email":"student@example.com","full_name":"John Doe","student_id":"S001","company":"Acme Corp"}]'></textarea>
        </div>
        
        <div id="import-preview" class="hidden">
          <h3 class="font-semibold text-gray-700 mb-2">Preview (<span id="import-count">0</span> students)</h3>
          <div class="max-h-48 overflow-y-auto border rounded-lg">
            <table class="w-full text-sm">
              <thead class="bg-gray-50 sticky top-0">
                <tr>
                  <th class="px-3 py-2 text-left">Name</th>
                  <th class="px-3 py-2 text-left">Email</th>
                  <th class="px-3 py-2 text-left">Student ID</th>
                  <th class="px-3 py-2 text-left">Company</th>
                </tr>
              </thead>
              <tbody id="import-preview-body" class="divide-y"></tbody>
            </table>
          </div>
        </div>
        
        <div id="import-results" class="hidden"></div>
        
        <div class="flex gap-3 pt-4">
          <button onclick="executeImport()" id="import-submit-btn" class="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
            <i class="fas fa-upload mr-2"></i>Import Students
          </button>
          <button onclick="document.getElementById('bulk-import-modal').remove()" class="px-4 py-2 border rounded-lg hover:bg-gray-50">
            Cancel
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
}

let _importData = [];

function handleImportFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      if (typeof XLSX === 'undefined') {
        alert('SheetJS library not loaded. Please paste JSON instead.');
        return;
      }
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet);

      const mapped = jsonData.map(row => {
        const r = {};
        Object.keys(row).forEach(key => {
          const k = key.toLowerCase().trim().replace(/\s+/g, '_');
          if (k.includes('email') || k === 'e-mail') r.email = String(row[key]).trim();
          else if (k.includes('full_name') || k === 'name' || k === 'student_name') r.full_name = String(row[key]).trim();
          else if (k.includes('student_id') || k === 'id' || k === 'sid') r.student_id = String(row[key]).trim();
          else if (k.includes('company') || k.includes('organization') || k === 'org') r.company = String(row[key]).trim();
          else if (k.includes('department') || k === 'dept') r.department = String(row[key]).trim();
          else if (k.includes('job_title') || k.includes('title') || k.includes('position') || k === 'role') r.job_title = String(row[key]).trim();
          else if (k.includes('experience') || k.includes('years') || k === 'yoe') r.work_experience_years = parseFloat(row[key]) || null;
        });
        return r;
      }).filter(r => r.email && r.full_name);

      _importData = mapped;
      showImportPreview(mapped);
    } catch (err) {
      console.error('Parse error:', err);
      alert('Failed to parse file: ' + err.message);
    }
  };
  reader.readAsArrayBuffer(file);
}

function showImportPreview(data) {
  _importData = data;
  document.getElementById('import-preview').classList.remove('hidden');
  document.getElementById('import-count').textContent = data.length;
  
  const tbody = document.getElementById('import-preview-body');
  tbody.innerHTML = data.slice(0, 50).map(s => `
    <tr>
      <td class="px-3 py-2">${s.full_name || ''}</td>
      <td class="px-3 py-2">${s.email || ''}</td>
      <td class="px-3 py-2">${s.student_id || '-'}</td>
      <td class="px-3 py-2">${s.company || '-'}</td>
    </tr>
  `).join('');
  
  if (data.length > 50) {
    tbody.innerHTML += `<tr><td colspan="4" class="px-3 py-2 text-center text-gray-500">...and ${data.length - 50} more</td></tr>`;
  }
}

async function executeImport() {
  let students = _importData;
  
  if (students.length === 0) {
    const jsonText = document.getElementById('import-json').value.trim();
    if (jsonText) {
      try {
        students = JSON.parse(jsonText);
        if (!Array.isArray(students)) {
          alert('JSON must be an array of student objects');
          return;
        }
      } catch (e) {
        alert('Invalid JSON: ' + e.message);
        return;
      }
    } else {
      alert('Please upload a file or paste JSON data');
      return;
    }
  }

  const cohortId = parseInt(document.getElementById('import-cohort').value) || null;
  if (cohortId) {
    students = students.map(s => ({ ...s, cohort_id: cohortId }));
  }

  const btn = document.getElementById('import-submit-btn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Importing...';

  try {
    const response = await axios.post(`${API_BASE}/admin/students/bulk-import`, { students }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (response.data.success) {
      const d = response.data.data;
      const resultsDiv = document.getElementById('import-results');
      resultsDiv.classList.remove('hidden');
      resultsDiv.innerHTML = `
        <div class="bg-green-50 border border-green-200 rounded-lg p-4">
          <h3 class="font-semibold text-green-800 mb-2"><i class="fas fa-check-circle mr-2"></i>Import Complete</h3>
          <div class="text-sm text-green-700 space-y-1">
            <p><strong>${d.created}</strong> students created</p>
            <p><strong>${d.skipped}</strong> students skipped (already exist)</p>
            ${d.errors && d.errors.length > 0 ? `<p class="text-red-600"><strong>${d.errors.length}</strong> errors</p>
            <details class="mt-2"><summary class="cursor-pointer text-red-600">View errors</summary>
              <ul class="mt-1 text-xs text-red-600 list-disc pl-4">${d.errors.map(e => `<li>${e}</li>`).join('')}</ul>
            </details>` : ''}
          </div>
        </div>
      `;
      btn.innerHTML = '<i class="fas fa-check mr-2"></i>Done';
      loadStudents();
    }
  } catch (error) {
    console.error('Import error:', error);
    alert('Import failed: ' + (error.response?.data?.error || error.message));
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-upload mr-2"></i>Import Students';
  }
}

// ==================== STUDENT DETAIL VIEW ====================

async function viewStudentDetail(studentId) {
  const student = window._studentsCache?.find(s => s.id === studentId);
  if (!student) return;

  const modal = document.createElement('div');
  modal.id = 'student-detail-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6">
      <div class="flex justify-between items-center mb-6">
        <div class="flex items-center gap-4">
          <img src="/api/users/${student.id}/photo?token=${authToken}" alt="" class="w-16 h-16 rounded-full object-cover bg-gray-200 border-2 border-indigo-100" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
          <div class="w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 items-center justify-center text-xl font-bold" style="display:none">${student.full_name.split(' ').map(n => n[0]).join('').substring(0,2)}</div>
          <div>
            <h2 class="text-2xl font-bold text-gray-800">${student.full_name}</h2>
            <p class="text-sm text-gray-500">${student.email} ${student.student_id ? '| ' + student.student_id : ''}</p>
          </div>
        </div>
        <button onclick="document.getElementById('student-detail-modal').remove()" class="text-gray-500 hover:text-gray-700">
          <i class="fas fa-times text-2xl"></i>
        </button>
      </div>
      
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-gray-50 rounded-lg p-3">
          <p class="text-xs text-gray-500">Company</p>
          <p class="font-semibold">${student.company || '-'}</p>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <p class="text-xs text-gray-500">Department</p>
          <p class="font-semibold">${student.department || '-'}</p>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <p class="text-xs text-gray-500">Job Title</p>
          <p class="font-semibold">${student.job_title || '-'}</p>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <p class="text-xs text-gray-500">Experience</p>
          <p class="font-semibold">${student.work_experience_years != null ? student.work_experience_years + ' years' : '-'}</p>
        </div>
      </div>
      
      ${student.notes ? `
      <div class="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
        <h3 class="font-bold text-sm text-amber-700 mb-1"><i class="fas fa-sticky-note mr-1"></i>Professor Notes</h3>
        <p class="text-sm text-gray-700 whitespace-pre-wrap">${student.notes}</p>
      </div>
      ` : ''}

      <div class="space-y-6">
        <div>
          <h3 class="font-bold text-lg mb-3"><i class="fas fa-clipboard-check mr-2 text-indigo-600"></i>Attendance History</h3>
          <div id="student-detail-attendance" class="text-sm text-gray-500">Loading...</div>
        </div>
        
        <div>
          <h3 class="font-bold text-lg mb-3"><i class="fas fa-clipboard-list mr-2 text-green-600"></i>Assignment Grades</h3>
          <div id="student-detail-grades" class="text-sm text-gray-500">Loading...</div>
        </div>
        
        <div>
          <h3 class="font-bold text-lg mb-3"><i class="fas fa-book mr-2 text-purple-600"></i>Lesson Progress</h3>
          <div id="student-detail-progress" class="text-sm text-gray-500">Loading...</div>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  loadStudentDetailData(studentId);
}

async function loadStudentDetailData(studentId) {
  try {
    const [attendanceRes, progressRes] = await Promise.all([
      axios.get(`${API_BASE}/attendance/student/${studentId}`, { headers: { Authorization: `Bearer ${authToken}` } }).catch(() => ({ data: { success: false } })),
      axios.get(`${API_BASE}/admin/lessons`, { headers: { Authorization: `Bearer ${authToken}` } }).catch(() => ({ data: { success: false } }))
    ]);

    const attendanceRecords = attendanceRes.data.success ? attendanceRes.data.data : [];
    const attContainer = document.getElementById('student-detail-attendance');
    if (attendanceRecords.length === 0) {
      attContainer.innerHTML = '<p class="text-gray-500 italic">No attendance records found.</p>';
    } else {
      let presentCount = 0, absentCount = 0, lateCount = 0;
      attendanceRecords.forEach(r => {
        if (r.status === 'present') presentCount++;
        else if (r.status === 'absent') absentCount++;
        else if (r.status === 'late') lateCount++;
      });
      const total = attendanceRecords.length;
      const rate = total > 0 ? (((presentCount + lateCount) / total) * 100).toFixed(1) : 0;
      
      attContainer.innerHTML = `
        <div class="flex gap-4 mb-3">
          <span class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">Present: ${presentCount}</span>
          <span class="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">Absent: ${absentCount}</span>
          <span class="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm">Late: ${lateCount}</span>
          <span class="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-semibold">Rate: ${rate}%</span>
        </div>
        <div class="max-h-40 overflow-y-auto border rounded-lg">
          <table class="w-full text-sm">
            <thead class="bg-gray-50 sticky top-0">
              <tr>
                <th class="px-3 py-2 text-left">Date</th>
                <th class="px-3 py-2 text-left">Lesson</th>
                <th class="px-3 py-2 text-center">Status</th>
                <th class="px-3 py-2 text-left">Check-in</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              ${attendanceRecords.map(r => {
                const colors = { present: 'bg-green-100 text-green-700', absent: 'bg-red-100 text-red-700', late: 'bg-yellow-100 text-yellow-700', excused: 'bg-blue-100 text-blue-700' };
                return `<tr>
                  <td class="px-3 py-2">${r.attendance_date || '-'}</td>
                  <td class="px-3 py-2">${r.lesson_title ? 'L' + r.lesson_number + ': ' + r.lesson_title : '-'}</td>
                  <td class="px-3 py-2 text-center"><span class="px-2 py-0.5 rounded text-xs ${colors[r.status] || ''}">${r.status}</span></td>
                  <td class="px-3 py-2">${r.check_in_time || '-'}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    const student = window._studentsCache?.find(s => s.id === studentId);
    const gradesContainer = document.getElementById('student-detail-grades');
    if (student && student.cohort_id) {
      try {
        const assignmentsRes = await axios.get(`${API_BASE}/admin/assignments`, { headers: { Authorization: `Bearer ${authToken}` } });
        const assignments = assignmentsRes.data.data?.assignments || [];
        const cohortAssignments = assignments.filter(a => a.cohort_id === student.cohort_id);
        
        if (cohortAssignments.length === 0) {
          gradesContainer.innerHTML = '<p class="text-gray-500 italic">No assignments for this cohort.</p>';
        } else {
          const submissionPromises = cohortAssignments.map(a =>
            axios.get(`${API_BASE}/assignments/${a.id}/submissions`, { headers: { Authorization: `Bearer ${authToken}` } }).catch(() => ({ data: { data: [] } }))
          );
          const submissionResults = await Promise.all(submissionPromises);

          let gradesHtml = '<div class="max-h-48 overflow-y-auto border rounded-lg"><table class="w-full text-sm"><thead class="bg-gray-50 sticky top-0"><tr><th class="px-3 py-2 text-left">Assignment</th><th class="px-3 py-2 text-center">Type</th><th class="px-3 py-2 text-center">Status</th><th class="px-3 py-2 text-center">Grade</th><th class="px-3 py-2 text-center">Due</th></tr></thead><tbody class="divide-y">';
          cohortAssignments.forEach((a, idx) => {
            const subs = submissionResults[idx]?.data?.data || [];
            const studentSub = subs.find(s => s.student_id === studentId);
            const status = studentSub ? studentSub.status : 'not submitted';
            const grade = studentSub ? (studentSub.final_grade ?? studentSub.ai_grade ?? studentSub.grade) : null;
            const statusColors = { graded: 'bg-green-100 text-green-700', submitted: 'bg-blue-100 text-blue-700', draft: 'bg-gray-100 text-gray-600' };
            const statusColor = statusColors[status] || 'bg-red-50 text-red-600';
            gradesHtml += `<tr>
              <td class="px-3 py-2 font-medium">${a.title}</td>
              <td class="px-3 py-2 text-center"><span class="text-xs px-2 py-0.5 rounded bg-gray-100">${a.type}</span></td>
              <td class="px-3 py-2 text-center"><span class="text-xs px-2 py-0.5 rounded ${statusColor}">${status}</span></td>
              <td class="px-3 py-2 text-center font-semibold">${grade !== null ? grade + '/' + a.total_points : '-'}</td>
              <td class="px-3 py-2 text-center">${a.due_date ? new Date(a.due_date).toLocaleDateString() : '-'}</td>
            </tr>`;
          });
          gradesHtml += '</tbody></table></div>';
          gradesContainer.innerHTML = gradesHtml;
        }
      } catch (e) {
        gradesContainer.innerHTML = '<p class="text-gray-500 italic">Could not load assignments.</p>';
      }
    } else {
      gradesContainer.innerHTML = '<p class="text-gray-500 italic">Student not enrolled in a cohort.</p>';
    }

    const progressContainer = document.getElementById('student-detail-progress');
    const lessons = progressRes.data.data?.lessons || [];
    if (lessons.length === 0) {
      progressContainer.innerHTML = '<p class="text-gray-500 italic">No lessons available.</p>';
    } else {
      progressContainer.innerHTML = `
        <div class="grid grid-cols-5 gap-2">
          ${lessons.map(l => `
            <div class="bg-gray-100 rounded-lg p-2 text-center text-xs">
              <div class="font-semibold">L${l.lesson_number}</div>
              <div class="text-gray-500 truncate" title="${l.title}">${l.title}</div>
            </div>
          `).join('')}
        </div>
      `;
    }
  } catch (error) {
    console.error('Load student detail error:', error);
  }
}

// ==================== EXPORT GRADES ====================

async function exportGradesCSV() {
  try {
    const cohortsRes = await axios.get(`${API_BASE}/admin/cohorts`, { headers: { Authorization: `Bearer ${authToken}` } });
    const cohorts = cohortsRes.data.data.cohorts || [];
    const activeCohort = cohorts.find(c => c.is_active) || cohorts[0];
    
    if (!activeCohort) {
      alert('No cohort found');
      return;
    }

    const cohortId = prompt('Enter cohort ID to export (default: ' + activeCohort.id + '):', activeCohort.id);
    if (!cohortId) return;

    const response = await axios.get(`${API_BASE}/admin/grades/export?cohort_id=${cohortId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
      responseType: 'blob'
    });

    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grades_export_cohort_${cohortId}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Export grades error:', error);
    alert('Failed to export grades');
  }
}

// ==================== COHORTS ====================

async function loadCohorts() {
  try {
    const response = await axios.get(`${API_BASE}/admin/cohorts`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      renderCohorts(response.data.data.cohorts);
    }
  } catch (error) {
    console.error('Load cohorts error:', error);
    alert('Failed to load cohorts');
  }
}

function renderCohorts(cohorts) {
  let html = `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Manage Cohorts</h2>
        <button onclick="openCohortModal()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-plus mr-2"></i>Add Cohort
        </button>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  `;
  
  cohorts.forEach(cohort => {
    html += `
      <div class="border rounded-lg p-6 hover:shadow-lg transition">
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="text-lg font-bold">${cohort.name}</h3>
            <p class="text-sm text-gray-600">Year: ${cohort.year}</p>
          </div>
          <span class="text-xs px-3 py-1 rounded ${cohort.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}">
            ${cohort.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
        
        <div class="text-sm text-gray-600 mb-4">
          <p><i class="fas fa-calendar mr-2"></i>Start: ${cohort.start_date || 'Not set'}</p>
          <p><i class="fas fa-calendar mr-2"></i>End: ${cohort.end_date || 'Not set'}</p>
          <p class="font-semibold mt-2"><i class="fas fa-users mr-2"></i>${cohort.student_count || 0} students</p>
        </div>
        
        <div class="flex gap-2">
          <button onclick='editCohort(${JSON.stringify(cohort)})' class="flex-1 text-blue-600 hover:bg-blue-50 py-2 rounded border border-blue-600">
            <i class="fas fa-edit mr-1"></i>Edit
          </button>
        </div>
      </div>
    `;
  });
  
  html += `
      </div>
    </div>
  `;
  
  document.getElementById('cohorts-panel').innerHTML = html;
}

function openCohortModal(cohort = null) {
  const modal = document.getElementById('student-modal'); // Reuse student modal
  const title = document.getElementById('student-modal-title');
  const form = document.getElementById('student-form');
  
  title.textContent = cohort ? 'Edit Cohort' : 'Add New Cohort';
  
  form.innerHTML = `
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium mb-1">Cohort Name *</label>
        <input type="text" id="cohort-name" value="${cohort?.name || ''}" required
               class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="e.g., 2025-2026">
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Year *</label>
        <input type="number" id="cohort-year" value="${cohort?.year || new Date().getFullYear()}" required
               class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Start Date</label>
          <input type="date" id="cohort-start" value="${cohort?.start_date || ''}"
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">End Date</label>
          <input type="date" id="cohort-end" value="${cohort?.end_date || ''}"
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
      </div>
      
      <div class="flex items-center">
        <input type="checkbox" id="cohort-active" ${cohort?.is_active ? 'checked' : ''} class="mr-2">
        <label for="cohort-active" class="text-sm font-medium">Active (students can enroll)</label>
      </div>
      
      <div class="flex gap-3 pt-4">
        <button type="submit" class="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-save mr-2"></i>Save Cohort
        </button>
        <button type="button" onclick="closeModal('student-modal')" class="px-4 py-2 border rounded-lg hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </div>
  `;
  
  form.onsubmit = (e) => {
    e.preventDefault();
    saveCohort(cohort?.id);
  };
  
  modal.classList.add('active');
}

async function saveCohort(id = null) {
  const data = {
    name: document.getElementById('cohort-name').value,
    year: parseInt(document.getElementById('cohort-year').value),
    start_date: document.getElementById('cohort-start').value || null,
    end_date: document.getElementById('cohort-end').value || null,
    is_active: document.getElementById('cohort-active').checked
  };
  
  try {
    const method = id ? 'put' : 'post';
    const url = id ? `${API_BASE}/admin/cohorts/${id}` : `${API_BASE}/admin/cohorts`;
    
    const response = await axios[method](url, data, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      closeModal('student-modal');
      loadCohorts();
      alert('Cohort saved successfully!');
    }
  } catch (error) {
    console.error('Save cohort error:', error);
    alert('Failed to save cohort');
  }
}

function editCohort(cohort) {
  openCohortModal(cohort);
}

// ==================== UTILITIES ====================

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

// ==================== FILE MANAGEMENT ====================

async function loadLessonFiles(lessonId) {
  try {
    const response = await axios.get(`${API_BASE}/admin/files/lesson/${lessonId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      renderLessonFiles(lessonId, response.data.data.files);
    }
  } catch (error) {
    console.error('Load files error:', error);
    document.getElementById(`lesson-files-${lessonId}`).innerHTML = 
      '<p class="text-red-500">Failed to load files</p>';
  }
}

function renderLessonFiles(lessonId, files) {
  const container = document.getElementById(`lesson-files-${lessonId}`);
  
  if (files.length === 0) {
    container.innerHTML = '<p class="text-gray-500 italic">No files attached yet</p>';
    return;
  }
  
  let html = '<div class="space-y-2">';
  files.forEach(file => {
    const fileSizeMB = (file.file_size / (1024 * 1024)).toFixed(2);
    const fileIcon = getLessonFileIcon(file.file_type);
    
    html += `
      <div class="flex items-center justify-between p-2 bg-gray-50 rounded">
        <div class="flex items-center gap-2 flex-1">
          <i class="fas fa-${fileIcon} text-gray-600"></i>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium truncate">${file.file_name}</p>
            <p class="text-xs text-gray-500">${fileSizeMB} MB • ${file.is_downloadable ? 'Downloadable' : 'View only'}</p>
          </div>
        </div>
        <div class="flex gap-2">
          <button onclick="deleteFile(${file.id}, ${lessonId})" class="text-red-600 hover:text-red-800" title="Delete">
            <i class="fas fa-trash text-sm"></i>
          </button>
        </div>
      </div>
    `;
  });
  html += '</div>';
  
  container.innerHTML = html;
}

function getLessonFileIcon(fileType) {
  if (!fileType) return 'file';
  if (fileType.includes('pdf')) return 'file-pdf';
  if (fileType.includes('word') || fileType.includes('document')) return 'file-word';
  if (fileType.includes('excel') || fileType.includes('spreadsheet')) return 'file-excel';
  if (fileType.includes('powerpoint') || fileType.includes('presentation')) return 'file-powerpoint';
  if (fileType.includes('image')) return 'file-image';
  if (fileType.includes('video')) return 'file-video';
  return 'file';
}

function openFileUpload(lessonId) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '*/*';
  input.multiple = false;
  
  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Check file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      alert('File too large. Maximum size is 50MB.');
      return;
    }
    
    // Show upload progress
    const container = document.getElementById(`lesson-files-${lessonId}`);
    container.innerHTML = '<p class="text-blue-600"><i class="fas fa-spinner fa-spin mr-2"></i>Uploading...</p>';
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('lesson_id', lessonId);
      formData.append('is_downloadable', 'true');
      
      const response = await axios.post(`${API_BASE}/admin/files/upload`, formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        alert('File uploaded successfully!');
        loadLessonFiles(lessonId);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload file');
      loadLessonFiles(lessonId);
    }
  };
  
  input.click();
}

async function deleteFile(fileId, lessonId) {
  if (!confirm('Are you sure you want to delete this file?')) return;
  
  try {
    const response = await axios.delete(`${API_BASE}/admin/files/${fileId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      alert('File deleted successfully!');
      loadLessonFiles(lessonId);
    }
  } catch (error) {
    console.error('Delete file error:', error);
    alert('Failed to delete file');
  }
}

// ==================== ATTENDANCE MANAGEMENT ====================

let currentAttendanceCohortId = null;
let currentCalendarMonth = null;
let currentCalendarYear = null;

async function loadAttendance() {
  try {
    const cohortsRes = await axios.get(`${API_BASE}/admin/cohorts`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (!cohortsRes.data.success) throw new Error('Failed to load cohorts');
    
    const cohorts = cohortsRes.data.data.cohorts || [];
    const activeCohort = cohorts.find(c => c.is_active) || cohorts[0];
    
    if (!activeCohort) {
      document.getElementById('attendance-panel').innerHTML = `
        <div class="bg-white rounded-lg shadow p-6">
          <p class="text-gray-600">No cohorts found. Please create a cohort first.</p>
        </div>
      `;
      return;
    }

    if (!currentAttendanceCohortId) currentAttendanceCohortId = activeCohort.id;
    const selectedCohort = cohorts.find(c => c.id === currentAttendanceCohortId) || activeCohort;
    currentAttendanceCohortId = selectedCohort.id;
    const now = new Date();
    if (!currentCalendarMonth) currentCalendarMonth = now.getMonth();
    if (!currentCalendarYear) currentCalendarYear = now.getFullYear();

    const [summaryRes, datesRes, sessionsRes] = await Promise.all([
      axios.get(`${API_BASE}/attendance/summary/${selectedCohort.id}`, { headers: { Authorization: `Bearer ${authToken}` } }),
      axios.get(`${API_BASE}/attendance/dates/${selectedCohort.id}`, { headers: { Authorization: `Bearer ${authToken}` } }),
      axios.get(`${API_BASE}/attendance/sessions`, { headers: { Authorization: `Bearer ${authToken}` } })
    ]);
    
    const students = summaryRes.data.success ? summaryRes.data.data : [];
    const totalDates = summaryRes.data.totalDates || 0;
    const attendanceDates = datesRes.data.success ? datesRes.data.data : [];
    const activeSessions = sessionsRes.data.success ? sessionsRes.data.data : [];

    const dateMap = {};
    attendanceDates.forEach(d => {
      const dateStr = typeof d.attendance_date === 'string' ? d.attendance_date.split('T')[0] : new Date(d.attendance_date).toISOString().split('T')[0];
      dateMap[dateStr] = d;
    });

    const calendarHtml = buildCalendar(currentCalendarYear, currentCalendarMonth, dateMap);
    
    document.getElementById('attendance-panel').innerHTML = `
      <div class="space-y-6">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex justify-between items-center">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Select Cohort</label>
              <select id="attendance-cohort-select" class="w-full px-3 py-2 border rounded-lg">
                ${cohorts.map(c => `
                  <option value="${c.id}" ${c.id === selectedCohort.id ? 'selected' : ''}>
                    ${c.name} (${c.year}) ${c.is_active ? '- Active' : ''}
                  </option>
                `).join('')}
              </select>
            </div>
            <div class="flex gap-3">
              <button onclick="createAttendanceSession()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg h-fit">
                <i class="fas fa-qrcode mr-2"></i>Generate QR Code
              </button>
              <button onclick="exportAttendance(${selectedCohort.id})" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg h-fit">
                <i class="fas fa-download mr-2"></i>Export CSV
              </button>
            </div>
          </div>
        </div>

        ${activeSessions.length > 0 ? `
        <div class="bg-white rounded-lg shadow p-6">
          <h2 class="text-lg font-bold mb-3 flex items-center">
            <i class="fas fa-qrcode mr-2 text-indigo-600"></i>
            Active QR Sessions
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${activeSessions.map(s => {
              const expiresAt = new Date(s.expires_at);
              const now2 = new Date();
              const minutesLeft = Math.round((expiresAt - now2) / 60000);
              const sessionDateStr = s.session_date ? (typeof s.session_date === 'string' ? s.session_date.split('T')[0] : new Date(s.session_date).toISOString().split('T')[0]) : 'Today';
              return `
                <div class="border rounded-lg p-4 ${minutesLeft < 5 ? 'border-red-500 bg-red-50' : 'border-green-500 bg-green-50'}">
                  <div class="flex justify-between items-start mb-2">
                    <div>
                      <h3 class="font-semibold">Attendance for ${sessionDateStr}</h3>
                      <p class="text-sm text-gray-600">Created by ${s.created_by_name}</p>
                    </div>
                    <span class="text-2xl font-bold text-indigo-600">${s.session_code}</span>
                  </div>
                  <p class="text-sm ${minutesLeft < 5 ? 'text-red-600' : 'text-green-600'}">
                    <i class="fas fa-clock mr-1"></i>
                    ${minutesLeft > 0 ? `Expires in ${minutesLeft} minutes` : 'Expired'}
                  </p>
                  <div class="mt-2 flex justify-between">
                    <a href="/checkin?code=${s.session_code}" target="_blank" class="text-sm text-blue-600 hover:underline">
                      <i class="fas fa-external-link-alt mr-1"></i>Check-in Link
                    </a>
                    <button onclick="showQRCode('${s.session_code}')" class="text-sm text-indigo-600 hover:underline">
                      <i class="fas fa-qrcode mr-1"></i>Show QR
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        ` : ''}

        <div class="bg-white rounded-lg shadow p-6">
          <h2 class="text-lg font-bold mb-4 flex items-center">
            <i class="fas fa-calendar-alt mr-2 text-indigo-600"></i>
            Attendance Calendar - ${selectedCohort.name}
          </h2>
          <p class="text-sm text-gray-500 mb-4">Click on any date to take or view attendance for that day. Green dates have attendance records.</p>
          ${calendarHtml}
        </div>

        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
            <h2 class="text-lg font-bold flex items-center">
              <i class="fas fa-chart-bar mr-2 text-indigo-600"></i>
              Student Summary (${students.length} students, ${totalDates} class${totalDates !== 1 ? 'es' : ''})
            </h2>
            <div class="flex gap-2 items-center">
              <div class="relative">
                <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                <input type="text" id="attendance-search" placeholder="Search students..." 
                       class="pl-9 pr-3 py-2 border rounded-lg text-sm w-56 focus:ring-2 focus:ring-indigo-500"
                       oninput="filterAttendanceTable()">
              </div>
              <select id="attendance-rate-filter" class="border rounded-lg px-3 py-2 text-sm" onchange="filterAttendanceTable()">
                <option value="all">All</option>
                <option value="low">Low attendance (&lt;75%)</option>
                <option value="medium">75-89%</option>
                <option value="high">90%+</option>
                <option value="norecord">No records</option>
              </select>
            </div>
          </div>
          
          ${students.length === 0 ? `
            <p class="text-gray-600">No students enrolled in this cohort.</p>
          ` : `
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Present</th>
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Absent</th>
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Late</th>
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Rate</th>
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Details</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200" id="attendance-summary-tbody">
                  ${students.map(s => {
                    const rate = parseFloat(s.attendance_rate) || 0;
                    let rateColor = 'text-red-600';
                    if (rate >= 90) rateColor = 'text-green-600';
                    else if (rate >= 75) rateColor = 'text-yellow-600';
                    
                    return `
                      <tr class="hover:bg-gray-50 attendance-row" data-name="${(s.full_name || '').toLowerCase()}" data-email="${(s.email || '').toLowerCase()}" data-sid="${(s.student_id || '').toLowerCase()}" data-rate="${rate}" data-records="${s.total_records || 0}">
                        <td class="px-4 py-3 whitespace-nowrap">
                          <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full overflow-hidden bg-indigo-100 flex-shrink-0 flex items-center justify-center">
                              <img src="/api/users/${s.user_id}/photo?token=${authToken}" alt="" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                              <span style="display:none" class="text-xs font-bold text-indigo-600 w-full h-full flex items-center justify-center">${(s.full_name || '').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}</span>
                            </div>
                            <div>
                              <div class="text-sm font-medium text-gray-900">${s.full_name}</div>
                              <div class="text-xs text-gray-500">${s.student_id || ''}</div>
                            </div>
                          </div>
                        </td>
                        <td class="px-4 py-3 text-center text-sm text-green-600 font-medium">${s.present_count || 0}</td>
                        <td class="px-4 py-3 text-center text-sm text-red-600 font-medium">${s.absent_count || 0}</td>
                        <td class="px-4 py-3 text-center text-sm text-yellow-600 font-medium">${s.late_count || 0}</td>
                        <td class="px-4 py-3 text-center">
                          <span class="text-sm font-bold ${rateColor}">${rate > 0 ? Math.round(rate) + '%' : '-'}</span>
                        </td>
                        <td class="px-4 py-3 text-center">
                          <button onclick="viewStudentAttendance(${s.user_id})" class="text-indigo-600 hover:text-indigo-900">
                            <i class="fas fa-eye"></i>
                          </button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
            <div id="attendance-filter-count" class="mt-2 text-xs text-gray-500"></div>
          `}
        </div>
      </div>
    `;
    
    document.getElementById('attendance-cohort-select').addEventListener('change', (e) => {
      currentAttendanceCohortId = parseInt(e.target.value);
      loadAttendance();
    });
    
  } catch (error) {
    console.error('Error loading attendance:', error);
    const panel = document.getElementById('attendance-panel');
    if (panel) {
      panel.innerHTML = `
        <div class="bg-red-50 border border-red-200 rounded-lg p-6">
          <p class="text-red-700 font-medium">Failed to load attendance data</p>
          <p class="text-red-600 text-sm mt-1">${error.message || 'Unknown error'}</p>
          <button onclick="loadAttendance()" class="mt-3 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm">Retry</button>
        </div>
      `;
    }
  }
}

function buildCalendar(year, month, dateMap) {
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().split('T')[0];

  let html = `
    <div class="flex justify-between items-center mb-4">
      <button onclick="changeCalendarMonth(-1)" class="px-3 py-1 border rounded hover:bg-gray-100">
        <i class="fas fa-chevron-left"></i>
      </button>
      <h3 class="text-lg font-semibold">${monthNames[month]} ${year}</h3>
      <button onclick="changeCalendarMonth(1)" class="px-3 py-1 border rounded hover:bg-gray-100">
        <i class="fas fa-chevron-right"></i>
      </button>
    </div>
    <div class="grid grid-cols-7 gap-1">
  `;

  dayNames.forEach(d => {
    html += `<div class="text-center text-xs font-medium text-gray-500 py-2">${d}</div>`;
  });

  for (let i = 0; i < firstDay; i++) {
    html += `<div class="p-2"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const hasRecord = dateMap[dateStr];
    const isToday = dateStr === today;
    
    let bgClass = 'bg-white hover:bg-gray-50';
    let textExtra = '';
    if (hasRecord) {
      bgClass = 'bg-green-100 hover:bg-green-200 border-green-400';
      textExtra = `<div class="text-xs text-green-700 mt-1">${hasRecord.present_count}P${hasRecord.late_count > 0 ? ' ' + hasRecord.late_count + 'L' : ''}${hasRecord.absent_count > 0 ? ' ' + hasRecord.absent_count + 'A' : ''}</div>`;
    }
    if (isToday) {
      bgClass += ' ring-2 ring-indigo-500';
    }
    
    html += `
      <div onclick="openDateAttendance('${dateStr}')" 
           class="p-2 border rounded-lg cursor-pointer text-center min-h-[60px] ${bgClass} transition-colors">
        <div class="text-sm font-medium ${isToday ? 'text-indigo-600' : 'text-gray-700'}">${day}</div>
        ${textExtra}
      </div>
    `;
  }

  html += `</div>`;
  return html;
}

window.filterAttendanceTable = function() {
  const search = (document.getElementById('attendance-search')?.value || '').toLowerCase().trim();
  const rateFilter = document.getElementById('attendance-rate-filter')?.value || 'all';
  const rows = document.querySelectorAll('.attendance-row');
  let shown = 0;
  
  rows.forEach(row => {
    const name = row.dataset.name || '';
    const email = row.dataset.email || '';
    const sid = row.dataset.sid || '';
    const rate = parseFloat(row.dataset.rate) || 0;
    const records = parseInt(row.dataset.records) || 0;
    
    let matchSearch = !search || name.includes(search) || email.includes(search) || sid.includes(search);
    let matchRate = true;
    
    if (rateFilter === 'low') matchRate = records > 0 && rate < 75;
    else if (rateFilter === 'medium') matchRate = rate >= 75 && rate < 90;
    else if (rateFilter === 'high') matchRate = rate >= 90;
    else if (rateFilter === 'norecord') matchRate = records === 0;
    
    if (matchSearch && matchRate) {
      row.style.display = '';
      shown++;
    } else {
      row.style.display = 'none';
    }
  });
  
  const countDiv = document.getElementById('attendance-filter-count');
  if (countDiv) {
    if (search || rateFilter !== 'all') {
      countDiv.textContent = `Showing ${shown} of ${rows.length} students`;
    } else {
      countDiv.textContent = '';
    }
  }
};

window.changeCalendarMonth = function(delta) {
  currentCalendarMonth += delta;
  if (currentCalendarMonth > 11) { currentCalendarMonth = 0; currentCalendarYear++; }
  if (currentCalendarMonth < 0) { currentCalendarMonth = 11; currentCalendarYear--; }
  loadAttendance();
};

window.openDateAttendance = async function(dateStr) {
  try {
    const cohortId = currentAttendanceCohortId;
    const [recordsRes, studentsRes] = await Promise.all([
      axios.get(`${API_BASE}/attendance/date/${cohortId}/${dateStr}`, { headers: { Authorization: `Bearer ${authToken}` } }),
      axios.get(`${API_BASE}/admin/students`, { headers: { Authorization: `Bearer ${authToken}` } })
    ]);

    const records = recordsRes.data.success ? recordsRes.data.data : [];
    const studentsData = studentsRes.data.success ? studentsRes.data.data : {};
    const allStudents = studentsData.students || studentsData || [];
    const cohortStudents = allStudents.filter(s => s.cohort_id === cohortId && s.is_active !== false);

    const cohortStudentIds = new Set(cohortStudents.map(s => s.id));
    const activeRecords = records.filter(r => cohortStudentIds.has(r.student_id));
    const recordMap = {};
    activeRecords.forEach(r => { recordMap[r.student_id] = r; });

    const displayDate = new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const modal = document.createElement('div');
    modal.className = 'modal fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <div>
            <h2 class="text-2xl font-bold">Attendance</h2>
            <p class="text-gray-600">${displayDate}</p>
          </div>
          <div class="flex gap-2">
            <button onclick="emailAbsentStudents('${dateStr}')" class="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm">
              <i class="fas fa-envelope mr-1"></i>Email Absent
            </button>
            <button onclick="createQRForDate('${dateStr}')" class="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-sm">
              <i class="fas fa-qrcode mr-1"></i>Generate QR
            </button>
          </div>
        </div>
        
        <div class="mb-4 flex justify-between items-center">
          <div class="flex gap-2">
            <span class="text-sm text-gray-600">${cohortStudents.length} students</span>
            <span class="text-sm text-green-600">${activeRecords.filter(r => r.status === 'present').length} present</span>
            <span class="text-sm text-red-600">${activeRecords.filter(r => r.status === 'absent').length} absent</span>
          </div>
          <div class="space-x-2">
            <button onclick="markAllDate('present')" class="text-xs bg-green-600 text-white px-3 py-1 rounded">All Present</button>
            <button onclick="markAllDate('absent')" class="text-xs bg-red-600 text-white px-3 py-1 rounded">All Absent</button>
          </div>
        </div>
        
        <div class="border rounded-lg max-h-96 overflow-y-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50 sticky top-0">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">Student</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500">Status</th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500">Check-In</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">Notes</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200" id="date-attendance-list">
              ${cohortStudents.map(s => {
                const rec = recordMap[s.id];
                const status = rec ? rec.status : '';
                const notes = rec ? (rec.notes || '') : '';
                const checkIn = rec && rec.check_in_time ? new Date(rec.check_in_time).toLocaleTimeString() : '';
                return `
                  <tr data-student-id="${s.id}">
                    <td class="px-4 py-3">
                      <div class="text-sm font-medium text-gray-900">${s.full_name}</div>
                      <div class="text-xs text-gray-500">${s.student_id || ''}</div>
                    </td>
                    <td class="px-4 py-3 text-center">
                      <select class="attendance-status px-2 py-1 border rounded text-sm">
                        <option value="" ${!status ? 'selected' : ''}>--</option>
                        <option value="present" ${status === 'present' ? 'selected' : ''}>Present</option>
                        <option value="absent" ${status === 'absent' ? 'selected' : ''}>Absent</option>
                        <option value="late" ${status === 'late' ? 'selected' : ''}>Late</option>
                        <option value="excused" ${status === 'excused' ? 'selected' : ''}>Excused</option>
                      </select>
                    </td>
                    <td class="px-4 py-3 text-center text-xs text-gray-500">${checkIn || '-'}</td>
                    <td class="px-4 py-3">
                      <input type="text" class="attendance-notes w-full px-2 py-1 border rounded text-sm" value="${notes}" placeholder="Notes">
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        
        <div class="flex justify-end space-x-3 mt-4">
          <button onclick="this.closest('.modal').remove()" class="px-4 py-2 border rounded-lg hover:bg-gray-100">Cancel</button>
          <button onclick="saveDateAttendance('${dateStr}')" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg">
            <i class="fas fa-save mr-2"></i>Save Attendance
          </button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to load attendance for this date');
  }
};

window.markAllDate = function(status) {
  document.querySelectorAll('#date-attendance-list .attendance-status').forEach(select => {
    select.value = status;
  });
};

window.saveDateAttendance = async function(dateStr) {
  try {
    const cohortId = currentAttendanceCohortId;
    const rows = document.querySelectorAll('#date-attendance-list tr');
    const attendanceRecords = [];
    
    rows.forEach(row => {
      const studentId = parseInt(row.dataset.studentId);
      const status = row.querySelector('.attendance-status').value;
      const notes = row.querySelector('.attendance-notes').value;
      if (status) {
        attendanceRecords.push({ studentId, status, notes });
      }
    });

    if (attendanceRecords.length === 0) {
      alert('Please set status for at least one student');
      return;
    }
    
    const response = await axios.post(`${API_BASE}/attendance/record-bulk`,
      { cohortId, attendanceDate: dateStr, attendanceRecords },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (response.data.success) {
      alert(`Attendance saved for ${dateStr}! (${attendanceRecords.length} records)`);
      document.querySelector('.modal').remove();
      loadAttendance();
    } else {
      alert('Error: ' + (response.data.error || 'Failed to save attendance'));
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to save attendance');
  }
};

window.emailAbsentStudents = async function(dateStr) {
  try {
    const rows = document.querySelectorAll('#date-attendance-list tr');
    const absentStudentIds = [];
    
    rows.forEach(row => {
      const status = row.querySelector('.attendance-status').value;
      if (status === 'absent') {
        const studentId = row.dataset.studentId;
        if (studentId) absentStudentIds.push(parseInt(studentId));
      }
    });
    
    if (absentStudentIds.length === 0) {
      alert('No students marked as "Absent" for this date.\n\nPlease mark absent students first, save the attendance, then use this button.');
      return;
    }

    const displayDate = new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    document.querySelector('.modal')?.remove();
    
    window._pendingAbsentEmail = {
      studentIds: absentStudentIds,
      dateStr: dateStr,
      displayDate: displayDate
    };
    
    switchTab('email');
    
    setTimeout(() => {
      const pending = window._pendingAbsentEmail;
      if (!pending) return;
      
      const selectedRadio = document.querySelector('input[name="email-recipient"][value="selected"]');
      if (selectedRadio) {
        selectedRadio.checked = true;
        toggleEmailRecipientOptions();
      }
      
      setTimeout(() => {
        const checkboxes = document.querySelectorAll('#email-student-list input[type="checkbox"]');
        checkboxes.forEach(cb => {
          cb.checked = pending.studentIds.includes(parseInt(cb.value));
        });
        
        document.getElementById('email-subject').value = `Absence Notice - FB6783 Applications of Advanced Derivatives & AI in Finance (${pending.dateStr})`;
        
        setEmailBodyHtml(`<p>Dear {{first_name}},</p>
<p>I noticed that you were absent from our class on <strong>${pending.displayDate}</strong>.</p>
<p>Attendance is an important component of this course, and I wanted to reach out to ensure everything is okay. If there were extenuating circumstances, please let me know so we can discuss any accommodations.</p>
<p>Please also note that any materials or announcements covered during the session are available on the <a href="https://ai-finance-lms.replit.app">course LMS platform</a>.</p>
<p>Best regards,<br>Professor</p>`);
        
        window._pendingAbsentEmail = null;
      }, 500);
    }, 300);
    
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to prepare absent email');
  }
};

window.createQRForDate = async function(dateStr) {
  try {
    const response = await axios.post(`${API_BASE}/attendance/session`, 
      { sessionDate: dateStr, duration: 30, cohortId: currentAttendanceCohortId },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (response.data.success) {
      document.querySelector('.modal')?.remove();
      showQRCode(response.data.data.sessionCode);
    } else {
      alert('Error: ' + (response.data.error || 'Failed to create session'));
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to create QR session');
  }
};

async function createAttendanceSession() {
  const today = new Date().toISOString().split('T')[0];
  
  const modal = document.createElement('div');
  modal.className = 'modal fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  modal.innerHTML = `
    <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
      <h2 class="text-2xl font-bold mb-4">
        <i class="fas fa-qrcode mr-2 text-indigo-600"></i>Generate QR Check-In
      </h2>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Date *</label>
          <input type="date" id="session-date" class="w-full px-3 py-2 border rounded-lg" value="${today}">
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Session Duration (minutes)</label>
          <input type="number" id="session-duration" class="w-full px-3 py-2 border rounded-lg" value="30" min="5" max="180">
          <p class="text-xs text-gray-500 mt-1">Students can scan the QR code within this time window</p>
        </div>
      </div>
      
      <div class="mt-6 flex justify-end space-x-3">
        <button onclick="this.closest('.modal').remove()" class="px-4 py-2 border rounded-lg hover:bg-gray-100">Cancel</button>
        <button onclick="submitAttendanceSession()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg">
          <i class="fas fa-qrcode mr-2"></i>Generate QR Code
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
}

async function submitAttendanceSession() {
  try {
    const sessionDate = document.getElementById('session-date').value;
    const duration = parseInt(document.getElementById('session-duration').value);
    
    if (!sessionDate) {
      alert('Please select a date');
      return;
    }
    
    const response = await axios.post(`${API_BASE}/attendance/session`, 
      { sessionDate, duration, cohortId: currentAttendanceCohortId },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    if (response.data.success) {
      document.querySelector('.modal').remove();
      showQRCode(response.data.data.sessionCode);
      loadAttendance();
    } else {
      alert('Error: ' + (response.data.error || 'Failed to create session'));
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to create session');
  }
}

async function viewStudentAttendance(studentId) {
  try {
    const response = await axios.get(`${API_BASE}/attendance/student/${studentId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    const records = response.data.success ? response.data.data : [];
    
    const modal = document.createElement('div');
    modal.className = 'modal fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h2 class="text-2xl font-bold mb-4">Attendance History</h2>
        
        ${records.length === 0 ? `
          <p class="text-gray-600">No attendance records found.</p>
        ` : `
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">Date</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-gray-500">Status</th>
                  <th class="px-4 py-3 text-center text-xs font-medium text-gray-500">Check-In</th>
                  <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">Notes</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                ${records.map(r => {
                  let statusColor = 'bg-gray-100 text-gray-800';
                  if (r.status === 'present') statusColor = 'bg-green-100 text-green-800';
                  else if (r.status === 'absent') statusColor = 'bg-red-100 text-red-800';
                  else if (r.status === 'late') statusColor = 'bg-yellow-100 text-yellow-800';
                  else if (r.status === 'excused') statusColor = 'bg-blue-100 text-blue-800';
                  const rawDate = r.attendance_date ? r.attendance_date.split('T')[0] : null;
                  const dateDisplay = rawDate ? new Date(rawDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '-';
                  
                  return `
                    <tr class="hover:bg-gray-50">
                      <td class="px-4 py-3 text-sm">${dateDisplay}</td>
                      <td class="px-4 py-3 text-center">
                        <span class="px-2 py-1 text-xs font-medium rounded-full ${statusColor}">
                          ${r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                        </span>
                      </td>
                      <td class="px-4 py-3 text-center text-sm">${r.check_in_time ? new Date(r.check_in_time).toLocaleTimeString() : '-'}</td>
                      <td class="px-4 py-3 text-sm text-gray-600">${r.notes || '-'}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
        
        <div class="mt-4 flex justify-end">
          <button onclick="this.closest('.modal').remove()" class="px-4 py-2 border rounded-lg hover:bg-gray-100">Close</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to load student attendance');
  }
}

async function exportAttendance(cohortId) {
  try {
    const response = await axios.get(`${API_BASE}/attendance/export/${cohortId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (!response.data.success) throw new Error('Failed to export');
    
    const data = response.data.data;
    
    const headers = ['Student ID', 'Full Name', 'Email', 'Date', 'Status', 'Check-In Time', 'Notes'];
    const rows = data.map(r => [
      r.student_id || '',
      r.full_name,
      r.email,
      r.attendance_date,
      r.status,
      r.check_in_time || '',
      r.notes || ''
    ]);
    
    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    alert('Attendance exported successfully!');
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to export attendance');
  }
}


// ==================== QR CODE GENERATION ====================

function getCheckinBaseUrl() {
  const host = window.location.hostname;
  if (host.endsWith('.replit.app') || host.endsWith('.repl.co')) {
    return window.location.origin;
  }
  return 'https://ai-finance-lms.replit.app';
}

function showQRCode(sessionCode) {
  const baseUrl = getCheckinBaseUrl();
  const checkinUrl = `${baseUrl}/checkin?code=${sessionCode}`;
  
  const modal = document.createElement('div');
  modal.id = 'qr-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          <i class="fas fa-qrcode text-indigo-600 mr-2"></i>Scan to Check In
        </h2>
        <button onclick="closeQRModal()" class="text-gray-500 hover:text-gray-700">
          <i class="fas fa-times text-2xl"></i>
        </button>
      </div>
      
      <div class="mb-6 p-6 bg-indigo-50 rounded-xl">
        <div id="qrcode" class="flex justify-center"></div>
      </div>
      
      <div class="mb-4 p-4 bg-gray-50 rounded-lg">
        <p class="text-sm text-gray-600 mb-2">Session Code:</p>
        <p class="text-4xl font-bold text-indigo-600 tracking-wider">${sessionCode}</p>
      </div>
      
      <div class="text-left space-y-2 mb-6">
        <p class="text-sm text-gray-600">
          <i class="fas fa-mobile-alt mr-2 text-indigo-500"></i>
          <strong>Students:</strong> Scan this QR code with your phone camera
        </p>
        <p class="text-sm text-gray-600">
          <i class="fas fa-link mr-2 text-indigo-500"></i>
          <strong>Or visit:</strong> <span class="text-xs">/checkin?code=${sessionCode}</span>
        </p>
      </div>
      
      <div class="flex gap-2">
        <button onclick="downloadQR('${sessionCode}')" class="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-semibold">
          <i class="fas fa-download mr-2"></i>Download
        </button>
        <button onclick="printQR()" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-semibold">
          <i class="fas fa-print mr-2"></i>Print
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Generate QR Code using qrcodejs library
  new QRCode(document.getElementById("qrcode"), {
    text: checkinUrl,
    width: 256,
    height: 256,
    colorDark: "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H
  });
}

function closeQRModal() {
  const modal = document.getElementById('qr-modal');
  if (modal) modal.remove();
}

function downloadQR(sessionCode) {
  const canvas = document.querySelector('#qrcode canvas');
  if (canvas) {
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.download = `attendance-qr-${sessionCode}.png`;
    a.href = url;
    a.click();
  }
}

function printQR() {
  window.print();
}

// Print styles for QR code
const style = document.createElement('style');
style.textContent = `
  @media print {
    body * {
      visibility: hidden;
    }
    #qr-modal, #qr-modal * {
      visibility: visible;
    }
    #qr-modal {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      background: white !important;
    }
    #qr-modal button {
      display: none;
    }
  }
`;
document.head.appendChild(style);

// ============================================
// ASSIGNMENTS MANAGEMENT (with AI Grading)
// ============================================

async function loadAssignments() {
  try {
    const token = localStorage.getItem('authToken');
    
    // Fetch assignments
    const assignmentsRes = await axios.get(`${API_BASE}/assignments/admin`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!assignmentsRes.data.success) throw new Error('Failed to load assignments');
    
    const assignments = assignmentsRes.data.data;
    
    // Fetch lessons for dropdown
    const lessonsRes = await axios.get(`${API_BASE}/admin/lessons`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    const lessons = (lessonsRes.data.data?.lessons || lessonsRes.data.data) || [];
    
    // Render assignments
    renderAssignments(assignments, lessons);
  } catch (error) {
    console.error('Error loading assignments:', error);
    alert('Failed to load assignments: ' + (error.response?.data?.message || error.message));
  }
}

function renderAssignments(assignments, lessons) {
  const panel = document.getElementById('assignments-panel');
  
  panel.innerHTML = `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">
          <i class="fas fa-clipboard-list mr-2"></i>Manage Assignments
        </h2>
        <div class="flex gap-2">
          <button onclick="exportGradesCSV()" class="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-semibold transition">
            <i class="fas fa-download mr-2"></i>Export Grades
          </button>
          <button onclick="openAssignmentModal()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition">
            <i class="fas fa-plus mr-2"></i>Create Assignment
          </button>
        </div>
      </div>
      
      ${assignments.length === 0 ? `
        <div class="text-center py-12 text-gray-500">
          <i class="fas fa-clipboard text-6xl mb-4"></i>
          <p class="text-xl">No assignments yet. Create one to get started!</p>
        </div>
      ` : `
        <div class="space-y-4">
          ${assignments.map(assignment => `
            <div class="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
              <div class="flex justify-between items-start mb-4">
                <div class="flex-1">
                  <div class="flex items-center gap-3 mb-2">
                    <h3 class="text-xl font-bold text-gray-800">${assignment.title}</h3>
                    <span class="px-3 py-1 rounded-full text-sm font-semibold ${getAssignmentTypeColor(assignment.type)}">
                      ${assignment.type.toUpperCase()}
                    </span>
                    ${assignment.use_ai_grading ? `
                      <span class="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold">
                        <i class="fas fa-robot mr-1"></i>AI Grading
                      </span>
                    ` : ''}
                  </div>
                  <p class="text-gray-600 mb-2">${assignment.description || 'No description'}</p>
                  <div class="flex gap-4 text-sm text-gray-500">
                    <span><i class="fas fa-book mr-1"></i>${assignment.lesson_title || 'No lesson'}</span>
                    <span><i class="fas fa-calendar mr-1"></i>Due: ${formatDate(assignment.due_date)}</span>
                    <span><i class="fas fa-star mr-1"></i>${assignment.total_points} points</span>
                    ${assignment.submission_count !== undefined ? `
                      <span><i class="fas fa-users mr-1"></i>${assignment.submission_count} submissions</span>
                    ` : ''}
                    ${(() => {
                      const sub = assignment.submission_count || 0;
                      const graded = assignment.graded_count || 0;
                      const ungraded = Math.max(0, sub - graded);
                      if (sub === 0) return '';
                      return ungraded > 0
                        ? `<span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700"><i class="fas fa-exclamation-circle mr-1"></i>${ungraded} ungraded</span>`
                        : `<span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700"><i class="fas fa-check-circle mr-1"></i>All graded</span>`;
                    })()}
                  </div>
                </div>
                <div class="flex gap-2">
                  <button onclick='viewSubmissions(${JSON.stringify(assignment).replace(/'/g, "&apos;")})' 
                          class="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition">
                    <i class="fas fa-list mr-1"></i>Submissions
                  </button>
                  <button onclick='editAssignment(${JSON.stringify(assignment).replace(/'/g, "&apos;")})' 
                          class="px-4 py-2 bg-yellow-100 hover:bg-yellow-200 text-yellow-700 rounded-lg transition">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button onclick="deleteAssignment(${assignment.id})" 
                          class="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
              
              ${assignment.use_ai_grading && assignment.ai_rubric ? `
                <div class="mt-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h4 class="font-semibold text-purple-900 mb-2">
                    <i class="fas fa-robot mr-2"></i>AI Grading Configuration
                  </h4>
                  <p class="text-sm text-purple-800 mb-2"><strong>Auto-grade:</strong> ${assignment.auto_grade ? 'Yes' : 'No (Professor review required)'}</p>
                  <details class="text-sm text-purple-700">
                    <summary class="cursor-pointer hover:text-purple-900 font-medium">View Rubric</summary>
                    <pre class="mt-2 p-3 bg-white rounded border border-purple-200 overflow-auto max-h-40 text-xs">${assignment.ai_rubric}</pre>
                  </details>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      `}
    </div>
    
    <!-- Assignment Modal -->
    <div id="assignment-modal" class="modal fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 hidden">
      <div class="bg-white rounded-lg shadow-xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-2xl font-bold text-gray-800" id="assignment-modal-title">Create Assignment</h3>
          <button onclick="closeAssignmentModal()" class="text-gray-500 hover:text-gray-700">
            <i class="fas fa-times text-2xl"></i>
          </button>
        </div>
        
        <form id="assignment-form" onsubmit="saveAssignment(event)">
          <input type="hidden" id="assignment-id">
          
          <div class="space-y-4">
            <!-- Title -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-2">Title*</label>
              <input type="text" id="assignment-title" required
                     class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                     placeholder="e.g., Options Pricing Lab 1">
            </div>
            
            <!-- Description -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-2">Description</label>
              <textarea id="assignment-description" rows="3"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        placeholder="Assignment instructions and requirements..."></textarea>
            </div>
            
            <!-- Lesson & Type -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Lesson</label>
                <select id="assignment-lesson" 
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select a lesson</option>
                  ${lessons.map(l => `<option value="${l.id}">${l.title}</option>`).join('')}
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Type*</label>
                <select id="assignment-type" required
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                  <option value="homework">Homework</option>
                  <option value="lab">Lab</option>
                  <option value="exercise">Exercise</option>
                  <option value="project">Project</option>
                </select>
              </div>
            </div>
            
            <!-- Due Date, Points & Max Attempts -->
            <div class="grid grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Due Date*</label>
                <input type="datetime-local" id="assignment-due-date" required
                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
              </div>
              
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Total Points*</label>
                <input type="number" id="assignment-points" required value="100" min="1"
                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
              </div>

              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Max Attempts</label>
                <input type="number" id="assignment-max-attempts" value="1" min="1" max="99"
                       class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
                <p class="text-xs text-gray-400 mt-1">How many times students can submit</p>
              </div>
            </div>
            
            <!-- AI Grading Section -->
            <div class="border-t pt-4 mt-4">
              <div class="flex items-center gap-3 mb-4">
                <input type="checkbox" id="use-ai-grading" 
                       onchange="toggleAIGradingFields()"
                       class="w-5 h-5 text-indigo-600 rounded">
                <label for="use-ai-grading" class="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <i class="fas fa-robot text-purple-600"></i>
                  Enable AI Grading
                </label>
              </div>
              
              <div id="ai-grading-fields" class="space-y-4 hidden">
                <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p class="text-sm text-purple-800 mb-3">
                    <i class="fas fa-info-circle mr-1"></i>
                    AI will grade submissions based on your rubric. You can review and override AI grades.
                  </p>
                  
                  <!-- Rubric Template Selector -->
                  <div class="mb-4">
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Load from Template</label>
                    <div class="flex gap-2">
                      <select id="rubric-template-select" class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                        <option value="">-- Select a template --</option>
                      </select>
                      <button type="button" onclick="loadRubricTemplate()" class="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200">
                        <i class="fas fa-download mr-1"></i> Load
                      </button>
                      <button type="button" onclick="openTemplateManager()" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
                        <i class="fas fa-cog"></i>
                      </button>
                    </div>
                  </div>
                  
                  <!-- AI Rubric -->
                  <div class="mb-4">
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Grading Rubric (Prompt)*</label>
                    <textarea id="ai-rubric" rows="6"
                              class="w-full px-4 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 font-mono text-sm"
                              placeholder="Example:
Grade this derivatives homework based on:
1. Correct identification of option types (25 points)
2. Accurate payoff calculations (40 points)
3. Clear diagram labels (20 points)
4. Written explanation quality (15 points)

Deduct points for:
- Missing calculations
- Incorrect formulas
- Unclear explanations

Provide a score out of 100 and brief feedback."></textarea>
                    <div class="mt-2 flex justify-end">
                      <button type="button" onclick="saveAsTemplate()" class="text-sm px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200">
                        <i class="fas fa-save mr-1"></i> Save as Template
                      </button>
                    </div>
                  </div>
                  
                  <!-- Auto-grade Toggle -->
                  <div class="flex items-center gap-3">
                    <input type="checkbox" id="auto-grade" 
                           class="w-5 h-5 text-indigo-600 rounded">
                    <label for="auto-grade" class="text-sm text-gray-700">
                      <strong>Auto-grade immediately</strong> (AI grades appear instantly; no professor review required)
                    </label>
                  </div>
                  <p class="text-xs text-gray-500 ml-8 mt-1">
                    If unchecked, AI will suggest grades but professor must approve them.
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Questions Section -->
          <div class="border-t pt-4 mt-4">
            <div class="flex items-center justify-between mb-4">
              <label class="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <i class="fas fa-question-circle text-blue-600"></i>
                Questions
              </label>
              <button type="button" onclick="addQuestion()" class="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition">
                <i class="fas fa-plus mr-1"></i>Add Question
              </button>
            </div>
            <div id="questions-container" class="space-y-4">
              <!-- Questions will be added here dynamically -->
            </div>
            <p class="text-xs text-gray-500 mt-2">
              <i class="fas fa-info-circle mr-1"></i>
              Add questions for students to answer. Points per question will be used for AI grading.
            </p>
          </div>
          
          <div class="flex gap-3 mt-6">
            <button type="submit" class="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold transition">
              <i class="fas fa-save mr-2"></i>Save Assignment
            </button>
            <button type="button" onclick="closeAssignmentModal()" 
                    class="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-semibold transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function getAssignmentTypeColor(type) {
  const colors = {
    homework: 'bg-blue-100 text-blue-800',
    lab: 'bg-green-100 text-green-800',
    exercise: 'bg-yellow-100 text-yellow-800',
    project: 'bg-red-100 text-red-800'
  };
  return colors[type] || 'bg-gray-100 text-gray-800';
}

function openAssignmentModal(assignment = null) {
  const modal = document.getElementById('assignment-modal');
  const title = document.getElementById('assignment-modal-title');
  
  clearQuestions();
  
  if (assignment) {
    title.textContent = 'Edit Assignment';
    document.getElementById('assignment-id').value = assignment.id;
    document.getElementById('assignment-title').value = assignment.title;
    document.getElementById('assignment-description').value = assignment.description || '';
    document.getElementById('assignment-lesson').value = assignment.lesson_id || '';
    document.getElementById('assignment-type').value = assignment.type;
    document.getElementById('assignment-due-date').value = formatDateTimeLocal(assignment.due_date);
    document.getElementById('assignment-points').value = assignment.total_points;
    document.getElementById('assignment-max-attempts').value = assignment.max_attempts || 1;
    
    if (assignment.ai_grading_enabled) {
      document.getElementById('use-ai-grading').checked = true;
      document.getElementById('ai-rubric').value = assignment.ai_grading_prompt || '';
      document.getElementById('auto-grade').checked = assignment.ai_grading_mode === 'auto';
    }
    toggleAIGradingFields();
    
    if (assignment.questions_json) {
      try {
        const questions = JSON.parse(assignment.questions_json);
        loadQuestions(questions);
      } catch (e) {
        console.error('Error parsing questions:', e);
      }
    }
  } else {
    title.textContent = 'Create Assignment';
    document.getElementById('assignment-form').reset();
    document.getElementById('assignment-id').value = '';
    toggleAIGradingFields();
  }
  
  modal.classList.remove('hidden');
}

function closeAssignmentModal() {
  const modal = document.getElementById('assignment-modal');
  modal.classList.add('hidden');
  document.getElementById('assignment-form').reset();
  clearQuestions();
}

function toggleAIGradingFields() {
  const checked = document.getElementById('use-ai-grading').checked;
  const fields = document.getElementById('ai-grading-fields');
  
  if (checked) {
    fields.classList.remove('hidden');
    document.getElementById('ai-rubric').required = true;
    loadRubricTemplates();
  } else {
    fields.classList.add('hidden');
    document.getElementById('ai-rubric').required = false;
  }
}

let questionCounter = 0;

function addQuestion(question = null) {
  questionCounter++;
  const container = document.getElementById('questions-container');
  const qId = question?.id || questionCounter;
  
  const questionHtml = `
    <div class="question-item bg-gray-50 border rounded-lg p-4" data-question-id="${qId}">
      <div class="flex justify-between items-start mb-3">
        <span class="text-sm font-semibold text-gray-600">Question ${container.children.length + 1}</span>
        <button type="button" onclick="removeQuestion(this)" class="text-red-500 hover:text-red-700">
          <i class="fas fa-trash"></i>
        </button>
      </div>
      <div class="space-y-3">
        <div>
          <label class="text-xs font-medium text-gray-600 mb-1 block">Question Text</label>
          <textarea class="question-text w-full px-3 py-2 border rounded-lg text-sm" rows="4" 
                    placeholder="Enter the full question text here...">${question?.text || ''}</textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-xs font-medium text-gray-600 mb-1 block">Type</label>
            <select class="question-type w-full px-3 py-2 border rounded-lg" onchange="toggleQuestionOptions(this)">
              <option value="essay" ${question?.type === 'essay' ? 'selected' : ''}>Essay (Long Answer)</option>
              <option value="short_answer" ${question?.type === 'short_answer' ? 'selected' : ''}>Short Answer</option>
              <option value="multiple_choice" ${question?.type === 'multiple_choice' ? 'selected' : ''}>Multiple Choice</option>
            </select>
          </div>
          <div>
            <label class="text-xs font-medium text-gray-600 mb-1 block">Points</label>
            <input type="number" class="question-points w-full px-3 py-2 border rounded-lg" 
                   placeholder="Points" value="${question?.points || 10}" min="1">
          </div>
        </div>
        <div class="mc-options ${question?.type === 'multiple_choice' ? '' : 'hidden'}">
          <label class="text-xs text-gray-600 mb-1 block">Options (one per line)</label>
          <textarea class="question-options w-full px-3 py-2 border rounded-lg text-sm" rows="4" 
                    placeholder="Option A\nOption B\nOption C\nOption D">${question?.options?.join('\n') || ''}</textarea>
          <label class="text-xs text-gray-600 mt-2 mb-1 block">Correct Answer (0-based index)</label>
          <input type="number" class="question-correct w-full px-3 py-2 border rounded-lg" min="0"
                 placeholder="e.g., 0 for first option" value="${question?.correctAnswer ?? ''}">
        </div>
        <details class="border border-indigo-100 rounded-lg">
          <summary class="px-3 py-2 text-xs font-semibold text-indigo-600 cursor-pointer hover:bg-indigo-50 rounded-lg">
            <i class="fas fa-lightbulb mr-1"></i>Sample Answer & Grading Guidance (for AI)
          </summary>
          <div class="p-3 space-y-3 bg-indigo-50/50">
            <div>
              <label class="text-xs text-gray-600 mb-1 block">Sample / Model Answer</label>
              <textarea class="question-sample-answer w-full px-3 py-2 border rounded-lg text-sm" rows="5" 
                        placeholder="Provide the ideal answer for reference...">${question?.sampleAnswer || ''}</textarea>
            </div>
            <div>
              <label class="text-xs text-gray-600 mb-1 block">Grading Guidance</label>
              <textarea class="question-guidance w-full px-3 py-2 border rounded-lg text-sm" rows="3" 
                        placeholder="e.g., Must mention delta hedging. Accept both numerical and formula answers...">${question?.guidance || ''}</textarea>
            </div>
          </div>
        </details>
      </div>
    </div>
  `;
  
  container.insertAdjacentHTML('beforeend', questionHtml);
}

function removeQuestion(btn) {
  btn.closest('.question-item').remove();
  renumberQuestions();
}

function renumberQuestions() {
  const container = document.getElementById('questions-container');
  const items = container.querySelectorAll('.question-item');
  items.forEach((item, idx) => {
    item.querySelector('.text-gray-600').textContent = `Question ${idx + 1}`;
  });
}

function toggleQuestionOptions(select) {
  const mcOptions = select.closest('.space-y-3').querySelector('.mc-options');
  if (select.value === 'multiple_choice') {
    mcOptions.classList.remove('hidden');
  } else {
    mcOptions.classList.add('hidden');
  }
}

function getQuestionsData() {
  const container = document.getElementById('questions-container');
  const items = container.querySelectorAll('.question-item');
  const questions = [];
  
  items.forEach((item, idx) => {
    const type = item.querySelector('.question-type').value;
    const q = {
      id: idx + 1,
      text: item.querySelector('.question-text').value,
      points: parseInt(item.querySelector('.question-points').value) || 10,
      type: type
    };
    
    if (type === 'multiple_choice') {
      const optionsStr = item.querySelector('.question-options').value;
      q.options = optionsStr.split('\n').map(o => o.trim()).filter(o => o);
      const correctVal = item.querySelector('.question-correct').value;
      q.correctAnswer = correctVal !== '' ? parseInt(correctVal) : 0;
    }
    
    const sampleAnswer = item.querySelector('.question-sample-answer')?.value?.trim();
    const guidance = item.querySelector('.question-guidance')?.value?.trim();
    if (sampleAnswer) q.sampleAnswer = sampleAnswer;
    if (guidance) q.guidance = guidance;
    
    if (q.text.trim()) {
      questions.push(q);
    }
  });
  
  return questions;
}

function clearQuestions() {
  document.getElementById('questions-container').innerHTML = '';
  questionCounter = 0;
}

function loadQuestions(questions) {
  clearQuestions();
  if (questions && Array.isArray(questions)) {
    questions.forEach(q => addQuestion(q));
  }
}

async function saveAssignment(event) {
  event.preventDefault();
  
  const token = localStorage.getItem('authToken');
  const id = document.getElementById('assignment-id').value;
  const useAI = document.getElementById('use-ai-grading').checked;
  
  const questions = getQuestionsData();
  
  const data = {
    title: document.getElementById('assignment-title').value,
    description: document.getElementById('assignment-description').value,
    lesson_id: document.getElementById('assignment-lesson').value || null,
    type: document.getElementById('assignment-type').value,
    due_date: document.getElementById('assignment-due-date').value,
    total_points: parseInt(document.getElementById('assignment-points').value),
    use_ai_grading: useAI,
    max_attempts: parseInt(document.getElementById('assignment-max-attempts').value) || 1,
    questions: questions.length > 0 ? questions : null
  };
  
  if (useAI) {
    data.ai_rubric = document.getElementById('ai-rubric').value;
    data.auto_grade = document.getElementById('auto-grade').checked;
  }
  
  try {
    const url = id ? `${API_BASE}/assignments/${id}` : `${API_BASE}/assignments`;
    const method = id ? 'put' : 'post';
    
    const res = await axios[method](url, data, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (res.data.success) {
      alert(id ? 'Assignment updated!' : 'Assignment created!');
      closeAssignmentModal();
      loadAssignments();
    }
  } catch (error) {
    console.error('Error saving assignment:', error);
    alert('Failed to save assignment: ' + (error.response?.data?.message || error.message));
  }
}

function editAssignment(assignment) {
  openAssignmentModal(assignment);
}

async function deleteAssignment(id) {
  if (!confirm('Are you sure you want to delete this assignment? This will also delete all submissions.')) {
    return;
  }
  
  const token = localStorage.getItem('authToken');
  
  try {
    const res = await axios.delete(`${API_BASE}/assignments/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (res.data.success) {
      alert('Assignment deleted!');
      loadAssignments();
    }
  } catch (error) {
    console.error('Error deleting assignment:', error);
    alert('Failed to delete assignment: ' + (error.response?.data?.message || error.message));
  }
}

let _currentGradingAssignment = null;
let _singleSubmissionId = null;

function filterSubmissions(filter) {
  const list = document.getElementById('submissions-list');
  const cards = list ? list.querySelectorAll('[id^="submission-"]') : [];
  console.log('[filterSubmissions]', filter, 'cards:', cards.length);
  document.querySelectorAll('.submission-filter-btn').forEach(btn => {
    if (btn.dataset.filter === filter) {
      btn.classList.add('bg-indigo-600', 'text-white');
      btn.classList.remove('bg-white', 'border', 'border-amber-300', 'border-green-300', 'border-purple-300', 'text-amber-700', 'text-green-700', 'text-purple-700');
    } else {
      btn.classList.remove('bg-indigo-600', 'text-white');
      btn.classList.add('bg-white');
      const f = btn.dataset.filter;
      if (f === 'ungraded') btn.classList.add('border', 'border-amber-300', 'text-amber-700');
      else if (f === 'graded') btn.classList.add('border', 'border-green-300', 'text-green-700');
      else if (f === 'resubmission') btn.classList.add('border', 'border-purple-300', 'text-purple-700');
      else btn.classList.add('text-gray-700', 'border', 'border-gray-300');
    }
  });
  document.querySelectorAll('#submissions-list > [id^="submission-"]').forEach(card => {
    const status = card.dataset.status || 'submitted';
    const attempt = parseInt(card.dataset.attempt || '1');
    let show = true;
    if (filter === 'ungraded') show = status !== 'graded';
    else if (filter === 'graded') show = status === 'graded';
    else if (filter === 'resubmission') show = attempt > 1;
    card.style.display = show ? '' : 'none';
  });
}

function sortSubmissions(mode) {
  const list = document.getElementById('submissions-list');
  if (!list) return;
  const cards = Array.from(list.querySelectorAll('[id^="submission-"]'));
  cards.sort((a, b) => {
    if (mode === 'ungraded-first') {
      const ag = (a.dataset.status === 'graded') ? 1 : 0;
      const bg = (b.dataset.status === 'graded') ? 1 : 0;
      if (ag !== bg) return ag - bg;
      return (b.dataset.submittedAt || '').localeCompare(a.dataset.submittedAt || '');
    }
    if (mode === 'newest') return (b.dataset.submittedAt || '').localeCompare(a.dataset.submittedAt || '');
    if (mode === 'oldest') return (a.dataset.submittedAt || '').localeCompare(b.dataset.submittedAt || '');
    if (mode === 'name') return (a.dataset.studentName || '').localeCompare(b.dataset.studentName || '');
    return 0;
  });
  cards.forEach(c => list.appendChild(c));
}

async function viewSubmissions(assignment, preserveState) {
  _currentGradingAssignment = assignment;
  _singleSubmissionId = null;
  const token = localStorage.getItem('authToken');
  
  try {
    const response = await axios.get(`${API_BASE}/assignments/${assignment.id}/submissions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!response.data.success) {
      alert('Failed to load submissions');
      return;
    }
    
    const submissions = response.data.data || [];
    let questions = [];
    try {
      questions = JSON.parse(assignment.questions_json || '[]');
    } catch (e) {}

    const gradedCount = submissions.filter(s => s.status === 'graded').length;
    const ungradedCount = submissions.length - gradedCount;
    const resubmissionCount = submissions.filter(s => (s.attempt_number || 1) > 1).length;
    
    const existing = document.getElementById('submissions-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'submissions-modal';
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <div class="p-6 border-b flex justify-between items-start">
          <div>
            <h2 class="text-2xl font-bold text-gray-800">Submissions: ${assignment.title}</h2>
            <p class="text-gray-500 mt-1">
              <span id="submissions-total-label">${submissions.length} submission(s)</span>
              <span id="submissions-ungraded-chip" class="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${ungradedCount > 0 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}">
                ${ungradedCount > 0 ? ungradedCount + ' ungraded' : 'All graded'}
              </span>
              <span id="submissions-resub-chip" class="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700" style="${resubmissionCount > 0 ? '' : 'display:none;'}">
                ${resubmissionCount} resubmission${resubmissionCount === 1 ? '' : 's'}
              </span>
            </p>
          </div>
          <div class="flex items-center gap-3">
            ${submissions.length > 0 && assignment.ai_grading_enabled ? `
              <button onclick="regradeAll(${assignment.id})" id="regrade-all-btn"
                      class="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors text-sm">
                <i class="fas fa-sync-alt mr-2"></i>Recalculate All Grades
              </button>
            ` : ''}
            <button onclick="closeSubmissionsModal()" class="text-gray-400 hover:text-gray-600 text-2xl">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
        
        ${submissions.length > 0 ? `
          <div class="px-6 py-3 border-b bg-gray-50 flex items-center gap-2 flex-wrap">
            <span class="text-sm font-medium text-gray-600 mr-2">Filter:</span>
            <button onclick="filterSubmissions('all')" data-filter="all"
                    class="submission-filter-btn px-3 py-1 rounded-full text-xs font-semibold bg-indigo-600 text-white">
              All (<span class="filter-count-all">${submissions.length}</span>)
            </button>
            <button onclick="filterSubmissions('ungraded')" data-filter="ungraded"
                    class="submission-filter-btn px-3 py-1 rounded-full text-xs font-semibold bg-white border border-amber-300 text-amber-700 hover:bg-amber-50">
              <i class="fas fa-exclamation-circle mr-1"></i>Ungraded (<span class="filter-count-ungraded">${ungradedCount}</span>)
            </button>
            <button onclick="filterSubmissions('graded')" data-filter="graded"
                    class="submission-filter-btn px-3 py-1 rounded-full text-xs font-semibold bg-white border border-green-300 text-green-700 hover:bg-green-50">
              <i class="fas fa-check mr-1"></i>Graded (<span class="filter-count-graded">${gradedCount}</span>)
            </button>
            <button onclick="filterSubmissions('resubmission')" data-filter="resubmission"
                    class="submission-filter-btn px-3 py-1 rounded-full text-xs font-semibold bg-white border border-purple-300 text-purple-700 hover:bg-purple-50"
                    style="${resubmissionCount > 0 ? '' : 'display:none;'}">
              <i class="fas fa-redo mr-1"></i>Resubmissions (<span class="filter-count-resubmission">${resubmissionCount}</span>)
            </button>
            <span class="ml-auto text-sm text-gray-600">Sort:</span>
            <select id="submissions-sort-select" onchange="sortSubmissions(this.value)" class="text-xs border rounded px-2 py-1">
              <option value="ungraded-first">Ungraded first</option>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Student name</option>
            </select>
          </div>
        ` : ''}
        
        <div class="flex-1 min-h-0 overflow-auto p-6" id="submissions-scroll-area">
          ${submissions.length === 0 ? `
            <div class="text-center text-gray-500 py-12">
              <i class="fas fa-inbox text-4xl mb-4"></i>
              <p>No submissions yet</p>
            </div>
          ` : `
            <div class="space-y-4" id="submissions-list">
              ${[...submissions].sort((a, b) => {
                const aGraded = a.status === 'graded' ? 1 : 0;
                const bGraded = b.status === 'graded' ? 1 : 0;
                if (aGraded !== bGraded) return aGraded - bGraded;
                return new Date(b.submitted_at) - new Date(a.submitted_at);
              }).map(sub => renderSubmissionCard(sub, assignment, questions, token)).join('')}
            </div>
          `}
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);

    if (preserveState) {
      if (preserveState.sort) {
        const sel = document.getElementById('submissions-sort-select');
        if (sel) {
          sel.value = preserveState.sort;
          sortSubmissions(preserveState.sort);
        }
      }
      if (preserveState.filter && preserveState.filter !== 'all') {
        filterSubmissions(preserveState.filter);
      }
      if (typeof preserveState.scrollTop === 'number') {
        const scrollArea = document.getElementById('submissions-scroll-area');
        if (scrollArea) scrollArea.scrollTop = preserveState.scrollTop;
      }
    }
  } catch (error) {
    console.error('Error loading submissions:', error);
    alert('Failed to load submissions');
  }
}

function _getActiveSubmissionFilter() {
  const btn = document.querySelector('.submission-filter-btn.bg-indigo-600');
  return btn ? (btn.dataset.filter || 'all') : 'all';
}

function _captureSubmissionsModalState() {
  const scrollArea = document.getElementById('submissions-scroll-area');
  const sel = document.getElementById('submissions-sort-select');
  return {
    filter: _getActiveSubmissionFilter(),
    sort: sel ? sel.value : null,
    scrollTop: scrollArea ? scrollArea.scrollTop : 0,
  };
}

function _recountAndUpdateSubmissionUI() {
  const list = document.getElementById('submissions-list');
  if (!list) return;
  const cards = Array.from(list.querySelectorAll('[id^="submission-"]'));
  const total = cards.length;
  let graded = 0, ungraded = 0, resubmission = 0;
  cards.forEach(c => {
    if ((c.dataset.status || 'submitted') === 'graded') graded++;
    else ungraded++;
    if (parseInt(c.dataset.attempt || '1') > 1) resubmission++;
  });

  const totalLabel = document.getElementById('submissions-total-label');
  if (totalLabel) totalLabel.textContent = `${total} submission(s)`;

  const ungradedChip = document.getElementById('submissions-ungraded-chip');
  if (ungradedChip) {
    ungradedChip.textContent = ungraded > 0 ? `${ungraded} ungraded` : 'All graded';
    ungradedChip.classList.remove('bg-amber-100', 'text-amber-700', 'bg-green-100', 'text-green-700');
    if (ungraded > 0) ungradedChip.classList.add('bg-amber-100', 'text-amber-700');
    else ungradedChip.classList.add('bg-green-100', 'text-green-700');
  }

  const resubChip = document.getElementById('submissions-resub-chip');
  if (resubChip) {
    if (resubmission > 0) {
      resubChip.textContent = `${resubmission} resubmission${resubmission === 1 ? '' : 's'}`;
      resubChip.style.display = '';
    } else {
      resubChip.style.display = 'none';
    }
  }

  const setCount = (cls, n) => {
    document.querySelectorAll('.' + cls).forEach(el => { el.textContent = String(n); });
  };
  setCount('filter-count-all', total);
  setCount('filter-count-ungraded', ungraded);
  setCount('filter-count-graded', graded);
  setCount('filter-count-resubmission', resubmission);

  const resubFilterBtn = document.querySelector('.submission-filter-btn[data-filter="resubmission"]');
  if (resubFilterBtn) resubFilterBtn.style.display = resubmission > 0 ? '' : 'none';
}

function _updateSubmissionCardToGraded(submissionId, score, maxPoints) {
  const card = document.getElementById('submission-' + submissionId);
  if (!card) return null;

  card.dataset.status = 'graded';
  card.classList.remove('border-amber-300', 'bg-amber-50/30', 'border-l-4', 'border-l-amber-500');

  const needsBadge = card.querySelector('.submission-needs-grading-badge');
  if (needsBadge) needsBadge.remove();

  const statusBadge = card.querySelector('.submission-status-badge');
  if (statusBadge) {
    statusBadge.classList.remove('bg-blue-100', 'text-blue-800', 'bg-gray-100', 'text-gray-800');
    statusBadge.classList.add('bg-green-100', 'text-green-800');
    statusBadge.textContent = 'GRADED';
  }

  if (score !== null && score !== undefined && score !== '') {
    let scoreDisplay = card.querySelector('.submission-score-display');
    const max = maxPoints != null ? maxPoints : (scoreDisplay ? scoreDisplay.dataset.max : '');
    if (scoreDisplay) {
      scoreDisplay.dataset.max = max;
      scoreDisplay.textContent = `${score}/${max}`;
    } else {
      const headerRight = card.querySelector('.submission-card-header-right')
        || card.querySelector('.flex.items-center.gap-3');
      if (headerRight) {
        const scoreSpan = document.createElement('span');
        scoreSpan.className = 'text-lg font-bold text-indigo-600 submission-score-display';
        scoreSpan.dataset.max = max;
        scoreSpan.textContent = `${score}/${max}`;
        headerRight.appendChild(scoreSpan);
      }
    }
  }

  const aiLabel = card.querySelector('.submission-ai-grade-label');
  if (aiLabel) aiLabel.textContent = 'Re-run AI Grading';
  const finalizeLabel = card.querySelector('.submission-finalize-label');
  if (finalizeLabel) finalizeLabel.textContent = 'Update Grade';

  card.classList.add('ring-2', 'ring-green-400');
  setTimeout(() => card.classList.remove('ring-2', 'ring-green-400'), 4000);

  return card;
}

const _subGradeData = {};

function openGradeModalForSub(subId) {
  const data = _subGradeData[subId];
  if (data) {
    openGradeModal(subId, data.maxPoints, data.suggestedScore, data.aiResults, data.questions, data.savedFeedback);
  } else {
    openGradeModal(subId, 100, null, null, [], '');
  }
}

function renderSubmissionCard(sub, assignment, questions, token) {
  let answers = [];
  try { answers = JSON.parse(sub.answers_json || '[]'); } catch (e) {}
  let aiResults = null;
  try { aiResults = sub.ai_feedback ? JSON.parse(sub.ai_feedback) : null; } catch (e) {}

  _subGradeData[sub.id] = {
    maxPoints: assignment.total_points,
    suggestedScore: sub.ai_grade || null,
    aiResults: aiResults,
    questions: questions,
    savedFeedback: sub.feedback || sub.professor_comments || ''
  };
  
  const attemptNum = sub.attempt_number || 1;
  const isResubmission = attemptNum > 1;
  return `
    <div class="border rounded-lg p-4 hover:shadow-md transition-shadow ${sub.status !== 'graded' ? 'border-amber-300 bg-amber-50/30 border-l-4 border-l-amber-500' : ''} ${isResubmission ? 'ring-1 ring-purple-200' : ''}" 
         id="submission-${sub.id}" 
         data-status="${sub.status}" 
         data-attempt="${attemptNum}"
         data-submitted-at="${sub.submitted_at}"
         data-student-name="${(sub.student_name || '').replace(/"/g, '&quot;')}">
      <div class="flex justify-between items-start mb-3">
        <div>
          <h4 class="font-semibold text-gray-800">
            ${sub.student_name || 'Unknown Student'}
            ${isResubmission ? `<span class="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700"><i class="fas fa-redo mr-1"></i>Attempt ${attemptNum}</span>` : ''}
            ${sub.status !== 'graded' ? `<span class="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 submission-needs-grading-badge"><i class="fas fa-exclamation-circle mr-1"></i>Needs grading</span>` : ''}
          </h4>
          <p class="text-sm text-gray-500">Submitted: ${new Date(sub.submitted_at).toLocaleString()}</p>
        </div>
        <div class="flex items-center gap-3 submission-card-header-right">
          <span class="px-3 py-1 rounded-full text-sm font-semibold submission-status-badge ${
            sub.status === 'graded' ? 'bg-green-100 text-green-800' :
            sub.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
            'bg-gray-100 text-gray-800'
          }">
            ${(sub.status || 'submitted').toUpperCase()}
          </span>
          ${(sub.final_grade !== null || sub.grade !== null) ? `
            <span class="text-lg font-bold text-indigo-600 submission-score-display" data-max="${assignment.total_points}">
              ${sub.final_grade ?? sub.grade}/${assignment.total_points}
            </span>
          ` : ''}
        </div>
      </div>
      
      ${answers.length > 0 ? `
        <div class="mb-4 space-y-3">
          ${answers.map((a, idx) => {
            const q = questions.find(qu => qu.id === a.questionId) || {};
            const aiResult = aiResults?.results?.find(r => r.questionId === a.questionId);
            return `
              <div class="bg-gray-50 rounded-lg p-3">
                <div class="flex justify-between items-start">
                  <div class="flex-1 min-w-0">
                    <span class="text-sm font-semibold text-gray-600">Q${idx + 1}: ${escapeHtml(q.text || '')}</span>
                    <p class="text-gray-800 mt-1 whitespace-pre-wrap break-words">${a.answer ? escapeHtml(a.answer) : '(No answer)'}</p>
                  </div>
                  ${aiResult ? `
                    <div class="ml-4 text-right">
                      <span class="text-sm font-bold ${aiResult.score === aiResult.maxScore ? 'text-green-600' : 'text-orange-600'}">
                        ${aiResult.score}/${aiResult.maxScore}
                      </span>
                    </div>
                  ` : ''}
                </div>
                ${aiResult?.feedback ? `
                  <p class="text-sm text-purple-700 mt-2 bg-purple-50 p-2 rounded whitespace-pre-wrap break-words">
                    <i class="fas fa-robot mr-1"></i>${escapeHtml(aiResult.feedback)}
                  </p>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}
      
      ${aiResults ? `
        <div class="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-4">
          <div class="flex items-center gap-2 text-purple-700 mb-2">
            <i class="fas fa-robot"></i>
            <span class="font-semibold">AI Score: ${aiResults.totalScore}/${aiResults.maxScore} (${aiResults.percentage}%)</span>
          </div>
          ${aiResults.overallFeedback ? `
            <p class="text-sm text-purple-600 whitespace-pre-wrap break-words">${escapeHtml(aiResults.overallFeedback)}</p>
          ` : ''}
        </div>
      ` : ''}
      
      ${sub.files && sub.files.length > 0 ? `
        <div class="mb-4">
          <h5 class="text-sm font-semibold text-gray-600 mb-2"><i class="fas fa-paperclip mr-1"></i>Attached Files</h5>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${sub.files.map(f => {
              const isImage = (f.file_type || '').startsWith('image/');
              const fileUrl = API_BASE + '/assignments/submission-files/' + f.id + '/download?token=' + encodeURIComponent(token);
              return `
                <div class="border rounded-lg p-2 bg-gray-50">
                  ${isImage ? `
                    <a href="${fileUrl}" target="_blank" class="block mb-1">
                      <img src="${fileUrl}" alt="${f.file_name}" 
                           class="max-h-48 w-full object-contain rounded cursor-pointer hover:opacity-80"
                           onerror="this.style.display='none'">
                    </a>
                  ` : ''}
                  <div class="flex items-center justify-between">
                    <span class="text-xs text-gray-600 truncate">${f.file_name}</span>
                    <a href="${fileUrl}" target="_blank" 
                       class="text-xs text-indigo-600 hover:underline ml-2 whitespace-nowrap">
                      <i class="fas fa-download mr-1"></i>View
                    </a>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}
      
      <div class="flex gap-2 mt-3">
        ${assignment.ai_grading_enabled ? `
          <button onclick="runAIGrade(${sub.id})" 
                  class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors submission-ai-grade-btn">
            <i class="fas fa-robot mr-2"></i><span class="submission-ai-grade-label">${aiResults ? 'Re-run AI Grading' : 'Run AI Grading'}</span>
          </button>
        ` : ''}
        <button onclick="openGradeModalForSub(${sub.id})" 
                class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors submission-finalize-btn">
          <i class="fas fa-check-circle mr-2"></i><span class="submission-finalize-label">${sub.status === 'graded' ? 'Update Grade' : 'Finalize Grade'}</span>
        </button>
      </div>
    </div>
  `;
}

function scrollToNextUngraded(currentSubmissionId) {
  const scrollArea = document.getElementById('submissions-scroll-area');
  if (!scrollArea) return;
  
  const allCards = Array.from(scrollArea.querySelectorAll('[data-status]'));
  const currentIdx = allCards.findIndex(c => c.id === 'submission-' + currentSubmissionId);
  
  for (let i = currentIdx + 1; i < allCards.length; i++) {
    if (allCards[i].dataset.status !== 'graded') {
      allCards[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
      allCards[i].classList.add('ring-2', 'ring-indigo-400');
      setTimeout(() => allCards[i].classList.remove('ring-2', 'ring-indigo-400'), 2000);
      return;
    }
  }
  for (let i = 0; i < currentIdx; i++) {
    if (allCards[i].dataset.status !== 'graded') {
      allCards[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
      allCards[i].classList.add('ring-2', 'ring-indigo-400');
      setTimeout(() => allCards[i].classList.remove('ring-2', 'ring-indigo-400'), 2000);
      return;
    }
  }
}

function closeSubmissionsModal() {
  const modal = document.getElementById('submissions-modal');
  if (modal) modal.remove();
  _currentGradingAssignment = null;
  _singleSubmissionId = null;
}

async function regradeAll(assignmentId) {
  if (!confirm('This will recalculate grades for ALL submissions using the current question points and answer keys. Any manually adjusted grades will be overwritten.\n\nContinue?')) {
    return;
  }
  
  const token = localStorage.getItem('authToken');
  const btn = document.getElementById('regrade-all-btn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Starting...';
  }
  
  try {
    const response = await axios.post(`${API_BASE}/assignments/${assignmentId}/regrade-all`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.success) {
      const total = response.data.data.total;
      if (btn) btn.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i>0/${total} graded...`;
      pollRegradeProgress(assignmentId, total);
    }
  } catch (error) {
    console.error('Regrade all error:', error);
    alert('Failed to start recalculation: ' + (error.response?.data?.error || error.message));
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fas fa-sync-alt mr-2"></i>Recalculate All Grades';
    }
  }
}

async function pollRegradeProgress(assignmentId, total) {
  const token = localStorage.getItem('authToken');
  const btn = document.getElementById('regrade-all-btn');
  
  const poll = async () => {
    try {
      const response = await axios.get(`${API_BASE}/assignments/${assignmentId}/regrade-progress`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success && response.data.data.active) {
        const d = response.data.data;
        if (btn) btn.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i>${d.graded}/${d.total} graded...`;
        
        if (d.done) {
          const savedState = _captureSubmissionsModalState();
          alert(`Recalculation complete!\n\n${d.graded} graded successfully${d.failed > 0 ? '\n' + d.failed + ' failed' : ''}\nTotal: ${d.total} submissions`);
          if (_currentGradingAssignment) {
            await viewSubmissions(_currentGradingAssignment, savedState);
          }
          return;
        }
      } else {
        const savedState = _captureSubmissionsModalState();
        if (_currentGradingAssignment) {
          await viewSubmissions(_currentGradingAssignment, savedState);
        }
        return;
      }
    } catch (e) {
      console.error('Poll error:', e);
    }
    setTimeout(poll, 2000);
  };
  
  setTimeout(poll, 2000);
}

async function runAIGrade(submissionId) {
  const token = localStorage.getItem('authToken');
  const btn = event.target.closest('button');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Grading...';
  
  try {
    const response = await axios.post(`${API_BASE}/assignments/submissions/${submissionId}/ai-grade`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.success) {
      const d = response.data.data;
      if (_singleSubmissionId === submissionId && _currentGradingAssignment) {
        const aid = _currentGradingAssignment.id;
        const title = _currentGradingAssignment.title;
        const pts = _currentGradingAssignment.total_points;
        const modal = document.getElementById('submissions-modal');
        if (modal) modal.remove();
        await window.viewSingleSubmission(submissionId, aid, pts, title);
      } else if (_currentGradingAssignment) {
        if (_subGradeData[submissionId]) {
          _subGradeData[submissionId].suggestedScore = d.totalScore;
          _subGradeData[submissionId].aiResults = d;
        }
        const card = _updateSubmissionCardToGraded(submissionId, d.totalScore, d.maxScore);
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const banner = document.createElement('div');
          banner.className = 'mb-3 px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 flex items-center gap-2';
          banner.innerHTML = '<i class="fas fa-check-circle"></i><span>AI grading complete. Score: <strong>' + d.totalScore + '/' + d.maxScore + '</strong>. Review below and click <strong>Update Grade</strong> to confirm or adjust.</span>';
          card.insertBefore(banner, card.firstChild);
          setTimeout(() => banner.remove(), 8000);
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-robot mr-2"></i><span class="submission-ai-grade-label">Re-run AI Grading</span>';
          }
        } else if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i class="fas fa-robot mr-2"></i><span class="submission-ai-grade-label">Re-run AI Grading</span>';
        }
        _recountAndUpdateSubmissionUI();
      } else {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-robot mr-2"></i>Run AI Grading';
        alert(`AI Grading Complete! Score: ${d.totalScore}/${d.maxScore}`);
      }
    }
  } catch (error) {
    console.error('AI grading error:', error);
    alert('AI grading failed: ' + (error.response?.data?.error || error.message));
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-robot mr-2"></i>Run AI Grading';
  }
}

function openGradeModal(submissionId, maxPoints, suggestedScore, aiResults, questions, savedFeedback) {
  if (!questions) questions = [];
  if (!savedFeedback) savedFeedback = '';

  const hasAiResults = aiResults && aiResults.results && aiResults.results.length > 0;
  const hasPerQuestion = questions.length > 0;

  let questionRows = '';
  if (hasPerQuestion) {
    questionRows = questions.map((q, idx) => {
      const aiResult = hasAiResults ? aiResults.results.find(r => r.questionId === q.id) : null;
      const qMax = q.points || (aiResult ? aiResult.maxScore : 10);
      const qScore = aiResult ? Math.min(aiResult.score, qMax) : '';
      return `
        <div class="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-700 whitespace-pre-wrap break-words">Q${idx + 1}: ${escapeHtml(q.text || '')}</p>
            ${aiResult && aiResult.feedback ? `<p class="text-xs text-purple-600 mt-1 whitespace-pre-wrap break-words"><i class="fas fa-robot mr-1"></i>${escapeHtml(aiResult.feedback)}</p>` : ''}
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <input type="number" min="0" max="${qMax}" value="${qScore}" 
                   class="w-16 px-2 py-1 border rounded text-center text-sm font-semibold focus:ring-2 focus:ring-indigo-500 question-score-input"
                   data-question-id="${q.id}" data-max="${qMax}"
                   onchange="updateGradeTotal()" oninput="updateGradeTotal()">
            <span class="text-sm text-gray-500">/ ${qMax}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  const modal = document.createElement('div');
  modal.id = 'grade-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-xl shadow-2xl w-full ${hasPerQuestion ? 'max-w-lg' : 'max-w-md'} p-6 max-h-[90vh] overflow-y-auto">
      <h3 class="text-xl font-bold text-gray-800 mb-4">${hasPerQuestion ? 'Adjust Scores' : 'Finalize Grade'}</h3>
      
      ${hasPerQuestion ? `
        <div class="space-y-2 mb-4">
          ${questionRows}
        </div>
        <div class="bg-indigo-50 border border-indigo-200 rounded-lg p-3 mb-4 flex justify-between items-center" id="grade-total-row">
          <span class="font-semibold text-indigo-800">Total Score</span>
          <span class="text-lg font-bold text-indigo-600" id="grade-total-display"></span>
          <input type="hidden" id="final-score" value="0">
        </div>
      ` : `
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-2">Score (out of ${maxPoints})</label>
          <input type="number" id="final-score" min="0" max="${maxPoints}" 
                 value="${suggestedScore !== null ? suggestedScore : ''}"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                 placeholder="Enter score...">
        </div>
      `}
      
      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-2">Overall Feedback</label>
        <textarea id="final-feedback" rows="3" 
                  class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Add feedback for the student...">${escapeHtml(savedFeedback || aiResults?.overallFeedback || '')}</textarea>
      </div>
      
      <div class="flex gap-3">
        <button onclick="finalizeGrade(${submissionId})" 
                class="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors">
          <i class="fas fa-check mr-2"></i>Save Grade
        </button>
        <button onclick="document.getElementById('grade-modal').remove()" 
                class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">
          Cancel
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  if (hasPerQuestion) updateGradeTotal();
}

function updateGradeTotal() {
  const inputs = document.querySelectorAll('.question-score-input');
  let total = 0;
  inputs.forEach(inp => {
    const val = parseFloat(inp.value) || 0;
    const max = parseFloat(inp.dataset.max) || 0;
    total += Math.min(Math.max(val, 0), max);
  });
  const display = document.getElementById('grade-total-display');
  const hidden = document.getElementById('final-score');
  if (display) {
    const maxPoints = Array.from(inputs).reduce((s, inp) => s + (parseFloat(inp.dataset.max) || 0), 0);
    display.textContent = `${total}/${maxPoints}`;
  }
  if (hidden) hidden.value = total;
}

async function finalizeGrade(submissionId) {
  const token = localStorage.getItem('authToken');
  const score = document.getElementById('final-score').value;
  const feedback = document.getElementById('final-feedback').value;
  
  if (score === '') {
    alert('Please enter a score');
    return;
  }
  
  try {
    const response = await axios.post(`${API_BASE}/assignments/submissions/${submissionId}/finalize-grade`, {
      score: parseInt(score),
      feedback: feedback
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.success) {
      document.getElementById('grade-modal').remove();
      const numericScore = parseInt(score);
      const maxPts = _subGradeData[submissionId]?.maxPoints || '';
      const card = _updateSubmissionCardToGraded(submissionId, numericScore, maxPts);
      if (card) {
        if (_subGradeData[submissionId]) {
          _subGradeData[submissionId].suggestedScore = numericScore;
          _subGradeData[submissionId].savedFeedback = feedback || '';
        }
        _recountAndUpdateSubmissionUI();
      } else if (_currentGradingAssignment) {
        const state = _captureSubmissionsModalState();
        await viewSubmissions(_currentGradingAssignment, state);
      } else {
        closeSubmissionsModal();
        alert('Grade saved successfully!');
      }
    }
  } catch (error) {
    console.error('Finalize grade error:', error);
    alert('Failed to save grade: ' + (error.response?.data?.error || error.message));
  }
}

function getAnnouncementHtml() {
  const editor = document.getElementById('announcement-editor');
  const source = document.getElementById('announcement-source');
  if (source && !source.classList.contains('hidden')) {
    return source.value.trim();
  }
  return editor ? editor.innerHTML.trim() : '';
}

function annCmd(command, value) {
  const editor = document.getElementById('announcement-editor');
  if (!editor) return;
  editor.focus();
  document.execCommand(command, false, value || null);
}

function annInsertLink() {
  const editor = document.getElementById('announcement-editor');
  if (!editor) return;

  const selection = window.getSelection();
  const hasSelection = selection && selection.rangeCount > 0 && !selection.isCollapsed && editor.contains(selection.anchorNode);
  const selectedText = hasSelection ? selection.toString().trim() : '';
  const savedRange = (selection && selection.rangeCount > 0) ? selection.getRangeAt(0).cloneRange() : null;

  let existing = document.getElementById('ann-link-dialog');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'ann-link-dialog';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:9999';
  overlay.innerHTML = `
    <div style="background:#fff;border-radius:12px;padding:24px;width:400px;max-width:90vw;box-shadow:0 20px 60px rgba(0,0,0,0.3)">
      <h3 style="margin:0 0 16px;font-size:16px;font-weight:600;color:#1f2937">Insert Link</h3>
      <label style="display:block;font-size:13px;font-weight:500;color:#374151;margin-bottom:4px">URL</label>
      <input id="ann-link-url" type="url" value="https://" style="width:100%;padding:8px 12px;border:1px solid #d1d5db;border-radius:8px;font-size:14px;margin-bottom:12px;box-sizing:border-box;outline:none" />
      <label style="display:block;font-size:13px;font-weight:500;color:#374151;margin-bottom:4px">Display Text</label>
      <input id="ann-link-text" type="text" value="${selectedText.replace(/"/g, '&quot;')}" placeholder="Leave blank to use URL" style="width:100%;padding:8px 12px;border:1px solid #d1d5db;border-radius:8px;font-size:14px;margin-bottom:16px;box-sizing:border-box;outline:none" />
      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button id="ann-link-cancel" style="padding:8px 16px;border:1px solid #d1d5db;border-radius:8px;background:#fff;cursor:pointer;font-size:14px;color:#374151">Cancel</button>
        <button id="ann-link-insert" style="padding:8px 16px;border:none;border-radius:8px;background:#4f46e5;color:#fff;cursor:pointer;font-size:14px;font-weight:500">Insert</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  overlay.querySelector('#ann-link-cancel').onclick = () => overlay.remove();
  overlay.querySelector('#ann-link-insert').onclick = () => {
    const url = document.getElementById('ann-link-url').value.trim();
    const text = document.getElementById('ann-link-text').value.trim() || url;
    overlay.remove();
    if (!url) return;
    editor.focus();
    if (savedRange) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedRange);
    }
    if (hasSelection) {
      document.execCommand('createLink', false, url);
    } else {
      const linkHtml = `<a href="${url}" target="_blank">${text}</a>`;
      document.execCommand('insertHTML', false, linkHtml);
    }
  };
  document.getElementById('ann-link-url').focus();
}

function toggleAnnouncementSource() {
  const editor = document.getElementById('announcement-editor');
  const source = document.getElementById('announcement-source');
  const toggle = document.getElementById('ann-source-toggle');
  if (!editor || !source) return;

  const isSourceVisible = !source.classList.contains('hidden');
  if (isSourceVisible) {
    editor.innerHTML = source.value;
    source.classList.add('hidden');
    editor.classList.remove('hidden');
    toggle.classList.remove('bg-gray-200', 'text-gray-800');
    toggle.classList.add('text-gray-500');
  } else {
    source.value = editor.innerHTML;
    editor.classList.add('hidden');
    source.classList.remove('hidden');
    toggle.classList.add('bg-gray-200', 'text-gray-800');
    toggle.classList.remove('text-gray-500');
  }
}

function previewAnnouncement() {
  const content = getAnnouncementHtml();
  if (!content) {
    alert('Nothing to preview. Write some content first.');
    return;
  }

  let existing = document.getElementById('ann-preview-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'ann-preview-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col">
      <div class="flex justify-between items-center p-4 border-b">
        <h3 class="text-lg font-bold text-gray-800"><i class="fas fa-eye mr-2"></i>Student View Preview</h3>
        <button onclick="document.getElementById('ann-preview-modal').remove()" class="text-gray-400 hover:text-gray-600 text-xl"><i class="fas fa-times"></i></button>
      </div>
      <div class="flex-1 min-h-0 overflow-y-auto p-6">
        <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
          <div style="display: flex; align-items: flex-start; gap: 12px;">
            <i class="fas fa-bullhorn" style="color: #4f46e5; font-size: 1.25rem; margin-top: 2px; flex-shrink: 0;"></i>
            <div>
              <h4 style="margin: 0 0 8px 0; font-weight: 700; color: #1f2937; font-size: 1rem;">Announcement / Discussion Points</h4>
              <div style="color: #111827; line-height: 1.6; font-size: 0.95rem;">${content}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="p-4 border-t flex justify-end">
        <button onclick="document.getElementById('ann-preview-modal').remove()" class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function formatDateTimeLocal(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toISOString().slice(0, 16);
}

function formatDate(dateString) {
  if (!dateString) return 'No due date';
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Update switchTab to include assignments
const originalSwitchTab = window.switchTab;
window.switchTab = function(tab) {
  if (tab === 'assignments') {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('tab-active');
      if (btn.dataset.tab === tab) btn.classList.add('tab-active');
    });
    
    document.querySelectorAll('.tab-content').forEach(panel => {
      panel.classList.add('hidden');
    });
    document.getElementById('assignments-panel').classList.remove('hidden');
    
    loadAssignments();
  } else {
    originalSwitchTab(tab);
  }
};

// Rubric Templates Management
let rubricTemplates = [];

async function loadRubricTemplates() {
  try {
    const response = await axios.get(`${API_BASE}/assignments/rubric-templates`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    rubricTemplates = response.data.data || [];
    
    const select = document.getElementById('rubric-template-select');
    if (select) {
      select.innerHTML = '<option value="">-- Select a template --</option>';
      rubricTemplates.forEach(t => {
        const defaultBadge = t.is_default ? ' (Default)' : '';
        select.innerHTML += `<option value="${t.id}">${t.name}${defaultBadge}</option>`;
      });
      
      // Auto-load default template if rubric is empty
      const rubricField = document.getElementById('ai-rubric');
      if (rubricField && !rubricField.value) {
        const defaultTemplate = rubricTemplates.find(t => t.is_default);
        if (defaultTemplate) {
          rubricField.value = defaultTemplate.prompt_text;
          select.value = defaultTemplate.id;
        }
      }
    }
  } catch (error) {
    console.error('Load templates error:', error);
  }
}

function loadRubricTemplate() {
  const select = document.getElementById('rubric-template-select');
  const templateId = select.value;
  if (!templateId) {
    alert('Please select a template first');
    return;
  }
  
  const template = rubricTemplates.find(t => t.id == templateId);
  if (template) {
    document.getElementById('ai-rubric').value = template.prompt_text;
  }
}

async function saveAsTemplate() {
  const rubricText = document.getElementById('ai-rubric').value;
  if (!rubricText.trim()) {
    alert('Please enter a rubric first');
    return;
  }
  
  const name = prompt('Enter a name for this template:');
  if (!name) return;
  
  const isDefault = confirm('Set this as the default template for new assignments?');
  
  try {
    await axios.post(`${API_BASE}/assignments/rubric-templates`, {
      name: name,
      prompt_text: rubricText,
      is_default: isDefault
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    alert('Template saved successfully!');
    loadRubricTemplates();
  } catch (error) {
    console.error('Save template error:', error);
    alert('Failed to save template: ' + (error.response?.data?.error || error.message));
  }
}

function openTemplateManager() {
  const modal = document.createElement('div');
  modal.id = 'template-manager-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  modal.innerHTML = `
    <div class="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden">
      <div class="p-6 border-b bg-gray-50 flex justify-between items-center">
        <h3 class="text-xl font-bold text-gray-800"><i class="fas fa-file-alt mr-2"></i>Manage Rubric Templates</h3>
        <button onclick="closeTemplateManager()" class="text-gray-500 hover:text-gray-700">
          <i class="fas fa-times text-xl"></i>
        </button>
      </div>
      <div class="p-6 overflow-y-auto max-h-[60vh]" id="templates-list">
        <p class="text-gray-500">Loading templates...</p>
      </div>
      <div class="p-4 border-t bg-gray-50">
        <button onclick="closeTemplateManager()" class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">
          Close
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  renderTemplatesList();
}

function closeTemplateManager() {
  const modal = document.getElementById('template-manager-modal');
  if (modal) modal.remove();
}

function renderTemplatesList() {
  const container = document.getElementById('templates-list');
  if (!container) return;
  
  if (rubricTemplates.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8 text-gray-500">
        <i class="fas fa-file-alt text-4xl mb-3"></i>
        <p>No templates saved yet.</p>
        <p class="text-sm mt-2">Create a template by writing a rubric and clicking "Save as Template".</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = rubricTemplates.map(t => `
    <div class="border rounded-lg p-4 mb-3 ${t.is_default ? 'border-purple-300 bg-purple-50' : 'border-gray-200'}">
      <div class="flex justify-between items-start mb-2">
        <div>
          <h4 class="font-semibold text-gray-800">${t.name}</h4>
          ${t.is_default ? '<span class="text-xs bg-purple-200 text-purple-800 px-2 py-0.5 rounded">Default</span>' : ''}
        </div>
        <div class="flex gap-2">
          ${!t.is_default ? `<button onclick="setDefaultTemplate(${t.id})" class="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded hover:bg-purple-200">Set Default</button>` : ''}
          <button onclick="deleteTemplate(${t.id})" class="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
      <pre class="text-sm text-gray-600 bg-gray-100 p-2 rounded overflow-x-auto whitespace-pre-wrap">${t.prompt_text.substring(0, 200)}${t.prompt_text.length > 200 ? '...' : ''}</pre>
    </div>
  `).join('');
}

async function setDefaultTemplate(id) {
  try {
    const template = rubricTemplates.find(t => t.id == id);
    if (!template) return;
    
    await axios.put(`${API_BASE}/assignments/rubric-templates/${id}`, {
      name: template.name,
      prompt_text: template.prompt_text,
      is_default: true
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    await loadRubricTemplates();
    renderTemplatesList();
  } catch (error) {
    console.error('Set default error:', error);
    alert('Failed to set default template');
  }
}

async function deleteTemplate(id) {
  if (!confirm('Are you sure you want to delete this template?')) return;
  
  try {
    await axios.delete(`${API_BASE}/assignments/rubric-templates/${id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    await loadRubricTemplates();
    renderTemplatesList();
  } catch (error) {
    console.error('Delete template error:', error);
    alert('Failed to delete template');
  }
}

// ==================== Q&A ====================

let qaQuestions = [];
let qaFilters = { cohort_id: '', status: '', visibility: '' };

async function loadQA() {
  try {
    let url = `${API_BASE}/qa/admin/questions`;
    const params = new URLSearchParams();
    if (qaFilters.cohort_id) params.append('cohort_id', qaFilters.cohort_id);
    if (qaFilters.status) params.append('status', qaFilters.status);
    if (qaFilters.visibility) params.append('visibility', qaFilters.visibility);
    if (params.toString()) url += `?${params.toString()}`;
    
    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      qaQuestions = response.data.data.questions;
      renderQA(qaQuestions);
    }
  } catch (error) {
    console.error('Load Q&A error:', error);
    alert('Failed to load questions');
  }
}

async function renderQA(questions) {
  const cohortsResponse = await axios.get(`${API_BASE}/admin/cohorts`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  const cohorts = cohortsResponse.data.data.cohorts || [];
  
  let html = `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Student Questions</h2>
        <div class="flex gap-3">
          <select id="qa-cohort-filter" onchange="filterQA()" class="px-3 py-2 border rounded-lg">
            <option value="">All Cohorts</option>
            ${cohorts.map(c => `<option value="${c.id}" ${qaFilters.cohort_id == c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
          <select id="qa-status-filter" onchange="filterQA()" class="px-3 py-2 border rounded-lg">
            <option value="">All Status</option>
            <option value="open" ${qaFilters.status === 'open' ? 'selected' : ''}>Open</option>
            <option value="resolved" ${qaFilters.status === 'resolved' ? 'selected' : ''}>Resolved</option>
          </select>
          <select id="qa-visibility-filter" onchange="filterQA()" class="px-3 py-2 border rounded-lg">
            <option value="">All Visibility</option>
            <option value="public" ${qaFilters.visibility === 'public' ? 'selected' : ''}>Public</option>
            <option value="private" ${qaFilters.visibility === 'private' ? 'selected' : ''}>Private</option>
          </select>
        </div>
      </div>
      
      ${questions.length === 0 ? `
        <div class="text-center py-8 text-gray-500">
          <i class="fas fa-inbox text-4xl mb-3"></i>
          <p>No questions found</p>
        </div>
      ` : `
        <div class="space-y-3">
          ${questions.map(q => `
            <div class="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer" onclick="showQuestionDetails(${q.id})">
              <div class="flex justify-between items-start">
                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="font-semibold text-gray-800">${escapeHtml(q.title)}</span>
                    <span class="text-xs px-2 py-1 rounded ${q.status === 'open' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}">
                      ${q.status.toUpperCase()}
                    </span>
                    ${q.is_public
                      ? '<span class="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700"><i class="fas fa-globe mr-1"></i>Public</span>'
                      : '<span class="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600"><i class="fas fa-lock mr-1"></i>Private</span>'}
                    ${q.reply_count > 0 ? `<span class="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">${q.reply_count} replies</span>` : ''}
                  </div>
                  <p class="text-sm text-gray-600">${escapeHtml(q.content.substring(0, 150))}${q.content.length > 150 ? '...' : ''}</p>
                  <div class="mt-2 text-xs text-gray-500">
                    <span><i class="fas fa-user mr-1"></i>${escapeHtml(q.student_name || 'Unknown')}</span>
                    ${q.cohort_name ? `<span class="ml-3"><i class="fas fa-users mr-1"></i>${escapeHtml(q.cohort_name)}</span>` : ''}
                    ${q.lesson_title ? `<span class="ml-3"><i class="fas fa-book mr-1"></i>${escapeHtml(q.lesson_title)}</span>` : ''}
                    <span class="ml-3"><i class="fas fa-clock mr-1"></i>${new Date(q.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div class="ml-4">
                  <i class="fas fa-chevron-right text-gray-400"></i>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
  
  document.getElementById('qa-panel').innerHTML = html;
}

function filterQA() {
  qaFilters.cohort_id = document.getElementById('qa-cohort-filter').value;
  qaFilters.status = document.getElementById('qa-status-filter').value;
  qaFilters.visibility = document.getElementById('qa-visibility-filter').value;
  loadQA();
}

async function showQuestionDetails(id) {
  const question = qaQuestions.find(q => q.id === id);
  if (!question) return;
  
  const modal = document.getElementById('question-modal');
  const title = document.getElementById('question-modal-title');
  const details = document.getElementById('question-details');
  
  title.textContent = question.title;
  
  details.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center gap-2 mb-4">
        <span class="text-xs px-2 py-1 rounded ${question.status === 'open' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}">
          ${question.status.toUpperCase()}
        </span>
        ${question.is_public
          ? '<span class="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700"><i class="fas fa-globe mr-1"></i>Public</span>'
          : '<span class="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600"><i class="fas fa-lock mr-1"></i>Private</span>'}
        <span class="text-sm text-gray-500">
          Posted by ${escapeHtml(question.student_name || 'Unknown')} on ${new Date(question.created_at).toLocaleString()}
        </span>
      </div>
      
      <div class="bg-gray-50 rounded-lg p-4">
        <p class="text-gray-800 whitespace-pre-wrap">${escapeHtml(question.content)}</p>
      </div>
      
      ${question.lesson_title ? `<p class="text-sm text-gray-500"><i class="fas fa-book mr-1"></i>Related to: ${escapeHtml(question.lesson_title)}</p>` : ''}
      
      <div class="border-t pt-4">
        <h3 class="font-semibold mb-3">Replies (${question.replies?.length || 0})</h3>
        <div class="space-y-3" id="question-replies">
          ${(question.replies || []).map(r => `
            <div class="bg-${r.author_role === 'professor' ? 'indigo' : 'gray'}-50 rounded-lg p-3">
              <div class="flex justify-between items-start mb-2">
                <span class="font-medium text-sm ${r.author_role === 'professor' ? 'text-indigo-700' : 'text-gray-700'}">
                  ${escapeHtml(r.author_name)}
                  ${r.author_role === 'professor' ? '<i class="fas fa-chalkboard-teacher ml-1"></i>' : ''}
                </span>
                <span class="text-xs text-gray-500">${new Date(r.created_at).toLocaleString()}</span>
              </div>
              <p class="text-sm text-gray-800 whitespace-pre-wrap">${escapeHtml(r.content)}</p>
            </div>
          `).join('')}
        </div>
      </div>
      
      <div class="border-t pt-4">
        <h3 class="font-semibold mb-3">Add Reply</h3>
        <textarea id="reply-content" rows="3" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="Type your reply..."></textarea>
        <div class="flex gap-3 mt-3">
          <button onclick="replyToQuestion(${id})" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
            <i class="fas fa-reply mr-2"></i>Send Reply
          </button>
          ${question.status === 'open' ? `
            <button onclick="resolveQuestion(${id})" class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
              <i class="fas fa-check mr-2"></i>Mark as Resolved
            </button>
          ` : ''}
          <button onclick="closeModal('question-modal')" class="px-4 py-2 border rounded-lg hover:bg-gray-50">
            Close
          </button>
        </div>
      </div>
    </div>
  `;
  
  modal.classList.add('active');
}

async function replyToQuestion(id) {
  const content = document.getElementById('reply-content').value.trim();
  if (!content) {
    alert('Please enter a reply');
    return;
  }
  
  try {
    const response = await axios.post(`${API_BASE}/qa/admin/questions/${id}/replies`, 
      { content },
      { headers: { Authorization: `Bearer ${authToken}` }}
    );
    
    if (response.data.success) {
      closeModal('question-modal');
      loadQA();
      alert('Reply sent successfully!');
    }
  } catch (error) {
    console.error('Reply error:', error);
    alert('Failed to send reply');
  }
}

async function resolveQuestion(id) {
  if (!confirm('Mark this question as resolved?')) return;
  
  try {
    const response = await axios.put(`${API_BASE}/qa/admin/questions/${id}/resolve`, {}, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      closeModal('question-modal');
      loadQA();
      alert('Question marked as resolved!');
    }
  } catch (error) {
    console.error('Resolve error:', error);
    alert('Failed to resolve question');
  }
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ==================== ANNOUNCEMENTS ====================

let announcementsList = [];

async function loadAnnouncements() {
  try {
    const response = await axios.get(`${API_BASE}/qa/admin/announcements`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      announcementsList = response.data.data.announcements;
      renderAnnouncements(announcementsList);
    }
  } catch (error) {
    console.error('Load announcements error:', error);
    alert('Failed to load announcements');
  }
}

function renderAnnouncements(announcements) {
  let html = `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Announcements</h2>
        <button onclick="openAnnouncementModal()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-plus mr-2"></i>New Announcement
        </button>
      </div>
      
      ${announcements.length === 0 ? `
        <div class="text-center py-8 text-gray-500">
          <i class="fas fa-bullhorn text-4xl mb-3"></i>
          <p>No announcements yet</p>
        </div>
      ` : `
        <div class="space-y-3">
          ${announcements.map(a => `
            <div class="border rounded-lg p-4 hover:bg-gray-50">
              <div class="flex justify-between items-start">
                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="font-semibold text-gray-800">${escapeHtml(a.title)}</span>
                    ${a.is_global ? '<span class="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">Global</span>' : ''}
                    ${a.cohort_name ? `<span class="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">${escapeHtml(a.cohort_name)}</span>` : ''}
                  </div>
                  <p class="text-sm text-gray-600">${escapeHtml(a.content.substring(0, 200))}${a.content.length > 200 ? '...' : ''}</p>
                  <div class="mt-2 text-xs text-gray-500">
                    <span><i class="fas fa-user mr-1"></i>${escapeHtml(a.author_name || 'Unknown')}</span>
                    <span class="ml-3"><i class="fas fa-clock mr-1"></i>${new Date(a.created_at).toLocaleDateString()}</span>
                    <span class="ml-3"><i class="fas fa-eye mr-1"></i>${a.read_count || 0} reads</span>
                  </div>
                </div>
                <div class="flex gap-2 ml-4">
                  <button onclick='openAnnouncementModal(${JSON.stringify(a).replace(/'/g, "&#39;")})' class="text-blue-600 hover:text-blue-800" title="Edit">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button onclick="deleteAnnouncement(${a.id})" class="text-red-600 hover:text-red-800" title="Delete">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
  
  document.getElementById('announcements-panel').innerHTML = html;
}

async function openAnnouncementModal(announcement = null) {
  const cohortsResponse = await axios.get(`${API_BASE}/admin/cohorts`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  const cohorts = cohortsResponse.data.data.cohorts || [];
  
  const modal = document.getElementById('announcement-modal');
  const title = document.getElementById('announcement-modal-title');
  const form = document.getElementById('announcement-form');
  
  title.textContent = announcement ? 'Edit Announcement' : 'New Announcement';
  
  form.innerHTML = `
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium mb-1">Title *</label>
        <input type="text" id="announcement-title" value="${announcement?.title || ''}" required
               class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Content *</label>
        <textarea id="announcement-content" rows="5" required class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">${announcement?.content || ''}</textarea>
      </div>
      
      <div class="flex items-center mb-4">
        <input type="checkbox" id="announcement-global" ${announcement?.is_global ? 'checked' : ''} 
               onchange="toggleCohortSelect()" class="mr-2">
        <label for="announcement-global" class="text-sm font-medium">Global Announcement (visible to all students)</label>
      </div>
      
      <div id="cohort-select-container" class="${announcement?.is_global ? 'hidden' : ''}">
        <label class="block text-sm font-medium mb-1">Target Cohort</label>
        <select id="announcement-cohort" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
          <option value="">Select Cohort</option>
          ${cohorts.map(c => `<option value="${c.id}" ${announcement?.cohort_id === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
        </select>
      </div>
      
      <div class="flex gap-3 pt-4">
        <button type="submit" class="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-save mr-2"></i>Save Announcement
        </button>
        <button type="button" onclick="closeModal('announcement-modal')" class="px-4 py-2 border rounded-lg hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </div>
  `;
  
  form.onsubmit = (e) => {
    e.preventDefault();
    saveAnnouncement(announcement?.id);
  };
  
  modal.classList.add('active');
}

function toggleCohortSelect() {
  const isGlobal = document.getElementById('announcement-global').checked;
  const container = document.getElementById('cohort-select-container');
  if (isGlobal) {
    container.classList.add('hidden');
  } else {
    container.classList.remove('hidden');
  }
}

async function saveAnnouncement(id = null) {
  const title = document.getElementById('announcement-title').value.trim();
  const content = document.getElementById('announcement-content').value.trim();
  const isGlobal = document.getElementById('announcement-global').checked;
  const cohortId = document.getElementById('announcement-cohort').value;
  
  if (!title || !content) {
    alert('Title and content are required');
    return;
  }
  
  if (!isGlobal && !cohortId) {
    alert('Please select a cohort or make the announcement global');
    return;
  }
  
  const data = {
    title,
    content,
    is_global: isGlobal,
    cohort_id: isGlobal ? null : parseInt(cohortId)
  };
  
  try {
    const method = id ? 'put' : 'post';
    const url = id ? `${API_BASE}/qa/admin/announcements/${id}` : `${API_BASE}/qa/admin/announcements`;
    
    const response = await axios[method](url, data, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      closeModal('announcement-modal');
      loadAnnouncements();
      alert('Announcement saved successfully!');
    }
  } catch (error) {
    console.error('Save announcement error:', error);
    alert('Failed to save announcement');
  }
}

async function deleteAnnouncement(id) {
  if (!confirm('Are you sure you want to delete this announcement?')) return;
  
  try {
    const response = await axios.delete(`${API_BASE}/qa/admin/announcements/${id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      loadAnnouncements();
      alert('Announcement deleted successfully!');
    }
  } catch (error) {
    console.error('Delete announcement error:', error);
    alert('Failed to delete announcement');
  }
}

// ==================== MATERIALS ====================

async function loadMaterials() {
  try {
    const response = await axios.get(`${API_BASE}/admin/files/all`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      renderMaterials(response.data.data.files);
    }
  } catch (error) {
    console.error('Load materials error:', error);
    alert('Failed to load materials');
  }
}

function renderMaterials(materials) {
  const grouped = materials.reduce((acc, mat) => {
    const lessonKey = mat.lesson_title ? `Lesson ${mat.lesson_number}: ${mat.lesson_title}` : 'General Materials';
    if (!acc[lessonKey]) acc[lessonKey] = [];
    acc[lessonKey].push(mat);
    return acc;
  }, {});
  
  let html = `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Lesson Materials & Downloads</h2>
      </div>
      
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div class="flex items-start">
          <i class="fas fa-info-circle text-blue-500 mt-1 mr-3"></i>
          <div>
            <p class="text-blue-800 font-medium">Download Control</p>
            <p class="text-blue-700 text-sm">Toggle the "Enable Download" switch to control when students can access each file. 
            Use this to release sample answers after students have had enough time to work on exercises.</p>
          </div>
        </div>
      </div>
  `;
  
  if (Object.keys(grouped).length === 0) {
    html += `
      <div class="text-center py-8 text-gray-500">
        <i class="fas fa-folder-open text-4xl mb-4"></i>
        <p>No materials uploaded yet.</p>
      </div>
    `;
  } else {
    Object.keys(grouped).sort().forEach(lessonKey => {
      html += `
        <div class="mb-6">
          <h3 class="text-lg font-bold text-gray-700 mb-3 flex items-center">
            <i class="fas fa-book text-indigo-500 mr-2"></i>${lessonKey}
          </h3>
          <div class="space-y-3">
      `;
      
      grouped[lessonKey].forEach(mat => {
        const fileIcon = getFileIcon(mat.file_type);
        const fileSize = formatFileSize(mat.file_size);
        const uploadDate = new Date(mat.uploaded_at).toLocaleDateString();
        
        html += `
          <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
            <div class="flex items-center">
              <i class="${fileIcon} text-2xl text-gray-500 mr-4"></i>
              <div>
                <p class="font-medium text-gray-800">${mat.file_name}</p>
                <p class="text-sm text-gray-500">${fileSize} • Uploaded ${uploadDate}</p>
              </div>
            </div>
            <div class="flex items-center space-x-4">
              <label class="flex items-center cursor-pointer">
                <span class="mr-3 text-sm font-medium ${mat.is_downloadable ? 'text-green-600' : 'text-gray-500'}">
                  ${mat.is_downloadable ? 'Download Enabled' : 'Download Disabled'}
                </span>
                <div class="relative">
                  <input type="checkbox" class="sr-only" ${mat.is_downloadable ? 'checked' : ''} 
                         onchange="toggleMaterialDownload(${mat.id}, this.checked)">
                  <div class="w-11 h-6 bg-gray-200 rounded-full peer-focus:ring-4 peer-focus:ring-indigo-300 
                              ${mat.is_downloadable ? 'bg-green-500' : 'bg-gray-300'}"></div>
                  <div class="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition 
                              ${mat.is_downloadable ? 'translate-x-5' : ''}"></div>
                </div>
              </label>
              <button onclick="deleteMaterial(${mat.id})" class="text-red-500 hover:text-red-700 p-2" title="Delete">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        `;
      });
      
      html += `
          </div>
        </div>
      `;
    });
  }
  
  html += `</div>`;
  
  document.getElementById('materials-panel').innerHTML = html;
}

function getFileIcon(fileType) {
  if (!fileType) return 'fas fa-file';
  if (fileType.includes('spreadsheet') || fileType.includes('excel')) return 'fas fa-file-excel text-green-600';
  if (fileType.includes('pdf')) return 'fas fa-file-pdf text-red-500';
  if (fileType.includes('word') || fileType.includes('document')) return 'fas fa-file-word text-blue-600';
  if (fileType.includes('powerpoint') || fileType.includes('presentation')) return 'fas fa-file-powerpoint text-orange-500';
  if (fileType.includes('image')) return 'fas fa-file-image text-purple-500';
  return 'fas fa-file';
}

function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

async function toggleMaterialDownload(id, enabled) {
  try {
    const response = await axios.put(`${API_BASE}/admin/files/${id}`, {
      is_downloadable: enabled
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      loadMaterials();
    }
  } catch (error) {
    console.error('Toggle download error:', error);
    alert('Failed to update download status');
    loadMaterials();
  }
}

async function deleteMaterial(id) {
  if (!confirm('Are you sure you want to delete this material?')) return;
  
  try {
    const response = await axios.delete(`${API_BASE}/admin/files/${id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      loadMaterials();
      alert('Material deleted successfully!');
    }
  } catch (error) {
    console.error('Delete material error:', error);
    alert('Failed to delete material');
  }
}

// ==================== GRADES REPORT ====================

async function loadGradesReport() {
  const panel = document.getElementById('grades-panel');
  panel.innerHTML = '<div class="bg-white rounded-lg shadow p-6"><p class="text-gray-500"><i class="fas fa-spinner fa-spin mr-2"></i>Loading grades report...</p></div>';

  try {
    const cohortsRes = await axios.get(`${API_BASE}/admin/cohorts`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const cohorts = cohortsRes.data.data.cohorts || [];
    const activeCohort = cohorts.find(c => c.is_active) || cohorts[0];
    if (!activeCohort) {
      panel.innerHTML = '<div class="bg-white rounded-lg shadow p-6"><p class="text-gray-600">No cohorts found.</p></div>';
      return;
    }

    const cohortId = parseInt(document.getElementById('grades-cohort-select')?.value) || activeCohort.id;

    const res = await axios.get(`${API_BASE}/admin/grades/report/${cohortId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });

    if (!res.data.success) throw new Error('Failed to load');

    const { assignments, students, submissions } = res.data.data;

    const subMap = {};
    const subCountMap = {};
    submissions.forEach(s => {
      const key = `${s.student_id}_${s.assignment_id}`;
      subMap[key] = s;
      subCountMap[key] = (subCountMap[key] || 0) + 1;
    });

    const assignmentStats = assignments.map(a => {
      const subs = submissions.filter(s => s.assignment_id === a.id);
      const graded = subs.filter(s => s.final_grade !== null || s.grade !== null);
      const grades = graded.map(s => parseFloat(s.final_grade ?? s.grade) || 0);
      const avg = grades.length > 0 ? (grades.reduce((a, b) => a + b, 0) / grades.length) : null;
      return {
        ...a,
        submissionCount: subs.length,
        gradedCount: graded.length,
        avgGrade: avg,
        highGrade: grades.length > 0 ? Math.max(...grades) : null,
        lowGrade: grades.length > 0 ? Math.min(...grades) : null
      };
    });

    panel.innerHTML = `
      <div class="space-y-6">
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
            <div>
              <h2 class="text-xl font-bold flex items-center">
                <i class="fas fa-chart-line mr-2 text-indigo-600"></i>Grades Report
              </h2>
            </div>
            <div class="flex gap-2 items-center">
              <select id="grades-cohort-select" class="border rounded-lg px-3 py-2 text-sm" onchange="loadGradesReport()">
                ${cohorts.map(c => `<option value="${c.id}" ${c.id === cohortId ? 'selected' : ''}>${c.name} (${c.year})</option>`).join('')}
              </select>
              <button onclick="exportGradesCSV()" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm">
                <i class="fas fa-download mr-2"></i>Export CSV
              </button>
            </div>
          </div>

          ${assignments.length === 0 ? `
            <p class="text-gray-500">No assignments found for this cohort.</p>
          ` : `
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div class="bg-indigo-50 rounded-lg p-4 text-center">
                <div class="text-2xl font-bold text-indigo-600">${students.length}</div>
                <div class="text-sm text-gray-600">Students</div>
              </div>
              <div class="bg-blue-50 rounded-lg p-4 text-center">
                <div class="text-2xl font-bold text-blue-600">${assignments.length}</div>
                <div class="text-sm text-gray-600">Assignments</div>
              </div>
              <div class="bg-green-50 rounded-lg p-4 text-center">
                <div class="text-2xl font-bold text-green-600">${submissions.length}</div>
                <div class="text-sm text-gray-600">Submissions</div>
              </div>
              <div class="bg-purple-50 rounded-lg p-4 text-center">
                <div class="text-2xl font-bold text-purple-600">${submissions.filter(s => s.status === 'graded').length}</div>
                <div class="text-sm text-gray-600">Graded</div>
              </div>
            </div>

            <div class="mb-4">
              <div class="relative">
                <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                <input type="text" id="grades-search" placeholder="Search students..." 
                       class="pl-9 pr-3 py-2 border rounded-lg text-sm w-56 focus:ring-2 focus:ring-indigo-500"
                       oninput="filterGradesTable()">
              </div>
            </div>

            <div class="overflow-x-auto border rounded-lg">
              <table class="min-w-full text-sm" id="grades-table">
                <thead class="bg-gray-50 sticky top-0">
                  <tr>
                    <th class="px-2 py-2 text-center font-medium text-gray-600 whitespace-nowrap sticky left-0 bg-gray-50 z-10 w-[80px] min-w-[80px]">Photo</th>
                    <th class="px-2 py-2 text-left font-medium text-gray-600 whitespace-nowrap sticky left-[80px] bg-gray-50 z-10 min-w-[180px]">Student</th>
                    ${assignments.map((a, i) => `
                      <th class="px-1.5 py-2 text-center font-medium text-gray-600 align-bottom cursor-pointer hover:text-indigo-600 w-[90px] min-w-[90px] max-w-[90px]" 
                          data-aid="${a.id}" data-title="${(a.title || '').replace(/"/g, '&quot;')}" data-pts="${a.total_points}"
                          onclick="viewSubmissionsForAssignment(+this.dataset.aid, this.dataset.title, +this.dataset.pts)"
                          title="${(a.title || '').replace(/"/g, '&quot;')} (${a.total_points} pts)">
                        <div class="text-[10px] leading-tight font-semibold text-gray-500 mb-1">A${i + 1}</div>
                        <div class="text-[11px] leading-tight line-clamp-3 break-words">${a.title}</div>
                        <div class="text-[10px] text-gray-400 mt-1">${a.total_points} pts</div>
                      </th>
                    `).join('')}
                    <th class="px-2 py-2 text-center font-medium text-indigo-700 whitespace-nowrap bg-indigo-50 min-w-[70px] align-bottom">Average</th>
                    <th class="px-2 py-2 text-center font-medium text-purple-700 whitespace-nowrap bg-purple-50 min-w-[80px] align-bottom">Final Grade</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  ${students.map(student => {
                    const studentGrades = assignments.map(a => {
                      const sub = subMap[student.id + '_' + a.id];
                      return { assignment: a, submission: sub };
                    });
                    const gradedItems = studentGrades.filter(g => g.submission && (g.submission.final_grade !== null || g.submission.grade !== null));
                    const totalPossible = assignments.reduce((sum, a) => sum + (parseFloat(a.total_points) || 0), 0);
                    const totalEarned = studentGrades.reduce((sum, g) => {
                      if (!g.submission) return sum;
                      const grade = g.submission.final_grade ?? g.submission.grade;
                      return sum + (grade !== null ? (parseFloat(grade) || 0) : 0);
                    }, 0);
                    const avgPct = (gradedItems.length > 0 && totalPossible > 0)
                      ? (totalEarned / totalPossible * 100)
                      : null;
                    const avgColor = avgPct === null ? 'text-gray-400' : avgPct >= 80 ? 'text-green-600' : avgPct >= 60 ? 'text-yellow-600' : 'text-red-600';
                    const letterGrade = avgPct === null ? null : (
                      avgPct >= 97 ? 'A+' :
                      avgPct >= 93 ? 'A'  :
                      avgPct >= 90 ? 'A-' :
                      avgPct >= 87 ? 'B+' :
                      avgPct >= 83 ? 'B'  :
                      avgPct >= 80 ? 'B-' :
                      avgPct >= 77 ? 'C+' :
                      avgPct >= 73 ? 'C'  :
                      avgPct >= 70 ? 'C-' :
                      avgPct >= 67 ? 'D+' :
                      avgPct >= 63 ? 'D'  : 'D-'
                    );
                    const letterColor = letterGrade === null ? 'text-gray-300' :
                      letterGrade.startsWith('A') ? 'text-green-700 bg-green-100' :
                      letterGrade.startsWith('B') ? 'text-blue-700 bg-blue-100' :
                      letterGrade.startsWith('C') ? 'text-yellow-700 bg-yellow-100' :
                      'text-red-700 bg-red-100';

                    return `
                      <tr class="hover:bg-gray-50 grades-row" data-name="${(student.full_name || '').toLowerCase()}" data-sid="${(student.student_id || '').toLowerCase()}">
                        <td class="px-2 py-1.5 text-center sticky left-0 bg-white z-10">
                          <div class="w-16 h-16 rounded-full overflow-hidden bg-indigo-100 flex-shrink-0 flex items-center justify-center mx-auto">
                            <img src="/api/users/${student.id}/photo?token=${authToken}" alt="" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                            <span style="display:none" class="text-base font-bold text-indigo-600 w-full h-full flex items-center justify-center">${(student.full_name || '').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}</span>
                          </div>
                        </td>
                        <td class="px-2 py-1.5 whitespace-nowrap sticky left-[80px] bg-white z-10">
                          <div class="text-sm font-medium text-gray-900">${student.full_name}</div>
                          <div class="text-xs text-gray-400">${student.student_id || ''}</div>
                        </td>
                        ${studentGrades.map(g => {
                          const sub = g.submission;
                          if (!sub) {
                            return '<td class="px-3 py-2 text-center"><span class="text-gray-300">—</span></td>';
                          }
                          const grade = sub.final_grade ?? sub.grade;
                          const hasGrade = grade !== null;
                          const pct = hasGrade ? (parseFloat(grade) / g.assignment.total_points * 100) : 0;
                          let cellBg = '';
                          let cellText = '';
                          if (hasGrade) {
                            cellBg = pct >= 80 ? 'bg-green-50' : pct >= 60 ? 'bg-yellow-50' : 'bg-red-50';
                            cellText = '<span class="font-semibold ' + (pct >= 80 ? 'text-green-700' : pct >= 60 ? 'text-yellow-700' : 'text-red-700') + '">' + grade + '/' + g.assignment.total_points + '</span>';
                          } else {
                            cellBg = sub.status === 'submitted' ? 'bg-blue-50' : '';
                            cellText = '<span class="text-xs px-2 py-0.5 rounded-full ' + (sub.status === 'submitted' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600') + '">' + (sub.status || 'pending') + '</span>';
                          }
                          const count = subCountMap[student.id + '_' + g.assignment.id] || 1;
                          const countBadge = count >= 2
                            ? ' <span class="ml-1 inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-gray-200 text-gray-700 align-middle" title="' + count + ' submissions">×' + count + '</span>'
                            : '';
                          return '<td class="px-1.5 py-1.5 text-center cursor-pointer hover:ring-2 hover:ring-indigo-300 rounded text-xs ' + cellBg + '" data-sid="' + sub.id + '" data-aid="' + g.assignment.id + '" data-pts="' + g.assignment.total_points + '" data-title="' + (g.assignment.title || '').replace(/"/g, '&quot;') + '" onclick="viewSingleSubmission(+this.dataset.sid, +this.dataset.aid, +this.dataset.pts, this.dataset.title)" title="Click to view submission">' + cellText + countBadge + '</td>';
                        }).join('')}
                        <td class="px-3 py-2 text-center bg-indigo-50">
                          <div class="font-bold ${avgColor}">${avgPct !== null ? Math.round(avgPct) + '%' : '—'}</div>
                          ${avgPct !== null ? `<div class="text-[10px] text-gray-500 mt-0.5">${totalEarned.toFixed(0)}/${totalPossible}</div>` : ''}
                        </td>
                        <td class="px-2 py-2 text-center bg-purple-50">
                          ${(() => {
                            const override = student.final_grade_override;
                            const displayGrade = override || letterGrade;
                            const displayColor = displayGrade === null ? 'text-gray-300' :
                              displayGrade.startsWith('A') ? 'text-green-700 bg-green-100' :
                              displayGrade.startsWith('B') ? 'text-blue-700 bg-blue-100' :
                              displayGrade.startsWith('C') ? 'text-yellow-700 bg-yellow-100' :
                              displayGrade.startsWith('D') ? 'text-red-700 bg-red-100' :
                              'text-red-900 bg-red-200';
                            const pill = displayGrade !== null
                              ? `<span class="inline-block px-2.5 py-1 rounded-full text-sm font-bold ${displayColor}">${displayGrade}</span>`
                              : '<span class="text-gray-300">—</span>';
                            const overrideBadge = override
                              ? `<div class="text-[9px] text-purple-600 font-semibold mt-0.5" title="Auto-calculated: ${escapeHtml(letterGrade || '—')}">OVERRIDE</div>`
                              : '';
                            const editBtn = `<button onclick="editFinalGradeOverride(${student.id})" class="ml-1 text-gray-400 hover:text-purple-600" title="Override final grade"><i class="fas fa-pen text-[10px]"></i></button>`;
                            return `<div class="flex items-center justify-center">${pill}${editBtn}</div>${overrideBadge}`;
                          })()}
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
                <tfoot class="bg-gray-50 border-t-2">
                  <tr>
                    <td colspan="2" class="px-3 py-3 font-semibold text-gray-700 sticky left-0 bg-gray-50 z-10">Assignment Stats</td>
                    ${assignmentStats.map(a => `
                      <td class="px-3 py-3 text-center">
                        <div class="text-xs text-gray-500">${a.submissionCount}/${students.length} submitted</div>
                        ${a.avgGrade !== null ? `<div class="text-sm font-semibold text-indigo-600">Avg: ${a.avgGrade.toFixed(1)}/${a.total_points}</div>` : '<div class="text-xs text-gray-400">No grades</div>'}
                      </td>
                    `).join('')}
                    <td class="px-3 py-3 bg-indigo-50"></td>
                    <td class="px-3 py-3 bg-purple-50"></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div id="grades-filter-count" class="mt-2 text-xs text-gray-500"></div>
          `}
        </div>
      </div>
    `;

    window._gradesData = { assignments, students, submissions, subMap, subCountMap, cohortId };

  } catch (error) {
    console.error('Error loading grades report:', error);
    panel.innerHTML = `
      <div class="bg-red-50 border border-red-200 rounded-lg p-6">
        <p class="text-red-700 font-medium">Failed to load grades report</p>
        <p class="text-red-600 text-sm mt-1">${error.message || 'Unknown error'}</p>
        <button onclick="loadGradesReport()" class="mt-3 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm">Retry</button>
      </div>
    `;
  }
}

window.editFinalGradeOverride = async function(studentId) {
  const data = window._gradesData;
  if (!data) return;
  const student = data.students.find(s => s.id === studentId);
  if (!student) return;
  const studentName = student.full_name || '';
  const currentOverride = student.final_grade_override || null;

  const totalPossible = data.assignments.reduce((sum, a) => sum + (parseFloat(a.total_points) || 0), 0);
  let totalEarned = 0;
  let gradedCount = 0;
  data.assignments.forEach(a => {
    const sub = data.subMap[studentId + '_' + a.id];
    if (sub) {
      const g = sub.final_grade ?? sub.grade;
      if (g !== null && g !== undefined) {
        totalEarned += parseFloat(g) || 0;
        gradedCount += 1;
      }
    }
  });
  const avgPct = (gradedCount > 0 && totalPossible > 0) ? (totalEarned / totalPossible * 100) : null;
  const autoGrade = avgPct === null ? null : (
    avgPct >= 97 ? 'A+' : avgPct >= 93 ? 'A' : avgPct >= 90 ? 'A-' :
    avgPct >= 87 ? 'B+' : avgPct >= 83 ? 'B' : avgPct >= 80 ? 'B-' :
    avgPct >= 77 ? 'C+' : avgPct >= 73 ? 'C' : avgPct >= 70 ? 'C-' :
    avgPct >= 67 ? 'D+' : avgPct >= 63 ? 'D' : 'D-'
  );

  const grades = ['A+','A','A-','B+','B','B-','C+','C','C-','D+','D','D-','F'];
  const optionsHtml = grades.map(g => `
    <button type="button" data-grade="${g}" class="grade-pick px-3 py-2 rounded-lg border-2 ${currentOverride === g ? 'border-purple-500 bg-purple-100 text-purple-800' : 'border-gray-200 hover:border-purple-300'} font-bold text-sm">${g}</button>
  `).join('');

  const modalHtml = `
    <div id="override-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <h3 class="text-xl font-bold text-gray-800 mb-1">Override Final Grade</h3>
        <p class="text-sm text-gray-500 mb-4">${escapeHtml(studentName)}</p>
        <div class="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
          <div class="text-gray-600">Auto-calculated grade: <span class="font-bold text-gray-800">${autoGrade || 'N/A'}</span></div>
          ${currentOverride ? `<div class="text-purple-700 mt-1">Current override: <span class="font-bold">${escapeHtml(currentOverride)}</span></div>` : ''}
        </div>
        <label class="block text-sm font-semibold text-gray-700 mb-2">Select a letter grade:</label>
        <div class="grid grid-cols-5 gap-2 mb-4">${optionsHtml}</div>
        <div class="flex justify-between items-center gap-2 mt-6">
          <button type="button" onclick="clearFinalGradeOverride(${studentId})" class="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg ${currentOverride ? '' : 'invisible'}">
            <i class="fas fa-trash mr-1"></i>Clear Override
          </button>
          <div class="flex gap-2">
            <button type="button" onclick="document.getElementById('override-modal').remove()" class="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Cancel</button>
            <button type="button" id="save-override-btn" disabled class="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed">Save</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);

  let selectedGrade = currentOverride || null;
  const saveBtn = document.getElementById('save-override-btn');
  if (selectedGrade) saveBtn.disabled = false;

  document.querySelectorAll('.grade-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedGrade = btn.dataset.grade;
      document.querySelectorAll('.grade-pick').forEach(b => {
        b.classList.remove('border-purple-500', 'bg-purple-100', 'text-purple-800');
        b.classList.add('border-gray-200');
      });
      btn.classList.remove('border-gray-200');
      btn.classList.add('border-purple-500', 'bg-purple-100', 'text-purple-800');
      saveBtn.disabled = false;
    });
  });

  saveBtn.addEventListener('click', async () => {
    if (!selectedGrade) return;
    await saveFinalGradeOverride(studentId, selectedGrade);
  });
};

window.saveFinalGradeOverride = async function(studentId, grade) {
  try {
    const cohortId = window._gradesData?.cohortId;
    if (!cohortId) return;
    const res = await axios.put(`${API_BASE}/admin/grades/report/${cohortId}/override/${studentId}`,
      { final_grade_override: grade },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (res.data.success) {
      const student = window._gradesData.students.find(s => s.id === studentId);
      if (student) student.final_grade_override = grade;
      document.getElementById('override-modal')?.remove();
      loadGradesReport();
    } else {
      alert(res.data.error || 'Failed to save');
    }
  } catch (error) {
    alert(error.response?.data?.error || error.message || 'Failed to save override');
  }
};

window.clearFinalGradeOverride = async function(studentId) {
  if (!confirm('Clear the final grade override for this student? The auto-calculated grade will be used.')) return;
  try {
    const cohortId = window._gradesData?.cohortId;
    if (!cohortId) return;
    const res = await axios.put(`${API_BASE}/admin/grades/report/${cohortId}/override/${studentId}`,
      { final_grade_override: null },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (res.data.success) {
      const student = window._gradesData.students.find(s => s.id === studentId);
      if (student) student.final_grade_override = null;
      document.getElementById('override-modal')?.remove();
      loadGradesReport();
    } else {
      alert(res.data.error || 'Failed to clear');
    }
  } catch (error) {
    alert(error.response?.data?.error || error.message || 'Failed to clear override');
  }
};

window.filterGradesTable = function() {
  const search = (document.getElementById('grades-search')?.value || '').toLowerCase().trim();
  const rows = document.querySelectorAll('.grades-row');
  let shown = 0;
  rows.forEach(row => {
    const name = row.dataset.name || '';
    const sid = row.dataset.sid || '';
    const match = !search || name.includes(search) || sid.includes(search);
    row.style.display = match ? '' : 'none';
    if (match) shown++;
  });
  const countDiv = document.getElementById('grades-filter-count');
  if (countDiv) {
    countDiv.textContent = search ? `Showing ${shown} of ${rows.length} students` : '';
  }
};

window.viewSubmissionsForAssignment = async function(assignmentId, title, totalPoints) {
  const assignment = { id: assignmentId, title, total_points: totalPoints, questions_json: '[]' };
  try {
    const aRes = await axios.get(`${API_BASE}/assignments/${assignmentId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (aRes.data.success && aRes.data.data) {
      const payload = aRes.data.data.assignment || aRes.data.data;
      Object.assign(assignment, payload);
    }
  } catch (e) {}
  viewSubmissions(assignment);
};

window.viewSingleSubmission = async function(submissionId, assignmentId, totalPoints, title) {
  const token = localStorage.getItem('authToken');
  const assignment = { id: assignmentId, title, total_points: totalPoints, questions_json: '[]' };
  try {
    const aRes = await axios.get(`${API_BASE}/assignments/${assignmentId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (aRes.data.success && aRes.data.data) {
      const payload = aRes.data.data.assignment || aRes.data.data;
      Object.assign(assignment, payload);
    }
  } catch (e) {}
  _currentGradingAssignment = assignment;
  _singleSubmissionId = submissionId;

  let questions = [];
  try { questions = JSON.parse(assignment.questions_json || '[]'); } catch (e) {}

  try {
    const response = await axios.get(`${API_BASE}/assignments/${assignmentId}/submissions`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!response.data.success) { alert('Failed to load submission'); return; }
    const allSubs = response.data.data || [];
    const sub = allSubs.find(s => s.id === submissionId);
    if (!sub) { alert('Submission not found'); return; }

    let answers = [];
    try { answers = JSON.parse(sub.answers_json || '[]'); } catch (e) {}
    let aiResults = null;
    try { aiResults = sub.ai_feedback ? JSON.parse(sub.ai_feedback) : null; } catch (e) {}

    _subGradeData[sub.id] = {
      maxPoints: totalPoints,
      suggestedScore: sub.ai_grade || null,
      aiResults: aiResults,
      questions: questions,
      savedFeedback: sub.feedback || sub.professor_comments || ''
    };

    const modal = document.createElement('div');
    modal.id = 'submissions-modal';
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.onclick = function(e) { if (e.target === modal) closeSubmissionsModal(); };

    modal.innerHTML = `
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <div class="p-6 border-b flex justify-between items-start">
          <div>
            <h2 class="text-xl font-bold text-gray-800">${sub.student_name || 'Unknown Student'}</h2>
            <p class="text-sm text-gray-500">${assignment.title} &middot; ${totalPoints} pts</p>
            <p class="text-xs text-gray-400 mt-1">Submitted: ${new Date(sub.submitted_at).toLocaleString()}</p>
          </div>
          <div class="flex items-center gap-3">
            ${(sub.final_grade !== null || sub.grade !== null) ? `
              <span class="text-lg font-bold text-indigo-600">${sub.final_grade ?? sub.grade}/${totalPoints}</span>
            ` : `
              <span class="px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-800">${(sub.status || 'submitted').toUpperCase()}</span>
            `}
            <button onclick="closeSubmissionsModal()" class="text-gray-400 hover:text-gray-600 text-2xl ml-2">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>

        <div class="flex-1 min-h-0 overflow-auto p-6 space-y-4">
          ${answers.length > 0 ? answers.map((a, idx) => {
            const q = questions.find(qu => qu.id === a.questionId) || {};
            const aiResult = aiResults?.results?.find(r => r.questionId === a.questionId);
            return `
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="flex justify-between items-start">
                  <div class="flex-1 min-w-0">
                    <span class="text-sm font-semibold text-indigo-600">Q${idx + 1}: ${escapeHtml(q.text || '')}</span>
                    <p class="text-gray-800 mt-2 whitespace-pre-wrap break-words">${a.answer ? escapeHtml(a.answer) : '(No answer)'}</p>
                  </div>
                  ${aiResult ? `
                    <div class="ml-4 text-right flex-shrink-0">
                      <span class="text-sm font-bold ${aiResult.score === aiResult.maxScore ? 'text-green-600' : 'text-orange-600'}">
                        ${aiResult.score}/${aiResult.maxScore}
                      </span>
                    </div>
                  ` : ''}
                </div>
                ${aiResult?.feedback ? `
                  <p class="text-sm text-purple-700 mt-2 bg-purple-50 p-2 rounded whitespace-pre-wrap break-words">
                    <i class="fas fa-robot mr-1"></i>${escapeHtml(aiResult.feedback)}
                  </p>
                ` : ''}
              </div>
            `;
          }).join('') : '<p class="text-gray-500 text-center py-4">No structured answers</p>'}

          ${aiResults ? `
            <div class="bg-purple-50 border border-purple-200 rounded-lg p-3">
              <div class="flex items-center gap-2 text-purple-700 mb-2">
                <i class="fas fa-robot"></i>
                <span class="font-semibold">AI Score: ${aiResults.totalScore}/${aiResults.maxScore} (${aiResults.percentage}%)</span>
              </div>
              ${aiResults.overallFeedback ? `<p class="text-sm text-purple-600 whitespace-pre-wrap break-words">${escapeHtml(aiResults.overallFeedback)}</p>` : ''}
            </div>
          ` : ''}

          ${sub.files && sub.files.length > 0 ? `
            <div>
              <h5 class="text-sm font-semibold text-gray-600 mb-2"><i class="fas fa-paperclip mr-1"></i>Attached Files</h5>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${sub.files.map(f => {
                  const isImage = (f.file_type || '').startsWith('image/');
                  const fileUrl = API_BASE + '/assignments/submission-files/' + f.id + '/download?token=' + encodeURIComponent(token);
                  return `
                    <div class="border rounded-lg p-2 bg-gray-50">
                      ${isImage ? `
                        <a href="${fileUrl}" target="_blank" class="block mb-1">
                          <img src="${fileUrl}" alt="${f.file_name}" class="max-h-48 w-full object-contain rounded cursor-pointer hover:opacity-80" onerror="this.style.display='none'">
                        </a>
                      ` : ''}
                      <div class="flex items-center justify-between">
                        <span class="text-xs text-gray-600 truncate">${f.file_name}</span>
                        <a href="${fileUrl}" target="_blank" class="text-xs text-indigo-600 hover:underline ml-2 whitespace-nowrap">
                          <i class="fas fa-download mr-1"></i>View
                        </a>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="p-4 border-t bg-gray-50 flex gap-2 justify-end">
          ${assignment.ai_grading_enabled ? `
            <button onclick="runAIGrade(${sub.id})" class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm">
              <i class="fas fa-robot mr-2"></i>${aiResults ? 'Re-run AI' : 'AI Grade'}
            </button>
          ` : ''}
          <button onclick="openGradeModalForSub(${sub.id})" 
                  class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm">
            <i class="fas fa-check-circle mr-2"></i>${sub.status === 'graded' ? 'Update Grade' : 'Grade'}
          </button>
          <button onclick="closeSubmissionsModal()" class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm">Close</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  } catch (error) {
    console.error('Error viewing submission:', error);
    alert('Failed to load submission');
  }
};

window.exportGradesCSV = function() {
  if (!window._gradesData) return;
  const { assignments, students, submissions, subMap } = window._gradesData;

  let csv = 'Student Name,Student ID,Email';
  assignments.forEach(a => { csv += ',"' + (a.title || '').replace(/"/g, '""') + ' (' + a.total_points + ' pts)"'; });
  csv += ',Average %\n';

  students.forEach(student => {
    csv += '"' + (student.full_name || '').replace(/"/g, '""') + '",';
    csv += '"' + (student.student_id || '') + '",';
    csv += '"' + (student.email || '') + '"';

    let totalPct = 0, gradedCount = 0;
    assignments.forEach(a => {
      const sub = subMap[student.id + '_' + a.id];
      if (sub) {
        const grade = sub.final_grade ?? sub.grade;
        if (grade !== null) {
          csv += ',' + grade;
          totalPct += (parseFloat(grade) / a.total_points * 100);
          gradedCount++;
        } else {
          csv += ',' + (sub.status || 'submitted');
        }
      } else {
        csv += ',—';
      }
    });
    csv += ',' + (gradedCount > 0 ? Math.round(totalPct / gradedCount) + '%' : '—');
    csv += '\n';
  });

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'grades_report.csv';
  link.click();
  URL.revokeObjectURL(url);
};

// ==================== EMAIL ====================

async function loadEmailPanel() {
  const panel = document.getElementById('email-panel');

  let cohortsOptions = '';
  try {
    const cohortsRes = await axios.get(`${API_BASE}/admin/cohorts`, { headers: { Authorization: `Bearer ${authToken}` } });
    const cohorts = cohortsRes.data.data?.cohorts || [];
    cohortsOptions = cohorts.map(c => `<option value="${c.id}">${c.name} (${c.year})</option>`).join('');
  } catch (e) {}

  window._emailSourceMode = false;
  panel.innerHTML = `
    <style>
      #email-body-editor:empty:before { content: attr(data-placeholder); color: #9ca3af; pointer-events: none; }
      #email-body-editor h2 { font-size: 1.25rem; font-weight: 700; margin: 0.5rem 0; }
      #email-body-editor h3 { font-size: 1.1rem; font-weight: 600; margin: 0.5rem 0; }
      #email-body-editor p { margin: 0.4rem 0; }
      #email-body-editor ul, #email-body-editor ol { padding-left: 1.5rem; margin: 0.4rem 0; }
      #email-body-editor ul { list-style: disc; }
      #email-body-editor ol { list-style: decimal; }
      #email-body-editor a { color: #4f46e5; text-decoration: underline; }
    </style>
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold"><i class="fas fa-envelope mr-2 text-indigo-600"></i>Email Students</h2>
        <div class="flex items-center gap-2">
          <input type="email" id="test-email-address" value="wkwan@me.com" class="border rounded-lg px-3 py-2 text-sm w-64" placeholder="Your email address">
          <button onclick="sendTestEmail()" class="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 text-sm whitespace-nowrap">
            <i class="fas fa-flask mr-1"></i>Send Test
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-4">
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Recipients</label>
            <div class="flex gap-3">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="email-recipient" value="cohort" checked onchange="toggleEmailRecipientOptions()">
                <span class="text-sm">By Cohort</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="email-recipient" value="all" onchange="toggleEmailRecipientOptions()">
                <span class="text-sm">All Students</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="email-recipient" value="selected" onchange="toggleEmailRecipientOptions()">
                <span class="text-sm">Select Students</span>
              </label>
            </div>
          </div>

          <div id="email-cohort-select">
            <label class="block text-sm font-semibold text-gray-700 mb-1">Cohort</label>
            <select id="email-cohort-id" class="w-full border rounded-lg px-3 py-2">
              ${cohortsOptions}
            </select>
          </div>

          <div id="email-student-select" class="hidden">
            <label class="block text-sm font-semibold text-gray-700 mb-1">Select Students</label>
            <div id="email-student-list" class="border rounded-lg max-h-40 overflow-y-auto p-2 space-y-1">
              <p class="text-sm text-gray-500">Loading students...</p>
            </div>
            <button onclick="toggleAllEmailStudents()" class="text-xs text-indigo-600 mt-1 hover:underline">Select/Deselect All</button>
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">CC: Teaching Team</label>
            <div id="email-cc-list" class="border rounded-lg px-3 py-2 bg-gray-50">
              <p class="text-xs text-gray-400">Loading...</p>
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Additional Recipients <span class="font-normal text-gray-400">(optional)</span></label>
            <input type="text" id="email-extra-recipients" class="w-full border rounded-lg px-3 py-2 text-sm" placeholder="e.g. guest@company.com, speaker@university.edu (comma-separated)">
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Subject</label>
            <input type="text" id="email-subject" class="w-full border rounded-lg px-3 py-2" placeholder="e.g. Lesson 5 Materials Available">
          </div>

          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Message</label>
            <div class="flex gap-2 mb-2 flex-wrap items-center">
              <button onclick="insertEmailTemplate('announcement')" class="text-xs bg-gray-100 px-2 py-1 rounded hover:bg-gray-200">Announcement</button>
              <button onclick="insertEmailTemplate('reminder')" class="text-xs bg-gray-100 px-2 py-1 rounded hover:bg-gray-200">Reminder</button>
              <button onclick="insertEmailTemplate('assignment')" class="text-xs bg-gray-100 px-2 py-1 rounded hover:bg-gray-200">Assignment</button>
              <button onclick="insertEmailTemplate('absence')" class="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200">Absence</button>
              <span class="border-l border-gray-300 mx-1"></span>
              <select onchange="if(this.value){emailInsertText(this.value);this.value='';}" class="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded hover:bg-blue-100 border-0 cursor-pointer" style="width:auto">
                <option value="" disabled selected>+ Insert Name</option>
                <option value="{{first_name}}">Given Name (e.g. Hao)</option>
                <option value="{{surname}}">Surname (e.g. CHAI)</option>
                <option value="{{full_name}}">Full Name (e.g. CHAI Hao)</option>
              </select>
              <span class="border-l border-gray-300 mx-1"></span>
              <button onclick="improveEmailWithAI()" id="ai-improve-btn" class="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded hover:bg-purple-200 font-semibold">
                <i class="fas fa-magic mr-1"></i>Improve with AI
              </button>
            </div>
            <div class="border rounded-lg overflow-hidden">
              <div class="bg-gray-50 border-b px-2 py-1.5 flex items-center gap-1 flex-wrap">
                <button type="button" onclick="emailExecCmd('bold')" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Bold"><i class="fas fa-bold"></i></button>
                <button type="button" onclick="emailExecCmd('italic')" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Italic"><i class="fas fa-italic"></i></button>
                <button type="button" onclick="emailExecCmd('underline')" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Underline"><i class="fas fa-underline"></i></button>
                <span class="border-l border-gray-300 mx-1 h-5 inline-block"></span>
                <select onmousedown="event.stopPropagation()" onchange="emailExecCmd('fontSize',this.value);this.value=''" class="email-tb-btn px-1 py-1 rounded hover:bg-gray-200 text-xs border-0 bg-transparent cursor-pointer" title="Font Size" style="width:auto">
                  <option value="" disabled selected>Size</option>
                  <option value="1">Small</option>
                  <option value="3">Normal</option>
                  <option value="4">Large</option>
                  <option value="5">X-Large</option>
                  <option value="6">XX-Large</option>
                  <option value="7">Huge</option>
                </select>
                <button type="button" onclick="emailExecCmd('formatBlock','<h2>')" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-xs font-bold" title="Heading">H2</button>
                <button type="button" onclick="emailExecCmd('formatBlock','<h3>')" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-xs font-bold" title="Subheading">H3</button>
                <button type="button" onclick="emailExecCmd('formatBlock','<p>')" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-xs" title="Paragraph">P</button>
                <span class="border-l border-gray-300 mx-1 h-5 inline-block"></span>
                <button type="button" onclick="emailExecCmd('insertUnorderedList')" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Bullet List"><i class="fas fa-list-ul"></i></button>
                <button type="button" onclick="emailExecCmd('insertOrderedList')" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Numbered List"><i class="fas fa-list-ol"></i></button>
                <span class="border-l border-gray-300 mx-1 h-5 inline-block"></span>
                <button type="button" id="email-insert-link-btn" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-sm" title="Insert Link"><i class="fas fa-link"></i></button>
                <button type="button" onclick="emailExecCmd('removeFormat')" class="email-tb-btn px-2 py-1 rounded hover:bg-gray-200 text-sm text-gray-400" title="Clear Formatting"><i class="fas fa-eraser"></i></button>
                <div class="flex-1"></div>
                <button type="button" onclick="toggleEmailSource()" id="email-source-toggle" class="text-xs px-2 py-1 rounded hover:bg-gray-200 text-gray-500" title="Toggle HTML source">
                  <i class="fas fa-code mr-1"></i>HTML
                </button>
              </div>
              <div id="email-body-editor" contenteditable="true" class="w-full px-4 py-3 min-h-[250px] max-h-[400px] overflow-y-auto text-sm focus:outline-none" style="font-family: Arial, sans-serif;" data-placeholder="Write your email content here..."></div>
              <textarea id="email-body-source" class="w-full px-3 py-2 font-mono text-sm min-h-[250px] max-h-[400px] hidden border-0 focus:outline-none resize-y" placeholder="Edit raw HTML here..."></textarea>
            </div>
            <div id="ai-instruction-row" class="hidden mt-2">
              <div class="flex gap-2">
                <input type="text" id="ai-instruction" class="flex-1 border rounded-lg px-3 py-2 text-sm" placeholder="Optional: tell AI how to improve (e.g. 'make it shorter', 'add urgency', 'more formal')">
                <button onclick="runAIImprove()" class="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 text-sm whitespace-nowrap">
                  <i class="fas fa-wand-magic-sparkles mr-1"></i>Go
                </button>
                <button onclick="document.getElementById('ai-instruction-row').classList.add('hidden')" class="text-gray-400 hover:text-gray-600 px-2">
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>
          </div>

          <div class="flex gap-3 flex-wrap">
            <button onclick="previewEmail()" class="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300">
              <i class="fas fa-eye mr-1"></i>Preview
            </button>
            <button onclick="sendEmail()" class="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
              <i class="fas fa-paper-plane mr-1"></i>Send Email
            </button>
            <button onclick="saveEmailTemplate()" class="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-200 text-sm">
              <i class="fas fa-save mr-1"></i>Save as Template
            </button>
          </div>

          <div id="email-status" class="hidden mt-3"></div>
        </div>

        <div class="space-y-6">
          <div class="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h3 class="font-bold text-base mb-2 text-amber-900"><i class="fas fa-bell mr-1"></i>Auto Reminders</h3>
            <p class="text-xs text-amber-800 mb-3">Send each student a personalized email listing their missing assignments.</p>
            <button onclick="openMissingAssignmentReminder()" class="w-full bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 text-sm font-semibold">
              <i class="fas fa-paper-plane mr-1"></i>Email Missing Assignments
            </button>
          </div>
          <div>
            <h3 class="font-bold text-lg mb-3"><i class="fas fa-bookmark mr-1 text-emerald-500"></i>Saved Templates</h3>
            <div id="saved-templates-list" class="space-y-2">
              <p class="text-sm text-gray-500">Loading...</p>
            </div>
          </div>
          <div>
            <h3 class="font-bold text-lg mb-3"><i class="fas fa-history mr-1 text-gray-500"></i>Recent Emails</h3>
            <div id="email-log-list" class="space-y-2">
              <p class="text-sm text-gray-500">Loading...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('email-insert-link-btn')?.addEventListener('mousedown', (e) => {
    e.preventDefault();
  });
  document.getElementById('email-insert-link-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    emailInsertLink();
  });

  loadEmailLog();
  loadEmailStudentList();
  loadEmailStaffList();
  loadSavedTemplates();
}

function toggleEmailRecipientOptions() {
  const selected = document.querySelector('input[name="email-recipient"]:checked').value;
  document.getElementById('email-cohort-select').classList.toggle('hidden', selected !== 'cohort');
  document.getElementById('email-student-select').classList.toggle('hidden', selected !== 'selected');
}

async function loadEmailStudentList() {
  try {
    const res = await axios.get(`${API_BASE}/admin/students`, { headers: { Authorization: `Bearer ${authToken}` } });
    const students = (res.data.data?.students || []).filter(s => s.is_active);
    const container = document.getElementById('email-student-list');
    container.innerHTML = students.map(s => `
      <label class="flex items-center gap-2 text-sm cursor-pointer hover:bg-gray-50 px-1 rounded">
        <input type="checkbox" class="email-student-cb" value="${s.id}">
        <span>${s.full_name}</span>
        <span class="text-gray-400 text-xs">${s.email}</span>
      </label>
    `).join('');
  } catch (e) {
    console.error('Load email students error:', e);
  }
}

async function loadEmailStaffList() {
  try {
    const res = await axios.get(`${API_BASE}/admin/email/staff`, { headers: { Authorization: `Bearer ${authToken}` } });
    const staff = res.data.data?.staff || [];
    const container = document.getElementById('email-cc-list');
    if (staff.length === 0) {
      container.innerHTML = '<p class="text-xs text-gray-400">No staff accounts found</p>';
      return;
    }
    container.innerHTML = staff.map(s => `
      <label class="flex items-center gap-2 text-sm cursor-pointer hover:bg-gray-100 px-1 rounded py-0.5">
        <input type="checkbox" class="email-cc-cb" value="${s.email}" checked>
        <span class="font-medium">${s.full_name}</span>
        <span class="text-gray-400 text-xs">${s.email}</span>
      </label>
    `).join('');
  } catch (e) {
    console.error('Load email staff error:', e);
    document.getElementById('email-cc-list').innerHTML = '<p class="text-xs text-red-400">Failed to load staff</p>';
  }
}

function toggleAllEmailStudents() {
  const cbs = document.querySelectorAll('.email-student-cb');
  const allChecked = Array.from(cbs).every(cb => cb.checked);
  cbs.forEach(cb => cb.checked = !allChecked);
}

function getEmailBodyHtml() {
  const editor = document.getElementById('email-body-editor');
  const source = document.getElementById('email-body-source');
  if (source && !source.classList.contains('hidden')) {
    return source.value.trim();
  }
  return editor ? editor.innerHTML.trim() : '';
}

function setEmailBodyHtml(html) {
  const editor = document.getElementById('email-body-editor');
  const source = document.getElementById('email-body-source');
  if (editor) editor.innerHTML = html;
  if (source) source.value = html;
}

function emailExecCmd(command, value) {
  const editor = document.getElementById('email-body-editor');
  if (!editor) return;
  editor.focus();
  document.execCommand(command, false, value || null);
}

function emailInsertText(text) {
  const editor = document.getElementById('email-body-editor');
  if (!editor) return;
  editor.focus();
  document.execCommand('insertText', false, text);
}

function emailInsertLink() {
  const editor = document.getElementById('email-body-editor');
  if (!editor) return;

  const selection = window.getSelection();
  const hasSelection = selection && selection.rangeCount > 0 && !selection.isCollapsed && editor.contains(selection.anchorNode);
  const selectedText = hasSelection ? selection.toString().trim() : '';
  const savedRange = (selection && selection.rangeCount > 0) ? selection.getRangeAt(0).cloneRange() : null;

  let existing = document.getElementById('link-dialog-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'link-dialog-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:9999';
  overlay.innerHTML = `
    <div style="background:#fff;border-radius:12px;padding:24px;width:400px;max-width:90vw;box-shadow:0 20px 60px rgba(0,0,0,0.3)">
      <h3 style="margin:0 0 16px;font-size:16px;font-weight:600;color:#1f2937">Insert Link</h3>
      <label style="display:block;font-size:13px;font-weight:500;color:#374151;margin-bottom:4px">URL</label>
      <input id="link-dialog-url" type="url" value="https://" style="width:100%;padding:8px 12px;border:1px solid #d1d5db;border-radius:8px;font-size:14px;margin-bottom:12px;box-sizing:border-box;outline:none" />
      <label style="display:block;font-size:13px;font-weight:500;color:#374151;margin-bottom:4px">Display Text</label>
      <input id="link-dialog-text" type="text" value="${selectedText.replace(/"/g, '&quot;')}" placeholder="Leave blank to use URL" style="width:100%;padding:8px 12px;border:1px solid #d1d5db;border-radius:8px;font-size:14px;margin-bottom:16px;box-sizing:border-box;outline:none" />
      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button id="link-dialog-cancel" style="padding:8px 16px;border:1px solid #d1d5db;border-radius:8px;background:#fff;cursor:pointer;font-size:14px;color:#374151">Cancel</button>
        <button id="link-dialog-insert" style="padding:8px 16px;border:none;border-radius:8px;background:#4F46E5;color:#fff;cursor:pointer;font-size:14px;font-weight:500">Insert</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const urlInput = document.getElementById('link-dialog-url');
  const textInput = document.getElementById('link-dialog-text');
  urlInput.focus();
  urlInput.setSelectionRange(urlInput.value.length, urlInput.value.length);

  function cleanup() { overlay.remove(); }

  document.getElementById('link-dialog-cancel').addEventListener('click', cleanup);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) cleanup(); });

  document.getElementById('link-dialog-insert').addEventListener('click', () => {
    const url = urlInput.value.trim();
    if (!url || url === 'https://') { cleanup(); return; }

    const linkText = textInput.value.trim() || url;
    cleanup();

    editor.focus();
    if (savedRange) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedRange);
    }

    if (hasSelection && savedRange) {
      document.execCommand('createLink', false, url);
      try {
        const sel = window.getSelection();
        const newLink = sel.anchorNode.parentElement.closest('a') || sel.anchorNode.parentElement;
        if (newLink && newLink.tagName === 'A') {
          newLink.setAttribute('target', '_blank');
          newLink.style.color = '#4F46E5';
        }
      } catch(e) {}
    } else {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = linkText;
      link.target = '_blank';
      link.style.color = '#4F46E5';

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(link);
      } else {
        editor.appendChild(link);
      }

      const newRange = document.createRange();
      newRange.setStartAfter(link);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
    }
  });

  urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('link-dialog-insert').click(); } });
  textInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('link-dialog-insert').click(); } });
}

window._emailSourceMode = false;
function toggleEmailSource() {
  const editor = document.getElementById('email-body-editor');
  const source = document.getElementById('email-body-source');
  const toggle = document.getElementById('email-source-toggle');
  if (!editor || !source) return;

  const isSourceVisible = !source.classList.contains('hidden');
  if (isSourceVisible) {
    editor.innerHTML = source.value;
    source.classList.add('hidden');
    editor.classList.remove('hidden');
    toggle.classList.remove('bg-gray-200', 'text-gray-800');
    toggle.classList.add('text-gray-500');
    window._emailSourceMode = false;
  } else {
    source.value = editor.innerHTML;
    editor.classList.add('hidden');
    source.classList.remove('hidden');
    toggle.classList.add('bg-gray-200', 'text-gray-800');
    toggle.classList.remove('text-gray-500');
    window._emailSourceMode = true;
  }
}

function insertEmailTemplate(type) {
  const subject = document.getElementById('email-subject');

  const templates = {
    announcement: {
      subject: '[Finance Course] Important Announcement',
      body: `<h2>Important Announcement</h2>
<p>Dear {{first_name}},</p>
<p>[Your announcement here]</p>
<p>Best regards,<br>Professor</p>`
    },
    reminder: {
      subject: '[Finance Course] Reminder',
      body: `<h2>Reminder</h2>
<p>Dear {{first_name}},</p>
<p>This is a reminder that <strong>[event/deadline]</strong> is coming up on <strong>[date]</strong>.</p>
<p>Please make sure to [action needed].</p>
<p>Best regards,<br>Professor</p>`
    },
    assignment: {
      subject: '[Finance Course] New Assignment Posted',
      body: `<h2>New Assignment Available</h2>
<p>Dear {{first_name}},</p>
<p>A new assignment has been posted: <strong>[Assignment Name]</strong></p>
<ul>
  <li><strong>Due Date:</strong> [Date]</li>
  <li><strong>Total Points:</strong> [Points]</li>
  <li><strong>Instructions:</strong> [Brief description]</li>
</ul>
<p>Please log in to the LMS to view the full details and submit your work.</p>
<p>Best regards,<br>Professor</p>`
    },
    absence: {
      subject: 'Absence Notice - FB6783 Applications of Advanced Derivatives & AI in Finance',
      body: `<p>Dear {{first_name}},</p>
<p>I noticed that you were absent from our class on <strong>[Date]</strong>.</p>
<p>Attendance is an important component of this course, and I wanted to reach out to ensure everything is okay. If there were extenuating circumstances, please let me know so we can discuss any accommodations.</p>
<p>Please also note that any materials or announcements covered during the session are available on the <a href="https://ai-finance-lms.replit.app">course LMS platform</a>.</p>
<p>Best regards,<br>Professor</p>`
    }
  };

  const t = templates[type];
  if (t) {
    subject.value = t.subject;
    setEmailBodyHtml(t.body);
  }
}

function previewEmail() {
  const subject = document.getElementById('email-subject').value;
  const body = getEmailBodyHtml();
  if (!subject || !body) {
    alert('Please fill in both subject and body first.');
    return;
  }

  let existing = document.getElementById('email-preview-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'email-preview-modal';
  modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  modal.innerHTML = `
    <div class="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col">
      <div class="flex justify-between items-center p-4 border-b">
        <h3 class="text-lg font-bold text-gray-800"><i class="fas fa-eye mr-2"></i>Email Preview</h3>
        <button onclick="document.getElementById('email-preview-modal').remove()" class="text-gray-400 hover:text-gray-600 text-xl"><i class="fas fa-times"></i></button>
      </div>
      <div class="flex-1 min-h-0 overflow-y-auto p-6" style="font-family: Arial, sans-serif;">
        <div style="background: #f3f4f6; padding: 10px 20px; border-radius: 8px; margin-bottom: 20px;">
          <p style="margin:5px 0;"><strong>Subject:</strong> ${subject.replace(/</g,'&lt;')}</p>
          <p style="margin:5px 0;"><strong>From:</strong> Professor (via SendGrid)</p>
        </div>
        <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 15px 20px; border-radius: 8px 8px 0 0; margin: -20px -20px 20px -20px;">
            <h1 style="color: white; margin: 0; font-size: 18px;">Finance Course LMS</h1>
            <p style="color: rgba(255,255,255,0.8); margin: 4px 0 0 0; font-size: 13px;">Advanced Derivatives & AI in Finance</p>
          </div>
          ${body}
        </div>
      </div>
      <div class="p-4 border-t flex justify-end">
        <button onclick="document.getElementById('email-preview-modal').remove()" class="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function sendEmail() {
  const subject = document.getElementById('email-subject').value.trim();
  const body = getEmailBodyHtml();
  const recipientType = document.querySelector('input[name="email-recipient"]:checked').value;

  if (!subject || !body) {
    alert('Please fill in both subject and body.');
    return;
  }

  const ccEmails = Array.from(document.querySelectorAll('.email-cc-cb:checked')).map(cb => cb.value);
  const extraRecipientsRaw = document.getElementById('email-extra-recipients').value.trim();
  const extraRecipients = extraRecipientsRaw ? extraRecipientsRaw.split(',').map(e => e.trim()).filter(e => e && e.includes('@')) : [];

  let recipientDesc = '';
  const payload = { subject, html_body: wrapEmailHtml(body), text_body: body.replace(/<[^>]+>/g, ''), recipient_type: recipientType, cc_emails: ccEmails, extra_recipients: extraRecipients };

  if (recipientType === 'cohort') {
    payload.cohort_id = parseInt(document.getElementById('email-cohort-id').value);
    recipientDesc = 'selected cohort';
  } else if (recipientType === 'selected') {
    payload.student_ids = Array.from(document.querySelectorAll('.email-student-cb:checked')).map(cb => parseInt(cb.value));
    if (payload.student_ids.length === 0) {
      alert('Please select at least one student.');
      return;
    }
    recipientDesc = `${payload.student_ids.length} selected students`;
  } else {
    recipientDesc = 'all active students';
  }

  const ccDesc = ccEmails.length > 0 ? ` (CC: ${ccEmails.length} staff)` : '';
  const extraDesc = extraRecipients.length > 0 ? ` + ${extraRecipients.length} additional recipient(s)` : '';
  if (!confirm(`Send this email to ${recipientDesc}${extraDesc}${ccDesc}?`)) return;

  const statusDiv = document.getElementById('email-status');
  statusDiv.className = 'mt-3 p-3 rounded-lg bg-blue-50 text-blue-700';
  statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Sending emails...';

  try {
    const res = await axios.post(`${API_BASE}/admin/email/send`, payload, { headers: { Authorization: `Bearer ${authToken}` } });
    if (res.data.success) {
      const d = res.data.data;
      statusDiv.className = 'mt-3 p-3 rounded-lg bg-green-50 text-green-700';
      let msg = `<i class="fas fa-check-circle mr-2"></i>Sent ${d.sent}/${d.total} emails successfully.`;
      if (d.failed > 0) msg += ` ${d.failed} failed.`;
      if (d.skipped_placeholder > 0) msg += ` ${d.skipped_placeholder} skipped (placeholder emails).`;
      statusDiv.innerHTML = msg;
      loadEmailLog();
    } else {
      throw new Error(res.data.error);
    }
  } catch (error) {
    statusDiv.className = 'mt-3 p-3 rounded-lg bg-red-50 text-red-700';
    statusDiv.innerHTML = `<i class="fas fa-exclamation-circle mr-2"></i>${error.response?.data?.error || error.message || 'Failed to send emails'}`;
  }
}

function wrapEmailHtml(body) {
  return `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
    <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 15px 20px; border-radius: 8px 8px 0 0;">
      <h1 style="color: white; margin: 0; font-size: 18px;">Finance Course LMS</h1>
      <p style="color: rgba(255,255,255,0.8); margin: 4px 0 0 0; font-size: 13px;">Advanced Derivatives & AI in Finance</p>
    </div>
    <div style="padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
      ${body}
    </div>
    <div style="padding: 10px 20px; text-align: center;">
      <p style="color: #9ca3af; font-size: 11px; margin: 0;">CityU MBA Program | This email was sent via Finance Course LMS</p>
    </div>
  </div>`;
}

window.openMissingAssignmentReminder = async function() {
  let cohortsOptions = '';
  try {
    const cohortsRes = await axios.get(`${API_BASE}/admin/cohorts`, { headers: { Authorization: `Bearer ${authToken}` } });
    const cohorts = cohortsRes.data.data?.cohorts || [];
    cohortsOptions = cohorts.map(c => `<option value="${c.id}">${escapeHtml(c.name)} (${c.year})</option>`).join('');
  } catch (e) {}

  const modalHtml = `
    <div id="missing-reminder-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div class="bg-white rounded-xl shadow-xl max-w-3xl w-full my-8 flex flex-col max-h-[90vh]">
        <div class="p-6 border-b">
          <div class="flex justify-between items-start">
            <div>
              <h3 class="text-xl font-bold text-gray-800"><i class="fas fa-bell text-amber-600 mr-2"></i>Missing Assignment Reminders</h3>
              <p class="text-sm text-gray-500 mt-1">Each student gets their own personalized list. Students with no missing assignments are skipped.</p>
            </div>
            <button onclick="document.getElementById('missing-reminder-modal').remove()" class="text-gray-400 hover:text-gray-600">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
        </div>
        <div class="p-6 overflow-y-auto flex-1 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Cohort</label>
              <select id="missing-reminder-cohort" class="w-full border rounded-lg px-3 py-2 text-sm">${cohortsOptions}</select>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Filter</label>
              <label class="flex items-center gap-2 mt-2 text-sm">
                <input type="checkbox" id="missing-reminder-past-due"> Only past-due assignments
              </label>
            </div>
          </div>
          <div>
            <label class="block text-sm font-semibold text-gray-700 mb-1">Subject <span class="font-normal text-gray-400">(optional, defaults to "Reminder: You have N missing assignment(s)")</span></label>
            <input type="text" id="missing-reminder-subject" class="w-full border rounded-lg px-3 py-2 text-sm" placeholder='Reminder: You have N missing assignment(s)'>
          </div>
          <div>
            <button onclick="loadMissingAssignmentPreview()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm font-semibold">
              <i class="fas fa-search mr-1"></i>Preview Recipients
            </button>
          </div>
          <div id="missing-reminder-preview" class="hidden border-t pt-4"></div>
        </div>
        <div class="p-4 border-t bg-gray-50 flex justify-end gap-2 rounded-b-xl">
          <button onclick="document.getElementById('missing-reminder-modal').remove()" class="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">Cancel</button>
          <button id="missing-reminder-send-btn" onclick="sendMissingAssignmentReminders()" disabled class="px-5 py-2 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700 font-semibold disabled:opacity-40 disabled:cursor-not-allowed">
            <i class="fas fa-paper-plane mr-1"></i>Send Emails
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.loadMissingAssignmentPreview = async function() {
  const cohortId = parseInt(document.getElementById('missing-reminder-cohort').value);
  const onlyPastDue = document.getElementById('missing-reminder-past-due').checked;
  const previewDiv = document.getElementById('missing-reminder-preview');
  previewDiv.classList.remove('hidden');
  previewDiv.innerHTML = '<p class="text-sm text-gray-500"><i class="fas fa-spinner fa-spin mr-2"></i>Computing missing assignments...</p>';

  try {
    const res = await axios.post(`${API_BASE}/admin/email/missing-assignments`,
      { cohort_id: cohortId, only_past_due: onlyPastDue, dry_run: true },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (!res.data.success) throw new Error(res.data.error || 'Failed');
    const { recipients_count, total_missing, previews, sample_email } = res.data.data;
    window._missingReminderPreviews = previews;
    window._missingReminderConfig = { cohortId, onlyPastDue };

    const rows = previews.map(p => `
      <tr class="border-b hover:bg-gray-50">
        <td class="px-3 py-2">
          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" class="missing-reminder-include" data-sid="${p.student_id}" checked>
            <div>
              <div class="text-sm font-medium text-gray-900">${escapeHtml(p.full_name)}</div>
              <div class="text-xs text-gray-500">${escapeHtml(p.email)}</div>
            </div>
          </label>
        </td>
        <td class="px-3 py-2 text-center">
          <span class="inline-block bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full">${p.missing_count}</span>
        </td>
        <td class="px-3 py-2 text-xs text-gray-600">${p.missing_titles.map(t => escapeHtml(t)).join(' &middot; ')}</td>
      </tr>
    `).join('');

    previewDiv.innerHTML = `
      <div class="flex justify-between items-center mb-3">
        <div>
          <div class="text-sm font-semibold text-gray-800">${recipients_count} student${recipients_count === 1 ? '' : 's'} will receive an email</div>
          <div class="text-xs text-gray-500">Total ${total_missing} missing-assignment line${total_missing === 1 ? '' : 's'} across all recipients</div>
        </div>
        <div class="flex gap-2">
          <button onclick="toggleAllMissingReminders(true)" class="text-xs text-indigo-600 hover:underline">Select All</button>
          <button onclick="toggleAllMissingReminders(false)" class="text-xs text-gray-600 hover:underline">Deselect All</button>
          <button onclick="showMissingReminderSamplePreview()" class="text-xs text-purple-600 hover:underline"><i class="fas fa-eye mr-1"></i>Preview Sample Email</button>
        </div>
      </div>
      <div class="border rounded-lg overflow-hidden max-h-80 overflow-y-auto">
        <table class="min-w-full text-sm">
          <thead class="bg-gray-50 sticky top-0">
            <tr>
              <th class="px-3 py-2 text-left font-semibold text-gray-600">Student</th>
              <th class="px-3 py-2 text-center font-semibold text-gray-600">Missing</th>
              <th class="px-3 py-2 text-left font-semibold text-gray-600">Assignments</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
    window._missingReminderSampleHtml = sample_email?.html || '';
    document.getElementById('missing-reminder-send-btn').disabled = false;
  } catch (err) {
    previewDiv.innerHTML = `<div class="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">${escapeHtml(err.response?.data?.error || err.message || 'Failed to load preview')}</div>`;
    document.getElementById('missing-reminder-send-btn').disabled = true;
  }
};

window.toggleAllMissingReminders = function(checked) {
  document.querySelectorAll('.missing-reminder-include').forEach(cb => cb.checked = checked);
};

window.showMissingReminderSamplePreview = function() {
  const sampleHtml = window._missingReminderSampleHtml || '<p>No sample available</p>';
  const existing = document.getElementById('missing-reminder-sample-modal');
  if (existing) existing.remove();
  const wrap = document.createElement('div');
  wrap.id = 'missing-reminder-sample-modal';
  wrap.className = 'fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[60] p-4';
  wrap.innerHTML = `
    <div class="bg-white rounded-xl shadow-xl max-w-2xl w-full flex flex-col" style="max-height:90vh;">
      <div class="p-4 border-b flex justify-between items-center">
        <h4 class="font-bold text-gray-800"><i class="fas fa-eye text-purple-600 mr-2"></i>Sample Email Preview</h4>
        <button id="missing-reminder-sample-close" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times text-xl"></i></button>
      </div>
      <div class="flex-1 overflow-hidden bg-gray-100 p-4">
        <iframe id="missing-reminder-sample-iframe" sandbox="" class="w-full h-full border rounded bg-white" style="min-height:500px;"></iframe>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);
  const iframe = document.getElementById('missing-reminder-sample-iframe');
  iframe.srcdoc = `<html><head><meta charset="utf-8"><title>Preview</title></head><body style="margin:20px;background:#f3f4f6;font-family:Arial,sans-serif;">${sampleHtml}</body></html>`;
  document.getElementById('missing-reminder-sample-close').onclick = () => wrap.remove();
  wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.remove(); });
};

window.sendMissingAssignmentReminders = async function() {
  const includeIds = Array.from(document.querySelectorAll('.missing-reminder-include')).filter(cb => cb.checked).map(cb => parseInt(cb.dataset.sid));
  const allIds = (window._missingReminderPreviews || []).map(p => p.student_id);
  const excludeIds = allIds.filter(id => !includeIds.includes(id));

  if (includeIds.length === 0) {
    alert('No recipients selected');
    return;
  }
  if (!confirm(`Send personalized missing-assignment emails to ${includeIds.length} student${includeIds.length === 1 ? '' : 's'}?`)) return;

  const cfg = window._missingReminderConfig;
  const subject = document.getElementById('missing-reminder-subject').value.trim();
  const sendBtn = document.getElementById('missing-reminder-send-btn');
  sendBtn.disabled = true;
  sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-1"></i>Sending...';

  try {
    const res = await axios.post(`${API_BASE}/admin/email/missing-assignments`,
      {
        cohort_id: cfg.cohortId,
        only_past_due: cfg.onlyPastDue,
        subject: subject || undefined,
        exclude_student_ids: excludeIds,
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (res.data.success) {
      const { sent, failed, total } = res.data.data;
      alert(`Done! Sent ${sent}/${total} emails.${failed > 0 ? ` ${failed} failed.` : ''}`);
      document.getElementById('missing-reminder-modal').remove();
      loadEmailLog?.();
    } else {
      alert(res.data.error || 'Send failed');
      sendBtn.disabled = false;
      sendBtn.innerHTML = '<i class="fas fa-paper-plane mr-1"></i>Send Emails';
    }
  } catch (err) {
    alert(err.response?.data?.error || err.message || 'Send failed');
    sendBtn.disabled = false;
    sendBtn.innerHTML = '<i class="fas fa-paper-plane mr-1"></i>Send Emails';
  }
};

async function sendTestEmail() {
  const testInput = document.getElementById('test-email-address');
  const testEmail = testInput?.value?.trim();
  if (!testEmail) {
    testInput.classList.add('border-red-400', 'ring-2', 'ring-red-200');
    testInput.placeholder = 'Enter your email first';
    testInput.focus();
    setTimeout(() => testInput.classList.remove('border-red-400', 'ring-2', 'ring-red-200'), 3000);
    return;
  }
  const statusDiv = document.getElementById('email-status');
  if (statusDiv) {
    statusDiv.className = 'mt-3 p-3 rounded-lg bg-blue-50 text-blue-700';
    statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Sending test email...';
  }

  try {
    const composedSubject = document.getElementById('email-subject')?.value?.trim();
    const composedBody = getEmailBodyHtml();
    const payload = { test_email: testEmail };
    if (composedSubject) payload.subject = composedSubject;
    if (composedBody) payload.html_body = wrapEmailHtml(composedBody);
    const res = await axios.post(`${API_BASE}/admin/email/test`, payload, { headers: { Authorization: `Bearer ${authToken}` } });
    if (res.data.success) {
      if (statusDiv) {
        statusDiv.className = 'mt-3 p-3 rounded-lg bg-green-50 text-green-700';
        statusDiv.innerHTML = `<i class="fas fa-check-circle mr-2"></i>${res.data.data.message}`;
      } else {
        alert(res.data.data.message);
      }
    } else {
      throw new Error(res.data.error);
    }
  } catch (error) {
    const msg = error.response?.data?.error || error.message || 'Failed to send test email';
    if (statusDiv) {
      statusDiv.className = 'mt-3 p-3 rounded-lg bg-red-50 text-red-700';
      statusDiv.innerHTML = `<i class="fas fa-exclamation-circle mr-2"></i>${msg}`;
    } else {
      alert(msg);
    }
  }
}

async function loadSavedTemplates() {
  const container = document.getElementById('saved-templates-list');
  if (!container) return;
  try {
    const res = await axios.get(`${API_BASE}/admin/email/templates`, { headers: { Authorization: `Bearer ${authToken}` } });
    const templates = res.data.data || [];
    if (templates.length === 0) {
      container.innerHTML = '<p class="text-sm text-gray-400 italic">No saved templates yet</p>';
      return;
    }
    container.innerHTML = templates.map(t => `
      <div class="border rounded-lg p-3 hover:bg-gray-50 group">
        <div class="flex justify-between items-start">
          <div class="cursor-pointer flex-1" onclick="loadEmailTemplate(${t.id})">
            <p class="font-semibold text-sm text-gray-800">${t.name}</p>
            <p class="text-xs text-gray-500 truncate">${t.subject}</p>
          </div>
          <button onclick="event.stopPropagation(); deleteEmailTemplate(${t.id}, '${t.name.replace(/'/g, "\\'")}')" class="text-gray-400 hover:text-red-500 ml-2" title="Delete">
            <i class="fas fa-trash text-xs"></i>
          </button>
        </div>
        <p class="text-xs text-gray-400 mt-1">${new Date(t.updated_at).toLocaleDateString()}</p>
      </div>
    `).join('');
  } catch (e) {
    container.innerHTML = '<p class="text-sm text-red-500">Failed to load templates</p>';
  }
}

function saveEmailTemplate() {
  const subject = document.getElementById('email-subject')?.value?.trim();
  const body = getEmailBodyHtml();
  if (!subject || !body) {
    alert('Please fill in both subject and message before saving.');
    return;
  }
  let overlay = document.getElementById('template-name-overlay');
  if (overlay) overlay.remove();
  overlay = document.createElement('div');
  overlay.id = 'template-name-overlay';
  overlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]';
  overlay.innerHTML = `
    <div class="bg-white rounded-lg shadow-xl p-6 w-96">
      <h3 class="font-bold text-lg mb-3">Save Template</h3>
      <input type="text" id="template-name-input" class="w-full border rounded-lg px-3 py-2 mb-4" placeholder="Template name..." autofocus>
      <div class="flex justify-end gap-2">
        <button onclick="document.getElementById('template-name-overlay').remove()" class="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
        <button onclick="confirmSaveTemplate()" class="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">Save</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  setTimeout(() => document.getElementById('template-name-input')?.focus(), 100);
  document.getElementById('template-name-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') confirmSaveTemplate();
    if (e.key === 'Escape') overlay.remove();
  });
}

async function confirmSaveTemplate() {
  const nameInput = document.getElementById('template-name-input');
  const name = nameInput?.value?.trim();
  if (!name) { nameInput?.focus(); return; }
  const subject = document.getElementById('email-subject')?.value?.trim();
  const body = getEmailBodyHtml();
  document.getElementById('template-name-overlay')?.remove();
  try {
    await axios.post(`${API_BASE}/admin/email/templates`, {
      name,
      subject,
      body_html: body
    }, { headers: { Authorization: `Bearer ${authToken}` } });
    loadSavedTemplates();
    const statusDiv = document.getElementById('email-status');
    if (statusDiv) {
      statusDiv.className = 'mt-3 p-3 rounded-lg bg-green-50 text-green-700';
      statusDiv.innerHTML = '<i class="fas fa-check-circle mr-2"></i>Template saved!';
      statusDiv.classList.remove('hidden');
      setTimeout(() => statusDiv.classList.add('hidden'), 3000);
    }
  } catch (e) {
    alert('Failed to save template: ' + (e.response?.data?.error || e.message));
  }
}

async function loadEmailTemplate(id) {
  try {
    const res = await axios.get(`${API_BASE}/admin/email/templates`, { headers: { Authorization: `Bearer ${authToken}` } });
    const template = (res.data.data || []).find(t => t.id === id);
    if (!template) return;
    document.getElementById('email-subject').value = template.subject;
    setEmailBodyHtml(template.body_html);
    const statusDiv = document.getElementById('email-status');
    if (statusDiv) {
      statusDiv.className = 'mt-3 p-3 rounded-lg bg-blue-50 text-blue-700';
      statusDiv.innerHTML = `<i class="fas fa-bookmark mr-2"></i>Loaded template: "${template.name}"`;
      statusDiv.classList.remove('hidden');
      setTimeout(() => statusDiv.classList.add('hidden'), 3000);
    }
  } catch (e) {
    alert('Failed to load template');
  }
}

function deleteEmailTemplate(id, name) {
  let overlay = document.getElementById('template-delete-overlay');
  if (overlay) overlay.remove();
  overlay = document.createElement('div');
  overlay.id = 'template-delete-overlay';
  overlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]';
  overlay.innerHTML = `
    <div class="bg-white rounded-lg shadow-xl p-6 w-96">
      <h3 class="font-bold text-lg mb-2">Delete Template</h3>
      <p class="text-sm text-gray-600 mb-4">Are you sure you want to delete <strong>${name || 'this template'}</strong>?</p>
      <div class="flex justify-end gap-2">
        <button onclick="document.getElementById('template-delete-overlay').remove()" class="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
        <button onclick="confirmDeleteTemplate(${id})" class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Delete</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
}

async function confirmDeleteTemplate(id) {
  document.getElementById('template-delete-overlay')?.remove();
  try {
    await axios.delete(`${API_BASE}/admin/email/templates/${id}`, { headers: { Authorization: `Bearer ${authToken}` } });
    loadSavedTemplates();
    const statusDiv = document.getElementById('email-status');
    if (statusDiv) {
      statusDiv.className = 'mt-3 p-3 rounded-lg bg-red-50 text-red-700';
      statusDiv.innerHTML = '<i class="fas fa-trash mr-2"></i>Template deleted.';
      statusDiv.classList.remove('hidden');
      setTimeout(() => statusDiv.classList.add('hidden'), 3000);
    }
  } catch (e) {
    const statusDiv = document.getElementById('email-status');
    if (statusDiv) {
      statusDiv.className = 'mt-3 p-3 rounded-lg bg-red-50 text-red-700';
      statusDiv.innerHTML = '<i class="fas fa-exclamation-circle mr-2"></i>Failed to delete template.';
      statusDiv.classList.remove('hidden');
    }
  }
}

function improveEmailWithAI() {
  const body = getEmailBodyHtml();
  if (!body) {
    alert('Please write some email content first, then use AI to improve it.');
    return;
  }
  document.getElementById('ai-instruction-row').classList.remove('hidden');
  document.getElementById('ai-instruction').focus();
}

async function runAIImprove() {
  const content = getEmailBodyHtml();
  if (!content) return;

  const instruction = document.getElementById('ai-instruction').value.trim();
  const btn = document.querySelector('#ai-instruction-row button.bg-purple-600');
  const originalBtn = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-1"></i>Improving...';
  btn.disabled = true;

  try {
    const res = await axios.post(`${API_BASE}/admin/email/improve`, {
      content,
      instruction: instruction || undefined
    }, { headers: { Authorization: `Bearer ${authToken}` } });

    if (res.data.success && res.data.data.improved) {
      window._emailOriginal = content;
      setEmailBodyHtml(res.data.data.improved);
      document.getElementById('ai-instruction-row').classList.add('hidden');

      const statusDiv = document.getElementById('email-status');
      if (statusDiv) {
        statusDiv.className = 'mt-3 p-3 rounded-lg bg-purple-50 text-purple-700';
        statusDiv.innerHTML = '<i class="fas fa-magic mr-2"></i>Content improved by AI. <button onclick="undoAIImprove()" class="underline ml-1 font-semibold">Undo</button>';
      }
    } else {
      throw new Error(res.data.error || 'Failed to improve');
    }
  } catch (error) {
    alert(error.response?.data?.error || error.message || 'AI improvement failed');
  } finally {
    btn.innerHTML = originalBtn;
    btn.disabled = false;
  }
}

function undoAIImprove() {
  if (window._emailOriginal) {
    setEmailBodyHtml(window._emailOriginal);
    window._emailOriginal = null;
    const statusDiv = document.getElementById('email-status');
    if (statusDiv) {
      statusDiv.className = 'hidden';
      statusDiv.innerHTML = '';
    }
  }
}

async function loadEmailLog() {
  try {
    const res = await axios.get(`${API_BASE}/admin/email/log`, { headers: { Authorization: `Bearer ${authToken}` } });
    const logs = res.data.data?.logs || [];
    const container = document.getElementById('email-log-list');
    if (logs.length === 0) {
      container.innerHTML = '<p class="text-sm text-gray-500 italic">No emails sent yet.</p>';
      return;
    }
    container.innerHTML = logs.map(l => {
      const date = new Date(l.sent_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      const statusColor = l.failed_count > 0 ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200';
      return `
        <div class="border rounded-lg p-3 text-sm ${statusColor}">
          <div class="font-semibold text-gray-800 truncate" title="${l.subject.replace(/"/g, '&quot;')}">${l.subject}</div>
          <div class="flex justify-between items-center mt-1">
            <span class="text-gray-500 text-xs">${date}</span>
            <span class="text-xs">
              <span class="text-green-600">${l.sent_count} sent</span>
              ${l.failed_count > 0 ? `<span class="text-red-600 ml-1">${l.failed_count} failed</span>` : ''}
            </span>
          </div>
        </div>
      `;
    }).join('');
  } catch (e) {
    console.error('Load email log error:', e);
  }
}

async function loadAdminNotificationCount() {
  try {
    const response = await axios.get(`${API_BASE}/qa/notifications/unread-count`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data.success) {
      const count = response.data.data.unreadCount || 0;
      const badge = document.getElementById('admin-notification-badge');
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
    console.error('Error loading admin notification count:', error);
  }
}

async function toggleAdminNotificationDropdown() {
  const dropdown = document.getElementById('admin-notification-dropdown');
  if (!dropdown) return;
  
  if (dropdown.classList.contains('hidden')) {
    dropdown.classList.remove('hidden');
    await loadAdminNotifications();
  } else {
    dropdown.classList.add('hidden');
  }
}

async function loadAdminNotifications() {
  try {
    const response = await axios.get(`${API_BASE}/qa/notifications`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (response.data.success) {
      const notifications = response.data.data.notifications || [];
      const list = document.getElementById('admin-notification-list');
      if (!list) return;
      
      if (notifications.length === 0) {
        list.innerHTML = '<div class="p-4 text-center text-gray-500 text-sm">No notifications yet</div>';
        return;
      }
      
      list.innerHTML = notifications.slice(0, 20).map(n => `
        <div class="p-3 hover:bg-gray-50 cursor-pointer ${n.is_read ? 'opacity-60' : ''}" 
             onclick="event.stopPropagation(); handleAdminNotificationClick(${n.id}, ${n.reference_id}, '${n.reference_type || ''}')">
          <div class="flex items-start gap-2">
            <i class="fas ${n.type === 'new_question' ? 'fa-question-circle text-teal-500' : n.type === 'question_followup' ? 'fa-comment text-blue-500' : 'fa-bell text-gray-500'} mt-1"></i>
            <div class="flex-1 min-w-0">
              <p class="text-sm text-gray-800 ${n.is_read ? '' : 'font-semibold'}">${escapeHtml(n.message)}</p>
              <p class="text-xs text-gray-500 mt-1">${new Date(n.created_at).toLocaleDateString()} ${new Date(n.created_at).toLocaleTimeString()}</p>
            </div>
            ${!n.is_read ? '<span class="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>' : ''}
          </div>
        </div>
      `).join('');
    }
  } catch (error) {
    console.error('Error loading admin notifications:', error);
  }
}

async function handleAdminNotificationClick(notificationId, referenceId, referenceType) {
  try {
    await axios.post(`${API_BASE}/qa/notifications/${notificationId}/read`, {}, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    loadAdminNotificationCount();
  } catch (error) {
    console.error('Error marking admin notification as read:', error);
  }
  
  const dropdown = document.getElementById('admin-notification-dropdown');
  if (dropdown) dropdown.classList.add('hidden');
  
  if (referenceType === 'question' && referenceId) {
    switchTab('qa');
    setTimeout(() => showQuestionDetails(referenceId), 500);
  }
}

async function markAllAdminNotificationsRead() {
  try {
    await axios.post(`${API_BASE}/qa/notifications/read-all`, {}, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    loadAdminNotificationCount();
    await loadAdminNotifications();
  } catch (error) {
    console.error('Error marking all admin notifications as read:', error);
  }
}

document.addEventListener('click', function(e) {
  const bellContainer = document.getElementById('admin-notification-bell');
  const dropdown = document.getElementById('admin-notification-dropdown');
  if (bellContainer && dropdown && !bellContainer.contains(e.target)) {
    dropdown.classList.add('hidden');
  }
});
