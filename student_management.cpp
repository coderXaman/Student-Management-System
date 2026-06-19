#include <iostream>
#include <fstream>
#include <sstream>
#include <vector>
#include <string>
#include <iomanip>
#include <limits>

// Helper utility to trim whitespace from both ends of a string
std::string trim(const std::string& str) {
    size_t first = str.find_first_not_of(" \t\r\n");
    if (first == std::string::npos) return "";
    size_t last = str.find_last_not_of(" \t\r\n");
    return str.substr(first, (last - first + 1));
}

// Validation helper: get a valid integer within a given range
int getValidInteger(const std::string& prompt, int minVal = std::numeric_limits<int>::min(), int maxVal = std::numeric_limits<int>::max()) {
    int val;
    while (true) {
        std::cout << prompt;
        if (std::cin >> val) {
            std::string extra;
            std::getline(std::cin, extra); // Read remainder of the line
            extra = trim(extra);
            if (!extra.empty()) {
                std::cout << "[ERROR] Invalid input. Please enter a pure integer.\n";
                continue;
            }
            if (val >= minVal && val <= maxVal) {
                return val;
            } else {
                std::cout << "[ERROR] Value must be between " << minVal << " and " << maxVal << ".\n";
            }
        } else {
            std::cout << "[ERROR] Invalid numeric input. Please try again.\n";
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
        }
    }
}

// Validation helper: get a valid double within a given range
double getValidDouble(const std::string& prompt, double minVal = 0.0, double maxVal = 100.0) {
    double val;
    while (true) {
        std::cout << prompt;
        if (std::cin >> val) {
            std::string extra;
            std::getline(std::cin, extra); // Read remainder of the line
            extra = trim(extra);
            if (!extra.empty()) {
                std::cout << "[ERROR] Invalid input. Please enter a pure decimal number.\n";
                continue;
            }
            if (val >= minVal && val <= maxVal) {
                return val;
            } else {
                std::cout << "[ERROR] Value must be between " << minVal << " and " << maxVal << ".\n";
            }
        } else {
            std::cout << "[ERROR] Invalid numeric input. Please try again.\n";
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
        }
    }
}

// Validation helper: get a valid non-empty string that does not contain commas
std::string getValidString(const std::string& prompt, bool rejectCommas = true) {
    std::string val;
    while (true) {
        std::cout << prompt;
        std::getline(std::cin, val);
        val = trim(val);
        if (val.empty()) {
            std::cout << "[ERROR] Input cannot be empty or just whitespace.\n";
            continue;
        }
        if (rejectCommas && val.find(',') != std::string::npos) {
            std::cout << "[ERROR] Input cannot contain commas (',') as they are used as database delimiters.\n";
            continue;
        }
        return val;
    }
}

// Class representing a Student
class Student {
private:
    int id;
    std::string name;
    int age;
    std::string course;
    double marks;

public:
    // Constructors
    Student() : id(0), name(""), age(0), course(""), marks(0.0) {}
    Student(int id, const std::string& name, int age, const std::string& course, double marks)
        : id(id), name(name), age(age), course(course), marks(marks) {}

    // Getters
    int getId() const { return id; }
    std::string getName() const { return name; }
    int getAge() const { return age; }
    std::string getCourse() const { return course; }
    double getMarks() const { return marks; }

    // Setters
    void setName(const std::string& name) { this->name = name; }
    void setAge(int age) { this->age = age; }
    void setCourse(const std::string& course) { this->course = course; }
    void setMarks(double marks) { this->marks = marks; }

    // Convert Student object to comma-delimited string for file storage
    std::string serialize() const {
        return std::to_string(id) + "," + name + "," + std::to_string(age) + "," + course + "," + std::to_string(marks);
    }

    // Populate Student object from a comma-delimited string
    static Student deserialize(const std::string& line, bool& success) {
        success = false;
        std::stringstream ss(line);
        std::string idStr, name, ageStr, course, marksStr;

        if (std::getline(ss, idStr, ',') &&
            std::getline(ss, name, ',') &&
            std::getline(ss, ageStr, ',') &&
            std::getline(ss, course, ',') &&
            std::getline(ss, marksStr)) {
            
            try {
                int id = std::stoi(trim(idStr));
                int age = std::stoi(trim(ageStr));
                double marks = std::stod(trim(marksStr));
                success = true;
                return Student(id, trim(name), age, trim(course), marks);
            } catch (...) {
                // Parsing failure
            }
        }
        return Student();
    }

    // Display formatted row of student details
    void displayRow() const {
        std::cout << "│ " << std::left << std::setw(10) << id 
                  << "│ " << std::left << std::setw(25) << name 
                  << "│ " << std::left << std::setw(6) << age 
                  << "│ " << std::left << std::setw(20) << course 
                  << "│ " << std::left << std::setw(8) << std::fixed << std::setprecision(2) << marks << "│\n";
    }
};

// Class managing file operations and CRUD features
class StudentManager {
private:
    std::string filename;

