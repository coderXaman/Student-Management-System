# Student Management System - Enhanced Version 2.0

A full-stack student management application with a modern web GUI, REST API backend, and advanced features.

## 🎯 Features

### Core CRUD Operations
- ✅ **Add Students** - Add new student records with validation
- ✅ **Update Students** - Edit existing student information
- ✅ **Delete Students** - Remove student records with confirmation
- ✅ **Display Students** - View all students in an interactive table

### Dashboard & Analytics
- 📊 **Real-time Statistics** - Total students, average marks, highest marks
- 📈 **Course Performance Analysis** - View performance breakdown by course
- 🎯 **Performance Distribution** - Excellent/Good/Average/Poor student categories
- 👑 **Top Performers** - Identify top 5 performing students

### Advanced Features
- 📥 **Bulk Import CSV** - Import multiple students from CSV file
- 📤 **CSV Export** - Export all student data to CSV format
- 📋 **Detailed Reports** - Generate comprehensive performance reports
- 🔍 **Search & Filter** - Find students by name, ID, or course
- 📝 **Dynamic Sorting** - Sort by ID, name, or marks

## 🏗️ Architecture

```
Frontend: HTML/CSS/JavaScript (Modern UI with Glassmorphism design)
          ↓
REST API: Node.js/Express (Port 3000)
          ↓
Database: students.txt (CSV format)
```

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)
- Modern web browser

## 🚀 Installation & Setup

### 1. Install Dependencies
```bash
cd d:\manage
npm install
```

This will install:
- `express` - Web framework
- `cors` - Cross-origin resource sharing
- `multer` - File upload handling
- `papaparse` - CSV parsing

### 2. Start the Server
```bash
npm start
```

Expected output:
```
✅ Student Management System API Server
📡 Running on http://localhost:3000
🎯 Frontend: http://localhost:3000
📚 Database: d:\manage\students.txt
```

### 3. Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

## 📚 API Endpoints

### Students Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students |
| GET | `/api/students/:id` | Get single student |
| POST | `/api/students` | Add new student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |

### Analytics & Reporting
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Get dashboard statistics |
| GET | `/api/report/performance` | Generate performance report |

### Data Import/Export
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/export/csv` | Export to CSV file |
| POST | `/api/import/csv` | Import from CSV file |

## 💾 Data Storage

Student data is stored in `students.txt` in CSV format:
```
ID,Name,Age,Course,Marks
101,Alice Smith,20,Physics,95.5
102,Bob Johnson,21,Computer Science,88.25
```

## 🎮 How to Use

### Adding a Student
1. Click **"Add Student"** button
2. Fill in all required fields
3. Click **"Save"** to add the record

### Importing Students
1. Click **"Import"** button
2. Select a CSV file with columns: ID, Name, Age, Course, Marks
3. System validates and imports all records

### Exporting Data
1. Click **"Export"** button
2. CSV file downloads automatically with current date

### Viewing Reports
1. Click **"Report"** button
2. View performance distribution and course analysis
3. See top 5 performing students

### Searching & Filtering
- Use search box to find by name, ID, or course
- Select course from dropdown to filter
- Choose sort option from dropdown

## 🔄 C++ Backend Integration

The C++ backend (`student_management.cpp`) provides:
- File I/O operations
- Data validation logic
- CSV serialization/deserialization

The Node.js API server manages all HTTP requests and file operations, providing a modern web interface while maintaining compatibility with the C++ data format.

## 📊 Validation Rules

- **ID**: Positive integer, must be unique
- **Name**: Non-empty, no commas
- **Age**: Integer between 5-100
- **Course**: Non-empty, no commas
- **Marks**: Decimal between 0.00-100.00

## 🎨 UI Features

- **Dark Theme** with glassmorphism design
- **Real-time Validation** with error messages
- **Toast Notifications** for user feedback
- **Responsive Design** for desktop and tablets
- **Smooth Animations** and transitions

## 🛠️ Development

### Project Structure
```
d:\manage\
├── server.js              # Express.js API server
├── package.json           # Node.js dependencies
├── students.txt           # Student database
├── student_management.cpp # C++ implementation (reference)
├── README.md             # This file
└── frontend/
    ├── index.html        # HTML structure
    ├── app.js            # JavaScript logic
    └── style.css         # Styling
```

### Running in Development Mode
```bash
npm run dev
```

This uses `nodemon` for auto-restart on file changes.

## 🐛 Troubleshooting

### Server won't start
- Check if port 3000 is available
- Ensure Node.js is installed: `node --version`

### Frontend won't load
- Make sure server is running on `http://localhost:3000`
- Clear browser cache
- Check browser console for errors (F12)

### Import CSV fails
- Ensure CSV has proper headers: ID, Name, Age, Course, Marks
- Check data validation rules above
- Export working file to use as template

## 📝 Example CSV Format

```csv
ID,Name,Age,Course,Marks
101,Alice Smith,20,Physics,95.5
102,Bob Johnson,21,Computer Science,88.25
103,Charlie Brown,19,Mathematics,76.8
104,Diana Prince,22,Computer Science,98.4
105,Eve Wilson,20,Biology,92.15
```

## 🔐 Security Notes

- Input validation on both frontend and backend
- XSS protection with HTML escaping
- CORS enabled for local development
- File uploads validated before processing

## 📞 Support

For issues or feature requests, review:
- Browser console (F12) for error messages
- Network tab to check API responses
- Server console for backend logs

## 📄 License

This is a student management project.

---

**Version**: 2.0  
**Last Updated**: June 2026  
**Status**: ✅ Production Ready
