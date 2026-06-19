// ==================== STATE & CONFIG ====================
let students = [];
let deleteTargetId = null;
const API_URL = 'http://localhost:3000/api';

// ==================== DOM ELEMENTS ====================
const navDashboard = document.getElementById('nav-dashboard');
const navStudents = document.getElementById('nav-students');
const dashboardTab = document.getElementById('dashboard-tab');
const studentsTab = document.getElementById('students-tab');
const pageTitle = document.getElementById('page-title');
const currentDateEl = document.getElementById('current-date');

// Stats DOM Elements
const statTotalStudents = document.getElementById('stat-total-students');
const statAvgMarks = document.getElementById('stat-avg-marks');
const statHighestMarks = document.getElementById('stat-highest-marks');
const statTotalCourses = document.getElementById('stat-total-courses');
const courseStatsContainer = document.getElementById('course-stats-container');

// Filters DOM Elements
const searchInput = document.getElementById('search-input');
const courseFilterSelect = document.getElementById('course-filter-select');
const sortSelect = document.getElementById('sort-select');

// Table DOM Elements
const studentsTableBody = document.getElementById('students-table-body');
const emptyState = document.getElementById('empty-state');
const studentsTable = document.getElementById('students-table');

// Modal DOM Elements
const studentModal = document.getElementById('student-modal');
const studentForm = document.getElementById('student-form');
const modalTitle = document.getElementById('modal-title');
const formModeInput = document.getElementById('form-mode');
const openAddModalBtn = document.getElementById('open-add-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');

const inputId = document.getElementById('student-id');
const inputName = document.getElementById('student-name');
const inputAge = document.getElementById('student-age');
const inputMarks = document.getElementById('student-marks');
const inputCourse = document.getElementById('student-course');

// Validation Error Elements
const errorId = document.getElementById('id-error');
const errorName = document.getElementById('name-error');
const errorAge = document.getElementById('age-error');
const errorMarks = document.getElementById('marks-error');
const errorCourse = document.getElementById('course-error');

// Delete Modal DOM Elements
const deleteModal = document.getElementById('delete-modal');
const deleteStudentName = document.getElementById('delete-student-name');
const deleteStudentId = document.getElementById('delete-student-id');
const closeDeleteModalBtn = document.getElementById('close-delete-modal-btn');
const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

const toastContainer = document.getElementById('toast-container');

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', async () => {
    initDate();
    await loadStudents();
    setupNavigation();
    setupEventListeners();
    render();
});

// Set current date on header
function initDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);
}

// Navigation Controls
function setupNavigation() {
    navDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab('dashboard');
    });

    navStudents.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab('students');
    });
}

function switchTab(tabName) {
    if (tabName === 'dashboard') {
        navDashboard.classList.add('active');
        navStudents.classList.remove('active');
        dashboardTab.classList.add('active');
        studentsTab.classList.remove('active');
        pageTitle.textContent = "Dashboard Overview";
    } else {
        navDashboard.classList.remove('active');
        navStudents.classList.add('active');
        dashboardTab.classList.remove('active');
        studentsTab.classList.add('active');
        pageTitle.textContent = "Student Records Database";
    }
}

// Event Listeners for controls and modals
function setupEventListeners() {
    // Add student modal opening
    openAddModalBtn.addEventListener('click', () => openFormModal('add'));
    
    // Modal closing
    closeModalBtn.addEventListener('click', closeFormModal);
    cancelModalBtn.addEventListener('click', closeFormModal);
    
    // Form submit
    studentForm.addEventListener('submit', handleFormSubmit);

    // Dynamic Validation Triggers
    inputId.addEventListener('input', validateIdField);
    inputName.addEventListener('input', validateNameField);
    inputAge.addEventListener('input', validateAgeField);
    inputMarks.addEventListener('input', validateMarksField);
    inputCourse.addEventListener('input', validateCourseField);

    // Filters and Search
    searchInput.addEventListener('input', renderStudentsTable);
    courseFilterSelect.addEventListener('change', renderStudentsTable);
    sortSelect.addEventListener('change', renderStudentsTable);

    // Delete Modal controls
    closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    confirmDeleteBtn.addEventListener('click', executeDelete);

    // Advanced Features
    document.getElementById('open-report-btn')?.addEventListener('click', viewDetailedReport);
    document.getElementById('open-import-btn')?.addEventListener('click', setupBulkUpload);
    document.getElementById('open-export-btn')?.addEventListener('click', exportToCSV);

    // Close modals on overlay clicks
    window.addEventListener('click', (e) => {
        if (e.target === studentModal) closeFormModal();
        if (e.target === deleteModal) closeDeleteModal();
    });
}

