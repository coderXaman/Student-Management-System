const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const multer = require('multer');
const Papa = require('papaparse');

const app = express();
const PORT = 3000;
const STUDENTS_FILE = path.join(__dirname, 'students.txt');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'frontend')));

// Setup uploads directory
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR);
}

const upload = multer({ dest: UPLOAD_DIR });

// ===================== HELPER FUNCTIONS =====================

// Load students from file
function loadStudents() {
    try {
        if (!fs.existsSync(STUDENTS_FILE)) {
            return [];
        }
        const data = fs.readFileSync(STUDENTS_FILE, 'utf8');
        return data
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0)
            .map(line => {
                const [id, name, age, course, marks] = line.split(',').map(v => v.trim());
                return {
                    id: parseInt(id),
                    name,
                    age: parseInt(age),
                    course,
                    marks: parseFloat(marks)
                };
            })
            .filter(student => !isNaN(student.id) && !isNaN(student.marks));
    } catch (err) {
        console.error('Error loading students:', err);
        return [];
    }
}

// Save students to file
function saveStudents(students) {
    try {
        const lines = students.map(s => `${s.id},${s.name},${s.age},${s.course},${s.marks}`);
        fs.writeFileSync(STUDENTS_FILE, lines.join('\n'), 'utf8');
        return true;
    } catch (err) {
        console.error('Error saving students:', err);
        return false;
    }
}

// Validate student data
function validateStudent(data) {
    const errors = [];
    if (!data.id || isNaN(data.id) || data.id <= 0) errors.push('ID must be a positive integer');
    if (!data.name || data.name.includes(',')) errors.push('Name is required and cannot contain commas');
    if (!data.age || isNaN(data.age) || data.age < 5 || data.age > 100) errors.push('Age must be between 5 and 100');
    if (!data.course || data.course.includes(',')) errors.push('Course is required and cannot contain commas');
    if (data.marks === undefined || isNaN(data.marks) || data.marks < 0 || data.marks > 100) errors.push('Marks must be between 0 and 100');
    return errors;
}

// ===================== API ENDPOINTS =====================

// GET all students
app.get('/api/students', (req, res) => {
    const students = loadStudents();
    res.json({ success: true, data: students });
});

// GET single student
app.get('/api/students/:id', (req, res) => {
    const students = loadStudents();
    const student = students.find(s => s.id === parseInt(req.params.id));
    if (!student) {
        return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, data: student });
});

