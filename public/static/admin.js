// Admin Panel JavaScript for Finance Course LMS

const API_BASE = '/api';
let authToken = null;
let currentTab = 'lessons';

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
            <button onclick='editLesson(${JSON.stringify(lesson)})' class="text-blue-600 hover:text-blue-800" title="Edit">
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

function editLesson(lesson) {
  openLessonModal(lesson);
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

// ==================== ASSIGNMENTS ====================

async function loadAssignments() {
  try {
    const response = await axios.get(`${API_BASE}/admin/assignments`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      renderAssignments(response.data.data.assignments);
    }
  } catch (error) {
    console.error('Load assignments error:', error);
    alert('Failed to load assignments');
  }
}

function renderAssignments(assignments) {
  let html = `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Manage Assignments</h2>
        <button onclick="openAssignmentModal()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-plus mr-2"></i>Add Assignment
        </button>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-semibold">Title</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Type</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Cohort</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Due Date</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Points</th>
              <th class="px-4 py-3 text-right text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
  `;
  
  assignments.forEach(assignment => {
    const typeColors = {
      lab: 'bg-blue-100 text-blue-700',
      exercise: 'bg-green-100 text-green-700',
      homework: 'bg-yellow-100 text-yellow-700',
      project: 'bg-purple-100 text-purple-700'
    };
    
    html += `
      <tr class="hover:bg-gray-50">
        <td class="px-4 py-3">
          <div class="font-semibold">${assignment.title}</div>
          ${assignment.lesson_title ? `<div class="text-xs text-gray-500">Lesson: ${assignment.lesson_title}</div>` : ''}
        </td>
        <td class="px-4 py-3">
          <span class="text-xs px-2 py-1 rounded ${typeColors[assignment.type] || 'bg-gray-100 text-gray-700'}">
            ${assignment.type.toUpperCase()}
          </span>
        </td>
        <td class="px-4 py-3 text-sm">${assignment.cohort_name || '-'}</td>
        <td class="px-4 py-3 text-sm">${assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : '-'}</td>
        <td class="px-4 py-3 text-sm">${assignment.total_points || 0}</td>
        <td class="px-4 py-3 text-right">
          <button onclick='editAssignment(${JSON.stringify(assignment)})' class="text-blue-600 hover:text-blue-800 mr-3">
            <i class="fas fa-edit"></i>
          </button>
          <button onclick="deleteAssignment(${assignment.id})" class="text-red-600 hover:text-red-800">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });
  
  html += `
          </tbody>
        </table>
      </div>
    </div>
  `;
  
  document.getElementById('assignments-panel').innerHTML = html;
}

async function openAssignmentModal(assignment = null) {
  // Load cohorts for dropdown
  const cohortsResponse = await axios.get(`${API_BASE}/admin/cohorts`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  const cohorts = cohortsResponse.data.data.cohorts;
  
  // Load lessons for dropdown
  const lessonsResponse = await axios.get(`${API_BASE}/admin/lessons`, {
    headers: { Authorization: `Bearer ${authToken}` }
  });
  const lessons = lessonsResponse.data.data.lessons;
  
  const modal = document.getElementById('assignment-modal');
  const title = document.getElementById('assignment-modal-title');
  const form = document.getElementById('assignment-form');
  
  title.textContent = assignment ? 'Edit Assignment' : 'Add New Assignment';
  
  form.innerHTML = `
    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium mb-1">Title *</label>
        <input type="text" id="assignment-title" value="${assignment?.title || ''}" required
               class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Type *</label>
          <select id="assignment-type" required class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
            <option value="lab" ${assignment?.type === 'lab' ? 'selected' : ''}>Lab</option>
            <option value="exercise" ${assignment?.type === 'exercise' ? 'selected' : ''}>Exercise</option>
            <option value="homework" ${assignment?.type === 'homework' ? 'selected' : ''}>Homework</option>
            <option value="project" ${assignment?.type === 'project' ? 'selected' : ''}>Project</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Total Points</label>
          <input type="number" id="assignment-points" value="${assignment?.total_points || 100}"
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
        </div>
      </div>
      
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-1">Cohort *</label>
          <select id="assignment-cohort" required class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
            ${cohorts.map(c => `<option value="${c.id}" ${assignment?.cohort_id === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Related Lesson</label>
          <select id="assignment-lesson" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
            <option value="">None</option>
            ${lessons.map(l => `<option value="${l.id}" ${assignment?.lesson_id === l.id ? 'selected' : ''}>Lesson ${l.lesson_number}: ${l.title}</option>`).join('')}
          </select>
        </div>
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Due Date</label>
        <input type="datetime-local" id="assignment-due" value="${assignment?.due_date ? assignment.due_date.substring(0, 16) : ''}"
               class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
      </div>
      
      <div>
        <label class="block text-sm font-medium mb-1">Description</label>
        <textarea id="assignment-description" rows="4" class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">${assignment?.description || ''}</textarea>
      </div>
      
      <div class="flex gap-3 pt-4">
        <button type="submit" class="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-save mr-2"></i>Save Assignment
        </button>
        <button type="button" onclick="closeModal('assignment-modal')" class="px-4 py-2 border rounded-lg hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </div>
  `;
  
  form.onsubmit = (e) => {
    e.preventDefault();
    saveAssignment(assignment?.id);
  };
  
  modal.classList.add('active');
}

async function saveAssignment(id = null) {
  const data = {
    title: document.getElementById('assignment-title').value,
    type: document.getElementById('assignment-type').value,
    cohort_id: parseInt(document.getElementById('assignment-cohort').value),
    lesson_id: parseInt(document.getElementById('assignment-lesson').value) || null,
    total_points: parseInt(document.getElementById('assignment-points').value),
    due_date: document.getElementById('assignment-due').value || null,
    description: document.getElementById('assignment-description').value
  };
  
  try {
    const method = id ? 'put' : 'post';
    const url = id ? `${API_BASE}/admin/assignments/${id}` : `${API_BASE}/admin/assignments`;
    
    const response = await axios[method](url, data, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      closeModal('assignment-modal');
      loadAssignments();
      alert('Assignment saved successfully!');
    }
  } catch (error) {
    console.error('Save assignment error:', error);
    alert('Failed to save assignment');
  }
}

function editAssignment(assignment) {
  openAssignmentModal(assignment);
}

async function deleteAssignment(id) {
  if (!confirm('Are you sure you want to delete this assignment?')) return;
  
  try {
    const response = await axios.delete(`${API_BASE}/admin/assignments/${id}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    
    if (response.data.success) {
      loadAssignments();
      alert('Assignment deleted successfully!');
    }
  } catch (error) {
    console.error('Delete assignment error:', error);
    alert('Failed to delete assignment');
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
  let html = `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold">Manage Students</h2>
        <button onclick="openStudentModal()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          <i class="fas fa-user-plus mr-2"></i>Add Student
        </button>
      </div>
      
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-sm font-semibold">Name</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Student ID</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Email</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Cohort</th>
              <th class="px-4 py-3 text-left text-sm font-semibold">Status</th>
              <th class="px-4 py-3 text-right text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
  `;
  
  students.forEach(student => {
    html += `
      <tr class="hover:bg-gray-50">
        <td class="px-4 py-3 font-semibold">${student.full_name}</td>
        <td class="px-4 py-3 text-sm">${student.student_id || '-'}</td>
        <td class="px-4 py-3 text-sm">${student.email}</td>
        <td class="px-4 py-3 text-sm">${student.cohort_name || 'Not enrolled'}</td>
        <td class="px-4 py-3">
          <span class="text-xs px-2 py-1 rounded ${student.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
            ${student.is_active ? 'Active' : 'Inactive'}
          </span>
        </td>
        <td class="px-4 py-3 text-right">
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
  
  form.innerHTML = `
    <div class="space-y-4">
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
          <input type="email" id="student-email" value="${student?.email || ''}" required ${student ? 'readonly' : ''}
                 class="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 ${student ? 'bg-gray-50' : ''}">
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
  
  modal.classList.add('active');
}

async function saveStudent(id = null) {
  const data = {
    full_name: document.getElementById('student-name').value,
    student_id: document.getElementById('student-id-field').value || null,
    email: document.getElementById('student-email').value,
    cohort_id: parseInt(document.getElementById('student-cohort').value) || null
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
    const fileIcon = getFileIcon(file.file_type);
    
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

function getFileIcon(fileType) {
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
  input.accept = '.pdf,.ppt,.pptx,.xls,.xlsx,.doc,.docx';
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