// ==================== API FUNCTIONS ====================
async function loadStudents() {
    try {
        const response = await fetch(`${API_URL}/students`);
        const result = await response.json();
        if (result.success) {
            students = result.data;
        } else {
            showToast('Failed to load students', 'error');
            students = [];
        }
    } catch (err) {
        console.error('Error loading students:', err);
        showToast('Error connecting to server. Make sure it is running.', 'error');
        students = [];
    }
}

async function addStudent(data) {
    try {
        const response = await fetch(`${API_URL}/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (result.success) {
            showToast(result.message, 'success');
            return true;
        } else {
            showToast(result.errors?.[0] || result.message, 'error');
            return false;
        }
    } catch (err) {
        console.error('Error adding student:', err);
        showToast('Error adding student', 'error');
        return false;
    }
}

async function updateStudent(id, data) {
    try {
        const response = await fetch(`${API_URL}/students/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        if (result.success) {
            showToast(result.message, 'success');
            return true;
        } else {
            showToast(result.errors?.[0] || result.message, 'error');
            return false;
        }
    } catch (err) {
        console.error('Error updating student:', err);
        showToast('Error updating student', 'error');
        return false;
    }
}

async function deleteStudent(id) {
    try {
        const response = await fetch(`${API_URL}/students/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        if (result.success) {
            showToast(result.message, 'success');
            return true;
        } else {
            showToast(result.message, 'error');
            return false;
        }
    } catch (err) {
        console.error('Error deleting student:', err);
        showToast('Error deleting student', 'error');
        return false;
    }
}

// Master Render Function
function render() {
    renderStats();
    renderCourseFilters();
    renderStudentsTable();
}

// Render Dashboard Statistics
function renderStats() {
    const total = students.length;
    statTotalStudents.textContent = total;

    if (total === 0) {
        statAvgMarks.textContent = "0.00%";
        statHighestMarks.textContent = "0.00";
        statTotalCourses.textContent = "0";
        
        courseStatsContainer.innerHTML = `
            <div class="no-data-placeholder">
                <i class="fa-solid fa-chart-line"></i>
                <p>No data available. Add student records to see performance analysis.</p>
            </div>
        `;
        return;
    }

    // Calculations
    const sum = students.reduce((acc, s) => acc + s.marks, 0);
    const avg = sum / total;
    statAvgMarks.textContent = avg.toFixed(2) + "%";

    const highest = Math.max(...students.map(s => s.marks));
    statHighestMarks.textContent = highest.toFixed(2);

    const courses = [...new Set(students.map(s => s.course))];
    statTotalCourses.textContent = courses.length;

    // Course Stats Lists
    const courseStats = {};
    courses.forEach(c => {
        const courseStudents = students.filter(s => s.course === c);
        const courseSum = courseStudents.reduce((acc, s) => acc + s.marks, 0);
        const courseAvg = courseSum / courseStudents.length;
        courseStats[c] = {
            avg: courseAvg,
            count: courseStudents.length
        };
    });

    // Populate course cards
    courseStatsContainer.innerHTML = '';
    Object.entries(courseStats)
        .sort((a, b) => b[1].avg - a[1].avg) // Sort by descending average marks
        .forEach(([name, data]) => {
            const item = document.createElement('div');
            item.className = 'course-stat-item';
            item.innerHTML = `
                <div class="course-info">
                    <span class="course-name">${escapeHTML(name)}</span>
                    <span class="course-avg-marks">${data.avg.toFixed(2)}% Avg</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: ${data.avg}%"></div>
                </div>
                <div class="course-meta">
                    <span><i class="fa-solid fa-user-graduate"></i> ${data.count} Student(s)</span>
                </div>
            `;
            courseStatsContainer.appendChild(item);
        });
}

// Populate Course Filter Dropdown dynamically
function renderCourseFilters() {
    const currentFilterVal = courseFilterSelect.value;
    const courses = [...new Set(students.map(s => s.course))];
    
    courseFilterSelect.innerHTML = '<option value="">All Courses</option>';
    courses.forEach(c => {
        const option = document.createElement('option');
        option.value = c;
        option.textContent = c;
        courseFilterSelect.appendChild(option);
    });

    // Restore selected value if it still exists
    if (courses.includes(currentFilterVal)) {
        courseFilterSelect.value = currentFilterVal;
    }
}

// Filter, Sort, and Render Students Table
function renderStudentsTable() {
    const searchVal = searchInput.value.toLowerCase().trim();
    const courseFilter = courseFilterSelect.value;
    const sortBy = sortSelect.value;

    let filtered = [...students];

    // Filter by search
    if (searchVal) {
        filtered = filtered.filter(s => 
            s.name.toLowerCase().includes(searchVal) ||
            s.id.toString().includes(searchVal) ||
            s.course.toLowerCase().includes(searchVal)
        );
    }

    // Filter by course dropdown
    if (courseFilter) {
        filtered = filtered.filter(s => s.course === courseFilter);
    }

    // Sort
    filtered.sort((a, b) => {
        if (sortBy === 'id-asc') return a.id - b.id;
        if (sortBy === 'id-desc') return b.id - a.id;
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        if (sortBy === 'marks-desc') return b.marks - a.marks;
        return 0;
    });

    // Render Rows
    studentsTableBody.innerHTML = '';
    
    if (filtered.length === 0) {
        studentsTable.style.display = 'none';
        emptyState.style.display = 'flex';
    } else {
        studentsTable.style.display = 'table';
        emptyState.style.display = 'none';

        filtered.forEach(s => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${s.id}</strong></td>
                <td>${escapeHTML(s.name)}</td>
                <td>${s.age}</td>
                <td><span class="badge">${escapeHTML(s.course)}</span></td>
                <td><strong>${s.marks.toFixed(2)}%</strong></td>
                <td class="text-right actions-cell">
                    <button class="action-btn edit" onclick="openEditForm(${s.id})" title="Edit student">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button class="action-btn delete" onclick="openDeleteConfirm(${s.id})" title="Delete student">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            `;
            studentsTableBody.appendChild(tr);
        });
    }
}