// POST add student
app.post('/api/students', (req, res) => {
    const students = loadStudents();
    const errors = validateStudent(req.body);
    
    if (errors.length > 0) {
        return res.status(400).json({ success: false, errors });
    }

    // Check for duplicate ID
    if (students.some(s => s.id === req.body.id)) {
        return res.status(400).json({ success: false, message: 'Student with this ID already exists' });
    }

    const newStudent = {
        id: parseInt(req.body.id),
        name: req.body.name,
        age: parseInt(req.body.age),
        course: req.body.course,
        marks: parseFloat(req.body.marks)
    };

    students.push(newStudent);
    if (saveStudents(students)) {
        res.json({ success: true, data: newStudent, message: 'Student added successfully' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to save student' });
    }
});

// PUT update student
app.put('/api/students/:id', (req, res) => {
    const students = loadStudents();
    const index = students.findIndex(s => s.id === parseInt(req.params.id));
    
    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const errors = validateStudent({ ...students[index], ...req.body });
    if (errors.length > 0) {
        return res.status(400).json({ success: false, errors });
    }

    students[index] = {
        ...students[index],
        ...req.body,
        id: parseInt(req.params.id),
        age: parseInt(req.body.age || students[index].age),
        marks: parseFloat(req.body.marks || students[index].marks)
    };

    if (saveStudents(students)) {
        res.json({ success: true, data: students[index], message: 'Student updated successfully' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to update student' });
    }
});

// DELETE student
app.delete('/api/students/:id', (req, res) => {
    const students = loadStudents();
    const index = students.findIndex(s => s.id === parseInt(req.params.id));
    
    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const deleted = students.splice(index, 1)[0];
    if (saveStudents(students)) {
        res.json({ success: true, data: deleted, message: 'Student deleted successfully' });
    } else {
        res.status(500).json({ success: false, message: 'Failed to delete student' });
    }
});

// ===================== ADVANCED FEATURES =====================

// GET statistics/dashboard data
app.get('/api/stats', (req, res) => {
    const students = loadStudents();
    
    if (students.length === 0) {
        return res.json({
            success: true,
            data: {
                totalStudents: 0,
                averageMarks: 0,
                highestMarks: 0,
                lowestMarks: 0,
                totalCourses: 0,
                courses: []
            }
        });
    }

    const marks = students.map(s => s.marks);
    const courses = [...new Set(students.map(s => s.course))];
    
    const courseStats = courses.map(course => {
        const courseStudents = students.filter(s => s.course === course);
        const courseMarks = courseStudents.map(s => s.marks);
        return {
            name: course,
            count: courseStudents.length,
            averageMarks: courseMarks.reduce((a, b) => a + b, 0) / courseStudents.length,
            highestMarks: Math.max(...courseMarks),
            lowestMarks: Math.min(...courseMarks)
        };
    }).sort((a, b) => b.averageMarks - a.averageMarks);

    res.json({
        success: true,
        data: {
            totalStudents: students.length,
            averageMarks: marks.reduce((a, b) => a + b, 0) / students.length,
            highestMarks: Math.max(...marks),
            lowestMarks: Math.min(...marks),
            totalCourses: courses.length,
            courses: courseStats
        }
    });
});

// GET export as CSV
app.get('/api/export/csv', (req, res) => {
    const students = loadStudents();
    const csv = Papa.unparse([
        ['ID', 'Name', 'Age', 'Course', 'Marks'],
        ...students.map(s => [s.id, s.name, s.age, s.course, s.marks])
    ]);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="students_export.csv"');
    res.send(csv);
});

// GET generate report
app.get('/api/report/performance', (req, res) => {
    const students = loadStudents();
    
    const performanceRanges = {
        excellent: students.filter(s => s.marks >= 90).length,
        good: students.filter(s => s.marks >= 75 && s.marks < 90).length,
        average: students.filter(s => s.marks >= 60 && s.marks < 75).length,
        poor: students.filter(s => s.marks < 60).length
    };

    const coursePerformance = {};
    students.forEach(s => {
        if (!coursePerformance[s.course]) {
            coursePerformance[s.course] = { total: 0, sum: 0, students: [] };
        }
        coursePerformance[s.course].total++;
        coursePerformance[s.course].sum += s.marks;
        coursePerformance[s.course].students.push(s.name);
    });

    const courseReport = Object.entries(coursePerformance).map(([course, data]) => ({
        course,
        studentCount: data.total,
        averageMarks: (data.sum / data.total).toFixed(2),
        topPerformer: students.filter(s => s.course === course).sort((a, b) => b.marks - a.marks)[0]
    }));

    res.json({
        success: true,
        data: {
            generatedAt: new Date().toISOString(),
            totalStudents: students.length,
            performanceDistribution: performanceRanges,
            coursePerformance: courseReport,
            topStudents: students.sort((a, b) => b.marks - a.marks).slice(0, 5)
        }
    });
});

// POST bulk upload CSV
app.post('/api/import/csv', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    try {
        const fileContent = fs.readFileSync(req.file.path, 'utf8');
        fs.unlinkSync(req.file.path); // Delete temp file

        const results = Papa.parse(fileContent, { header: true, skipEmptyLines: true });
        const currentStudents = loadStudents();
        const imported = [];
        const errors = [];

        results.data.forEach((row, index) => {
            const student = {
                id: parseInt(row.ID || row.id),
                name: row.Name || row.name,
                age: parseInt(row.Age || row.age),
                course: row.Course || row.course,
                marks: parseFloat(row.Marks || row.marks)
            };

            const validationErrors = validateStudent(student);
            if (validationErrors.length > 0) {
                errors.push({ row: index + 2, errors: validationErrors });
                return;
            }

            // Check for duplicate
            if (currentStudents.some(s => s.id === student.id) || imported.some(s => s.id === student.id)) {
                errors.push({ row: index + 2, errors: [`Student ID ${student.id} already exists`] });
                return;
            }

            imported.push(student);
        });

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: `${errors.length} rows failed validation`,
                errors,
                imported: imported.length
            });
        }

        const allStudents = [...currentStudents, ...imported];
        if (saveStudents(allStudents)) {
            res.json({
                success: true,
                message: `${imported.length} students imported successfully`,
                imported: imported.length
            });
        } else {
            res.status(500).json({ success: false, message: 'Failed to save imported data' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error processing file: ' + err.message });
    }
});

// ===================== START SERVER =====================

app.listen(PORT, () => {
    console.log(`\n✅ Student Management System API Server`);
    console.log(`📡 Running on http://localhost:${PORT}`);
    console.log(`🎯 Frontend: http://localhost:${PORT}`);
    console.log(`📚 Database: ${STUDENTS_FILE}\n`);
});