    // Load all student records from the database file
    std::vector<Student> loadAllStudents() const {
        std::vector<Student> students;
        std::ifstream file(filename);
        if (!file.is_open()) {
            // File might not exist yet, return an empty vector
            return students;
        }

        std::string line;
        while (std::getline(file, line)) {
            line = trim(line);
            if (line.empty()) continue;
            bool success = false;
            Student s = Student::deserialize(line, success);
            if (success) {
                students.push_back(s);
            }
        }
        file.close();
        return students;
    }

    // Save all student records back to the database file (overwriting)
    bool saveAllStudents(const std::vector<Student>& students) const {
        std::ofstream file(filename, std::ios::trunc);
        if (!file.is_open()) {
            return false;
        }
        for (const auto& s : students) {
            file << s.serialize() << "\n";
        }
        file.close();
        return true;
    }

    // Check if a Student ID already exists in the vector
    bool idExists(int id, const std::vector<Student>& students) const {
        for (const auto& s : students) {
            if (s.getId() == id) {
                return true;
            }
        }
        return false;
    }

public:
    StudentManager(const std::string& file) : filename(file) {}

    // Add a new student record
    void addStudent() {
        std::cout << "\n=================== ADD NEW STUDENT ===================\n";
        std::vector<Student> students = loadAllStudents();

        int id = getValidInteger("Enter Student ID (positive integer): ", 1, 999999);
        if (idExists(id, students)) {
            std::cout << "\n[ERROR] A student with ID " << id << " already exists!\n";
            return;
        }

        std::string name = getValidString("Enter Student Name: ");
        int age = getValidInteger("Enter Student Age (5 - 100): ", 5, 100);
        std::string course = getValidString("Enter Student Course: ");
        double marks = getValidDouble("Enter Student Marks (0.0 - 100.0): ", 0.0, 100.0);

        Student newStudent(id, name, age, course, marks);
        students.push_back(newStudent);

        if (saveAllStudents(students)) {
            std::cout << "\n[SUCCESS] Student record added successfully!\n";
        } else {
            std::cout << "\n[ERROR] Failed to save student record to file.\n";
        }
    }

    // Display all student records in a table
    void displayAllStudents() const {
        std::cout << "\n================= ALL STUDENT RECORDS =================\n";
        std::vector<Student> students = loadAllStudents();

        if (students.empty()) {
            std::cout << "No student records found in the database.\n";
            return;
        }

        // Table Header
        std::cout << "┌──────────┬─────────────────────────┬──────┬────────────────────┬──────────┐\n";
        std::cout << "│ ID       │ Name                    │ Age  │ Course             │ Marks    │\n";
        std::cout << "├──────────┼─────────────────────────┼──────┼────────────────────┼──────────┤\n";

        for (const auto& s : students) {
            s.displayRow();
        }

        std::cout << "└──────────┴─────────────────────────┴──────┴────────────────────┴──────────┘\n";
        std::cout << "Total records: " << students.size() << "\n";
    }

    // Search for a student by ID
    void searchStudent() const {
        std::cout << "\n=================== SEARCH STUDENT ====================\n";
        int id = getValidInteger("Enter Student ID to search: ", 1, 999999);

        std::vector<Student> students = loadAllStudents();
        bool found = false;

        for (const auto& s : students) {
            if (s.getId() == id) {
                std::cout << "\n[SUCCESS] Student found!\n";
                std::cout << "┌──────────┬─────────────────────────┬──────┬────────────────────┬──────────┐\n";
                std::cout << "│ ID       │ Name                    │ Age  │ Course             │ Marks    │\n";
                std::cout << "├──────────┼─────────────────────────┼──────┼────────────────────┼──────────┤\n";
                s.displayRow();
                std::cout << "└──────────┴─────────────────────────┴──────┴────────────────────┴──────────┘\n";
                found = true;
                break;
            }
        }

        if (!found) {
            std::cout << "\n[ERROR] Student with ID " << id << " not found.\n";
        }
    }