// Inline Form Field Validations
function validateIdField() {
    const idVal = inputId.value.trim();
    const mode = formModeInput.value;

    if (!idVal) {
        errorId.textContent = "Student ID is required.";
        return false;
    }
    const idNum = parseInt(idVal, 10);
    if (isNaN(idNum) || idNum <= 0) {
        errorId.textContent = "ID must be a positive integer.";
        return false;
    }
    
    // Check uniqueness on add mode
    if (mode === 'add') {
        const exists = students.some(s => s.id === idNum);
        if (exists) {
            errorId.textContent = `A student with ID ${idNum} already exists.`;
            return false;
        }
    }

    errorId.textContent = "";
    return true;
}

function validateNameField() {
    const nameVal = inputName.value.trim();
    if (!nameVal) {
        errorName.textContent = "Student Name is required.";
        return false;
    }
    if (nameVal.includes(',')) {
        errorName.textContent = "Name cannot contain commas (',').";
        return false;
    }
    errorName.textContent = "";
    return true;
}

function validateAgeField() {
    const ageVal = inputAge.value.trim();
    if (!ageVal) {
        errorAge.textContent = "Age is required.";
        return false;
    }
    const ageNum = parseInt(ageVal, 10);
    if (isNaN(ageNum) || ageNum < 5 || ageNum > 100) {
        errorAge.textContent = "Age must be an integer between 5 and 100.";
        return false;
    }
    errorAge.textContent = "";
    return true;
}

function validateMarksField() {
    const marksVal = inputMarks.value.trim();
    if (!marksVal) {
        errorMarks.textContent = "Marks are required.";
        return false;
    }
    const marksNum = parseFloat(marksVal);
    if (isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
        errorMarks.textContent = "Marks must be a value between 0.00 and 100.00.";
        return false;
    }
    errorMarks.textContent = "";
    return true;
}

function validateCourseField() {
    const courseVal = inputCourse.value.trim();
    if (!courseVal) {
        errorCourse.textContent = "Course is required.";
        return false;
    }
    if (courseVal.includes(',')) {
        errorCourse.textContent = "Course cannot contain commas (',').";
        return false;
    }
    errorCourse.textContent = "";
    return true;
}

function validateForm() {
    const isIdValid = validateIdField();
    const isNameValid = validateNameField();
    const isAgeValid = validateAgeField();
    const isMarksValid = validateMarksField();
    const isCourseValid = validateCourseField();

    return isIdValid && isNameValid && isAgeValid && isMarksValid && isCourseValid;
}

// Modal Control
function openFormModal(mode) {
    formModeInput.value = mode;
    clearFormErrors();
    
    if (mode === 'add') {
        modalTitle.textContent = "Add Student Record";
        studentForm.reset();
        inputId.disabled = false;
    } else {
        modalTitle.textContent = "Update Student Record";
        inputId.disabled = true; // Can't change ID on edit
    }
    
    studentModal.classList.add('open');
}

function closeFormModal() {
    studentModal.classList.remove('open');
    clearFormErrors();
}

function clearFormErrors() {
    errorId.textContent = "";
    errorName.textContent = "";
    errorAge.textContent = "";
    errorMarks.textContent = "";
    errorCourse.textContent = "";
}

// Open Form in Edit Mode
window.openEditForm = function(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    openFormModal('edit');
    inputId.value = student.id;
    inputName.value = student.name;
    inputAge.value = student.age;
    inputCourse.value = student.course;
    inputMarks.value = student.marks;
};

// Form Submission (Add or Edit)
async function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        showToast("Please fix the validation errors before saving.", "error");
        return;
    }

    const mode = formModeInput.value;
    const id = parseInt(inputId.value.trim(), 10);
    const name = inputName.value.trim();
    const age = parseInt(inputAge.value.trim(), 10);
    const course = inputCourse.value.trim();
    const marks = parseFloat(inputMarks.value.trim());

    const data = { id, name, age, course, marks };

    let success = false;
    if (mode === 'add') {
        success = await addStudent(data);
    } else {
        success = await updateStudent(id, data);
    }

    if (success) {
        closeFormModal();
        await loadStudents();
        render();
    }
}

// Delete Dialog Modals
window.openDeleteConfirm = function(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    deleteTargetId = id;
    deleteStudentName.textContent = student.name;
    deleteStudentId.textContent = student.id;
    deleteModal.classList.add('open');
};

function closeDeleteModal() {
    deleteModal.classList.remove('open');
    deleteTargetId = null;
}

function executeDelete() {
    if (deleteTargetId === null) return;
    performDelete(deleteTargetId);
}

async function performDelete(id) {
    const success = await deleteStudent(id);
    if (success) {
        closeDeleteModal();
        await loadStudents();
        render();
    }
}

// ==================== ADVANCED FEATURES ====================

// Export students as CSV
function exportToCSV() {
    const link = document.createElement('a');
    link.href = `${API_URL}/export/csv`;
    link.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    showToast('CSV exported successfully', 'success');
}