    // Update an existing student's details
    void updateStudent() {
        std::cout << "\n=================== UPDATE STUDENT ====================\n";
        int id = getValidInteger("Enter Student ID to update: ", 1, 999999);

        std::vector<Student> students = loadAllStudents();
        bool found = false;

        for (auto& s : students) {
            if (s.getId() == id) {
                found = true;
                std::cout << "\n--- Current Details ---\n";
                std::cout << "Name:   " << s.getName() << "\n";
                std::cout << "Age:    " << s.getAge() << "\n";
                std::cout << "Course: " << s.getCourse() << "\n";
                std::cout << "Marks:  " << s.getMarks() << "\n";
                std::cout << "-----------------------\n";
                std::cout << "Enter new details (or press Enter to keep current values):\n";

                // 1. Update Name
                std::cout << "Enter new name (current: " << s.getName() << "): ";
                std::string nameInput;
                std::getline(std::cin, nameInput);
                nameInput = trim(nameInput);
                if (!nameInput.empty()) {
                    if (nameInput.find(',') != std::string::npos) {
                        std::cout << "[WARNING] Name cannot contain commas. Keeping current name.\n";
                    } else {
                        s.setName(nameInput);
                    }
                }

                // 2. Update Age
                while (true) {
                    std::cout << "Enter new age (current: " << s.getAge() << "): ";
                    std::string ageInput;
                    std::getline(std::cin, ageInput);
                    ageInput = trim(ageInput);
                    if (ageInput.empty()) {
                        break; // Keep current
                    }
                    try {
                        size_t processed;
                        int newAge = std::stoi(ageInput, &processed);
                        if (processed == ageInput.length() && newAge >= 5 && newAge <= 100) {
                            s.setAge(newAge);
                            break;
                        } else {
                            std::cout << "[ERROR] Age must be an integer between 5 and 100.\n";
                        }
                    } catch (...) {
                        std::cout << "[ERROR] Invalid numeric input. Please enter a valid age.\n";
                    }
                }

                // 3. Update Course
                std::cout << "Enter new course (current: " << s.getCourse() << "): ";
                std::string courseInput;
                std::getline(std::cin, courseInput);
                courseInput = trim(courseInput);
                if (!courseInput.empty()) {
                    if (courseInput.find(',') != std::string::npos) {
                        std::cout << "[WARNING] Course cannot contain commas. Keeping current course.\n";
                    } else {
                        s.setCourse(courseInput);
                    }
                }

                // 4. Update Marks
                while (true) {
                    std::cout << "Enter new marks (current: " << s.getMarks() << "): ";
                    std::string marksInput;
                    std::getline(std::cin, marksInput);
                    marksInput = trim(marksInput);
                    if (marksInput.empty()) {
                        break; // Keep current
                    }
                    try {
                        size_t processed;
                        double newMarks = std::stod(marksInput, &processed);
                        if (processed == marksInput.length() && newMarks >= 0.0 && newMarks <= 100.0) {
                            s.setMarks(newMarks);
                            break;
                        } else {
                            std::cout << "[ERROR] Marks must be between 0.0 and 100.0.\n";
                        }
                    } catch (...) {
                        std::cout << "[ERROR] Invalid numeric input. Please enter valid marks.\n";
                    }
                }
                break;
            }
        }

        if (!found) {
            std::cout << "\n[ERROR] Student with ID " << id << " not found.\n";
            return;
        }

        if (saveAllStudents(students)) {
            std::cout << "\n[SUCCESS] Student record updated successfully!\n";
        } else {
            std::cout << "\n[ERROR] Failed to save updated records to file.\n";
        }
    }

    // Delete an existing student record
    void deleteStudent() {
        std::cout << "\n=================== DELETE STUDENT ===================\n";
        int id = getValidInteger("Enter Student ID to delete: ", 1, 999999);

        std::vector<Student> students = loadAllStudents();
        auto it = students.end();
        for (auto i = students.begin(); i != students.end(); ++i) {
            if (i->getId() == id) {
                it = i;
                break;
            }
        }

        if (it == students.end()) {
            std::cout << "\n[ERROR] Student with ID " << id << " not found.\n";
            return;
        }

        std::cout << "\n--- Student Found ---\n";
        std::cout << "ID:     " << it->getId() << "\n";
        std::cout << "Name:   " << it->getName() << "\n";
        std::cout << "Course: " << it->getCourse() << "\n";
        std::cout << "---------------------\n";
        
        std::string confirm = getValidString("Are you sure you want to delete this record? (Y/N): ");
        if (confirm == "Y" || confirm == "y") {
            students.erase(it);
            if (saveAllStudents(students)) {
                std::cout << "\n[SUCCESS] Student record deleted successfully!\n";
            } else {
                std::cout << "\n[ERROR] Failed to save records after deletion.\n";
            }
        } else {
            std::cout << "\n[INFO] Deletion cancelled.\n";
        }
    }
};

int main() {
    StudentManager manager("students.txt");
    int choice = 0;

    do {
        std::cout << "\n=======================================================\n";
        std::cout << "        STUDENT MANAGEMENT SYSTEM (C++ & OOP)          \n";
        std::cout << "=======================================================\n";
        std::cout << "1. Add Student Record\n";
        std::cout << "2. Display All Student Records\n";
        std::cout << "3. Search Student Record\n";
        std::cout << "4. Update Student Record\n";
        std::cout << "5. Delete Student Record\n";
        std::cout << "6. Exit\n";
        std::cout << "=======================================================\n";
        
        choice = getValidInteger("Enter your choice (1-6): ", 1, 6);

        switch (choice) {
            case 1:
                manager.addStudent();
                break;
            case 2:
                manager.displayAllStudents();
                break;
            case 3:
                manager.searchStudent();
                break;
            case 4:
                manager.updateStudent();
                break;
            case 5:
                manager.deleteStudent();
                break;
            case 6:
                std::cout << "\nThank you for using Student Management System. Exiting...\n";
                break;
            default:
                std::cout << "\n[ERROR] Invalid choice. Please select between 1 and 6.\n";
                break;
        }

    } while (choice != 6);

    return 0;
}