// Import students from CSV
function setupBulkUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_URL}/import/csv`, {
                method: 'POST',
                body: formData
            });
            const result = await response.json();
            if (result.success) {
                showToast(`${result.imported} students imported successfully`, 'success');
                await loadStudents();
                render();
            } else {
                showToast(result.message + ` (${result.imported} valid rows)`, 'error');
            }
        } catch (err) {
            console.error('Error uploading CSV:', err);
            showToast('Error uploading CSV file', 'error');
        }
    };
    input.click();
}

// View detailed report
async function viewDetailedReport() {
    try {
        const response = await fetch(`${API_URL}/report/performance`);
        const result = await response.json();
        if (result.success) {
            displayReportModal(result.data);
        } else {
            showToast('Failed to generate report', 'error');
        }
    } catch (err) {
        console.error('Error fetching report:', err);
        showToast('Error generating report', 'error');
    }
}

// Display report in modal
function displayReportModal(reportData) {
    const modal = document.createElement('div');
    modal.className = 'report-modal';
    modal.innerHTML = `
        <div class="report-modal-content">
            <div class="report-header">
                <h2><i class="fa-solid fa-chart-bar"></i> Performance Report</h2>
                <button class="close-btn" onclick="this.closest('.report-modal').remove()"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="report-body">
                <div class="report-section">
                    <h3>Summary</h3>
                    <p><strong>Total Students:</strong> ${reportData.totalStudents}</p>
                    <p><strong>Generated:</strong> ${new Date(reportData.generatedAt).toLocaleString()}</p>
                </div>

                <div class="report-section">
                    <h3>Performance Distribution</h3>
                    <div class="performance-grid">
                        <div class="perf-card excellent">
                            <div class="perf-count">${reportData.performanceDistribution.excellent}</div>
                            <div class="perf-label">Excellent (90-100)</div>
                        </div>
                        <div class="perf-card good">
                            <div class="perf-count">${reportData.performanceDistribution.good}</div>
                            <div class="perf-label">Good (75-89)</div>
                        </div>
                        <div class="perf-card average">
                            <div class="perf-count">${reportData.performanceDistribution.average}</div>
                            <div class="perf-label">Average (60-74)</div>
                        </div>
                        <div class="perf-card poor">
                            <div class="perf-count">${reportData.performanceDistribution.poor}</div>
                            <div class="perf-label">Poor (&lt;60)</div>
                        </div>
                    </div>
                </div>

                <div class="report-section">
                    <h3>Course Performance</h3>
                    <table class="report-table">
                        <thead>
                            <tr>
                                <th>Course</th>
                                <th>Students</th>
                                <th>Avg Marks</th>
                                <th>Top Performer</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reportData.coursePerformance.map(course => `
                                <tr>
                                    <td>${escapeHTML(course.course)}</td>
                                    <td>${course.studentCount}</td>
                                    <td>${course.averageMarks}%</td>
                                    <td>${escapeHTML(course.topPerformer.name)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <div class="report-section">
                    <h3>Top 5 Students</h3>
                    <table class="report-table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Marks</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${reportData.topStudents.map((student, idx) => `
                                <tr>
                                    <td>#${idx + 1}</td>
                                    <td>${escapeHTML(student.name)}</td>
                                    <td>${escapeHTML(student.course)}</td>
                                    <td><strong>${student.marks.toFixed(2)}%</strong></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

// ==================== UTILITY FUNCTIONS ====================
function showToast(message, type = "info") {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = '<i class="fa-solid fa-circle-info"></i>';
    if (type === 'success') icon = '<i class="fa-solid fa-circle-check"></i>';
    if (type === 'error') icon = '<i class="fa-solid fa-circle-exclamation"></i>';

    toast.innerHTML = `
        ${icon}
        <span class="toast-message">${escapeHTML(message)}</span>
    `;

    toastContainer.appendChild(toast);

    // Auto remove toast
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// String escaping utility to prevent XSS
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
