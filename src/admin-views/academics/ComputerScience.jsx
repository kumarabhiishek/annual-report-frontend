import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

const ComputerScience = () => {
  const [students, setStudents] = useState([]);
  const [semesterWiseStudents, setSemesterWiseStudents] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    semester: '',
    session: '',
    grades: {}
  });
  const [filterSession, setFilterSession] = useState('');
  const [visibleSemester, setVisibleSemester] = useState(null);
  const [message, setMessage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [toppers, setToppers] = useState([]);
  const [slowLearners, setSlowLearners] = useState([]);

  const subjects = {
    1: ['BT-101 - Engineering Chemistry', 'BT-102 - Mathematics-I', 'BT-104 - Basic Electrical & Electronics Engineering','BT-103 - English for Communication', 'BT-105 - Engineering Graphics'],
    2: ['BT-201 - Engineering Physics', 'BT-202 - Mathematics-II', 'BT-203 - Basic Mechanical Engineering', 'BT-204 - Basic Civil Engineering & Mechanics','BT-205 - Basic Computer Engineering'],
    3: ['ES-301 - Energy & Environmental Engineering', 'CS-302 - Discrete Structure', 'CS-303 - Data Structure', 'CS-304 - Digital Systems','CS-305 - Object Oriented Programming & Methodology'],
    4: ['BT-401 - Mathematics- III', 'CS-402 - Analysis Design of Algorithm', 'CS-403 - Software Engineering', 'CS-404 - Computer Org. & Architecture','CS-405 - Operating Systems'],
    5: ['CS-501 - Theory of Computation', 'CS-502 - Database Management Systems', 'CS-503 - Pattern Recognition', 'CS-504 - Internet and Web Technology'],
    6: ['CS-603 - Compiler Design', 'CS-601 - Machine Learning', 'CS-604 - Project Management', 'CS-602 - Computer Networks'],
    7: ['CS-701 - Artificial Intelligence', 'CS-702 - Cloud Computing', 'CS-703 - Cyber Security', 'CS-704 - Big Data Analytics'],
    8: ['CS-801 - Internet of Things', 'CS-802 - Blockchain Technology', 'CS-803 - Project Work', 'CS-804 - Seminar'],
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (filterSession) {
      for (let i = 1; i <= 8; i++) {
        fetchStudentsBySemester(i);
      }
    }
  }, [filterSession]);

  const fetchStudents = async () => {
    try {
      const res = await axios.get('http://localhost:7070/students');
      setStudents(res.data);
    } catch (err) {
      console.error('Error fetching students:', err);
      showMessage('Failed to load students data', false);
    }
  };

  const fetchStudentsBySemester = async (sem) => {
    if (!filterSession) return;
    try {
      const res = await axios.get(
        `http://localhost:7070/students/semester/${sem}/session/${filterSession}`
      );
      setSemesterWiseStudents(prev => ({ ...prev, [sem]: res.data }));
    } catch (err) {
      console.error(`Error fetching semester ${sem}:`, err);
      showMessage(`Failed to load semester ${sem} data`, false);
    }
  };

  const calculateStudentPercentage = (student) => {
    if (!student.subjects) return 0;
    
    let totalMarks = 0;
    let maxMarks = 0;
    
    Object.values(student.subjects).forEach(marks => {
      const subjectTotal = (marks.mid1 || 0) + (marks.mid2 || 0) + (marks.training || 0) + (marks.final || 0);
      totalMarks += subjectTotal;
      maxMarks += 100;
    });
    
    return maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
  };

  const analyzePerformance = () => {
    if (!filterSession) {
      showMessage('Please select a session first', false);
      return;
    }

    const allStudents = [];
    for (let sem = 1; sem <= 8; sem++) {
      if (semesterWiseStudents[sem]) {
        allStudents.push(...semesterWiseStudents[sem]);
      }
    }

    if (allStudents.length === 0) {
      showMessage('No students found for the selected session', false);
      return;
    }

    const studentsWithPercentage = allStudents.map(student => ({
      ...student,
      percentage: calculateStudentPercentage(student)
    }));

    const sortedStudents = [...studentsWithPercentage].sort((a, b) => b.percentage - a.percentage);
    const top5 = sortedStudents.slice(0, 5);
    const last5 = sortedStudents.slice(-5);

    setToppers(top5);
    setSlowLearners(last5);
    setShowPerformanceModal(true);
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setIsAdding(true);
    
    const newStudent = {
      name: formData.name,
      rollNo: formData.rollNo,
      semester: parseInt(formData.semester),
      session: formData.session,
      subjects: formData.grades,
    };

    try {
      await axios.post('http://localhost:7070/students', newStudent);
      setFilterSession(formData.session);
      setFormData({
        name: '',
        rollNo: '',
        semester: '',
        session: '',
        grades: {}
      });
      showMessage('Student added successfully!', true);
    } catch (err) {
      console.error('Error adding student:', err);
      showMessage('Failed to add student. Please check the form.', false);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteStudent = async (id, semester) => {
    try {
      await axios.delete(`http://localhost:7070/students/${id}`);
      await fetchStudentsBySemester(semester);
      showMessage('Student deleted successfully!', true);
    } catch (err) {
      console.error('Error deleting student:', err);
      showMessage('Error deleting student!', false);
    }
  };

  const handleCSVUpload = async (file) => {
    if (!file) {
      showMessage('Please select a file first!', false);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    setIsUploading(true);

    try {
      const response = await axios.post(
        'http://localhost:7070/students/upload', 
        formData, 
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 10000
        }
      );

      if (response.data.success) {
        const uploadedSession = response.data.session;
        setFilterSession(uploadedSession);
        showMessage(
          `CSV uploaded successfully! ${response.data.count} students added. Session: ${uploadedSession}`,
          true
        );
        
        for (let i = 1; i <= 8; i++) {
          await fetchStudentsBySemester(i);
        }
        setVisibleSemester(1);
      }
    } catch (error) {
      console.error('Upload failed:', error);
      const errorMsg = error.response?.data?.message || 
                      error.message || 
                      'Failed to upload CSV. Please check the file format.';
      showMessage(errorMsg, false);
    } finally {
      setIsUploading(false);
      setSelectedFile(null);
    }
  };

  const downloadTemplate = (sem) => {
    const headers = ['name', 'rollNo', 'semester', 'session'];
    
    subjects[sem].forEach(sub => {
      headers.push(`subjects.${sub}.mid1`);
      headers.push(`subjects.${sub}.mid2`);
      headers.push(`subjects.${sub}.training`);
      headers.push(`subjects.${sub}.final`);
      headers.push(`subjects.${sub}.grade`);
    });
    
    const sampleData = [
      'John Doe', 
      'CS2023001', 
      sem, 
      '2023-2024'
    ];
    
    subjects[sem].forEach(() => {
      sampleData.push('15');
      sampleData.push('15');
      sampleData.push('10');
      sampleData.push('60');
      sampleData.push('B');
    });
    
    const csvContent = [headers.join(','), sampleData.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `semester_${sem}_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const calculateGrade = (total) => {
    if (total >= 90) return "A";
    if (total >= 75) return "B";
    if (total >= 60) return "C";
    if (total >= 40) return "D";
    return "F";
  };

  const prepareChartData = (students) => {
    if (!students || students.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{
          data: [1],
          backgroundColor: ['#CCCCCC'],
        }]
      };
    }

    let passed = 0;
    let failed = 0;
    students.forEach((s) => {
      const isPass = s.subjects 
        ? Object.values(s.subjects).every(marks => {
            const total = (marks.mid1 || 0) + (marks.mid2 || 0) + (marks.training || 0) + (marks.final || 0);
            return total >= 40; 
          }) 
        : false;
      isPass ? passed++ : failed++;
    });

    return {
      labels: ['Passed', 'Failed'],
      datasets: [{
        data: [passed, failed],
        backgroundColor: ['#4CAF50', '#FF6347'],
        hoverOffset: 4,
      }],
    };
  };

  const prepareAnnualChartData = () => {
    const years = [
      { label: '1st Year', semesters: [1, 2] },
      { label: '2nd Year', semesters: [3, 4] },
      { label: '3rd Year', semesters: [5, 6] },
      { label: '4th Year', semesters: [7, 8] }
    ];

    const labels = years.map(year => year.label);
    const passedData = [];
    const failedData = [];

    years.forEach(year => {
      let passed = 0;
      let failed = 0;

      year.semesters.forEach(sem => {
        const students = semesterWiseStudents[sem] || [];
        students.forEach(s => {
          const isPass = s.subjects 
            ? Object.values(s.subjects).every(marks => {
                const total = (marks.mid1 || 0) + (marks.mid2 || 0) + (marks.training || 0) + (marks.final || 0);
                return total >= 40;
              }) 
            : false;
          isPass ? passed++ : failed++;
        });
      });

      passedData.push(passed);
      failedData.push(failed);
    });

    return {
      labels,
      datasets: [
        {
          label: 'Passed',
          data: passedData,
          backgroundColor: '#4CAF50',
        },
        {
          label: 'Failed',
          data: failedData,
          backgroundColor: '#FF6347',
        }
      ]
    };
  };

  const showMessage = (msg, isSuccess) => {
    setMessage({ text: msg, type: isSuccess ? 'success' : 'error' });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      showMessage('Please upload a valid CSV file', false);
      e.target.value = '';
      return;
    }

    setSelectedFile(file);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGradeChange = (subject, marks) => {
    setFormData(prev => ({
      ...prev,
      grades: { ...prev.grades, [subject]: marks }
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-indigo-800 text-white">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-72 h-72 bg-blue-600 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-600 rounded-full filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
      </div>

      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-white/10 backdrop-blur-md border-b border-white/10 shadow-lg">
        <div className="w-full px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-white rounded-xl shadow-lg flex items-center justify-center">
                <span className="text-blue-700 font-bold text-lg">CS</span>
              </div>
              <div>
                <h1 className="text-2xl md:text-4xl font-bold text-white">
                  Department of Computer Science
                </h1>
                <p className="text-sm mt-1 text-blue-200">
                  Student Management System
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => window.history.back()}
                className="bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-lg font-medium transition-all duration-300 backdrop-blur-sm border border-white/20 hover:scale-105"
              >
                Back to Admin
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Toast Message */}
          {message && (
            <div className={`mb-6 p-4 rounded-xl border backdrop-blur-sm ${
              message.type === 'success' 
                ? 'bg-green-500/20 border-green-400/50 text-green-200' 
                : 'bg-red-500/20 border-red-400/50 text-red-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="mr-2">{message.type === 'success' ? '✅' : '❌'}</span>
                  <span>{message.text}</span>
                </div>
                <button onClick={() => setMessage(null)} className="text-lg hover:scale-110">×</button>
              </div>
            </div>
          )}

          {/* Performance Analysis Button */}
          <div className="mb-8 text-center">
            <button 
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              onClick={analyzePerformance}
            >
              <i className="fas fa-chart-line mr-2"></i> View Top Performers & Slow Learners
            </button>
          </div>

          {/* CSV Upload and Manual Form Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* CSV Upload Section */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Upload Students via CSV</h3>
              
              <div className="space-y-4">
                <label className="block bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-center cursor-pointer hover:bg-white/20 transition-all duration-200">
                  {selectedFile ? selectedFile.name : 'Choose CSV File'}
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
                
                <button
                  type="button"
                  className={`w-full py-3 rounded-xl font-semibold transition-all duration-300 ${
                    !selectedFile || isUploading
                      ? 'bg-gray-500 cursor-not-allowed'
                      : 'bg-white text-blue-700 hover:bg-blue-50 hover:shadow-xl transform hover:-translate-y-1'
                  }`}
                  onClick={() => handleCSVUpload(selectedFile)}
                  disabled={!selectedFile || isUploading}
                >
                  {isUploading ? 'Uploading...' : 'Upload CSV'}
                </button>
              </div>

              {/* CSV Templates */}
              <div className="mt-8">
                <h4 className="text-lg font-semibold text-white mb-4 text-center">Download Semester-wise CSV Templates</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[...Array(8)].map((_, i) => {
                    const sem = i + 1;
                    return (
                      <button 
                        type="button" 
                        key={sem} 
                        onClick={() => downloadTemplate(sem)}
                        className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg border border-white/20 transition-all duration-200 hover:scale-105 text-sm"
                      >
                        Sem {sem}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Manual Student Form */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Add Student Manually</h3>
              
              <form onSubmit={handleAddStudent} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    name="name"
                    placeholder="Student Name" 
                    value={formData.name} 
                    onChange={handleInputChange} 
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    required 
                  />
                  <input 
                    type="text" 
                    name="rollNo"
                    placeholder="Roll Number" 
                    value={formData.rollNo} 
                    onChange={handleInputChange} 
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    required 
                  />
                  <select 
                    name="semester"
                    value={formData.semester} 
                    onChange={(e) => {
                      handleInputChange(e);
                      setFormData(prev => ({ ...prev, grades: {} }));
                    }} 
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    required
                  >
                    <option value="" className="text-gray-800">Select Semester</option>
                    {[...Array(8)].map((_, i) => (
                      <option key={i + 1} value={i + 1} className="text-gray-800">Semester {i + 1}</option>
                    ))}
                  </select>
                  <select 
                    name="session"
                    value={formData.session} 
                    onChange={handleInputChange} 
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    required
                  >
                    <option value="" className="text-gray-800">Select Session</option>
                    <option value="2022-2023" className="text-gray-800">2022-2023</option>
                    <option value="2023-2024" className="text-gray-800">2023-2024</option>
                    <option value="2024-2025" className="text-gray-800">2024-2025</option>
                    <option value="2025-2026" className="text-gray-800">2025-2026</option>
                  </select>
                </div>

                {/* Subject Marks */}
                {formData.semester && subjects[formData.semester] && (
                  <div className="mt-6">
                    <h4 className="text-lg font-semibold text-white mb-4">Subject Marks</h4>
                    <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                      {subjects[formData.semester].map((sub) => (
                        <div key={sub} className="bg-white/5 rounded-xl p-4 border border-white/10">
                          <label className="block text-white mb-2 text-sm font-medium">{sub}</label>
                          <div className="grid grid-cols-5 gap-2">
                            <input 
                              type="number"
                              placeholder="Mid1"
                              min="0"
                              max="20"
                              value={formData.grades[sub]?.mid1 || ''}
                              onChange={(e) => handleGradeChange(sub, { 
                                ...formData.grades[sub], 
                                mid1: parseInt(e.target.value) || 0 
                              })}
                              className="bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                              required
                            />
                            <input 
                              type="number"
                              placeholder="Mid2"
                              min="0"
                              max="20"
                              value={formData.grades[sub]?.mid2 || ''}
                              onChange={(e) => handleGradeChange(sub, { 
                                ...formData.grades[sub], 
                                mid2: parseInt(e.target.value) || 0 
                              })}
                              className="bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                              required
                            />
                            <input 
                              type="number"
                              placeholder="Training"
                              min="0"
                              max="10"
                              value={formData.grades[sub]?.training || ''}
                              onChange={(e) => handleGradeChange(sub, { 
                                ...formData.grades[sub], 
                                training: parseInt(e.target.value) || 0 
                              })}
                              className="bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                              required
                            />
                            <input 
                              type="number"
                              placeholder="Final"
                              min="0"
                              max="50"
                              value={formData.grades[sub]?.final || ''}
                              onChange={(e) => {
                                const final = parseInt(e.target.value) || 0;
                                const total = (formData.grades[sub]?.mid1 || 0) + 
                                              (formData.grades[sub]?.mid2 || 0) + 
                                              (formData.grades[sub]?.training || 0) + final;
                                handleGradeChange(sub, { 
                                  ...formData.grades[sub], 
                                  final, 
                                  grade: calculateGrade(total) 
                                });
                              }}
                              className="bg-white/10 border border-white/20 rounded-lg px-2 py-1 text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                              required
                            />
                            <input 
                              type="text"
                              placeholder="Grade"
                              value={formData.grades[sub]?.grade || ''}
                              readOnly
                              className="bg-white/20 border border-white/30 rounded-lg px-2 py-1 text-white text-sm font-mono"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!formData.semester && (
                  <div className="text-center py-8 text-white/70">
                    <span className="text-2xl">📌</span>
                    <p className="mt-2">Select semester to enter marks</p>
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={isAdding}
                  className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
                    isAdding 
                      ? 'bg-gray-500 cursor-not-allowed' 
                      : 'bg-white text-blue-700 hover:bg-blue-50 hover:shadow-xl transform hover:-translate-y-1'
                  }`}
                >
                  {isAdding ? 'Adding...' : 'Add Student'}
                </button>
              </form>
            </div>
          </div>

          {/* Session Filter */}
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl mb-8">
            <h3 className="text-xl font-bold text-white mb-4 text-center">Filter by Session</h3>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <select 
                value={filterSession} 
                onChange={(e) => setFilterSession(e.target.value)}
                className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent min-w-48"
              >
                <option value="" className="text-gray-800">-- Select Session --</option>
                <option value="2022-2023" className="text-gray-800">2022-2023</option>
                <option value="2023-2024" className="text-gray-800">2023-2024</option>
                <option value="2024-2025" className="text-gray-800">2024-2025</option>
                <option value="2025-2026" className="text-gray-800">2025-2026</option>
              </select>
              {filterSession && (
                <p className="text-blue-200 font-semibold">Currently viewing: {filterSession}</p>
              )}
            </div>
          </div>

          {/* Semester Navigation */}
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl mb-8">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Semester-wise Students</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
              {[...Array(8)].map((_, i) => {
                const sem = i + 1;
                return (
                  <button 
                    key={sem} 
                    onClick={() => { 
                      setVisibleSemester(sem); 
                      fetchStudentsBySemester(sem); 
                    }}
                    className={`py-3 rounded-xl font-semibold transition-all duration-300 ${
                      visibleSemester === sem 
                        ? 'bg-white text-blue-700 shadow-lg' 
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    Semester {sem}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Semester Details */}
          {visibleSemester && (
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl mb-8">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">
                Semester {visibleSemester} - Session: {filterSession || 'All'}
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Student List */}
                <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                  <h4 className="text-xl font-semibold text-white mb-4">Student List</h4>
                  <div className="max-h-96 overflow-y-auto">
                    {semesterWiseStudents[visibleSemester]?.length > 0 ? (
                      <table className="w-full text-white">
                        <thead>
                          <tr className="border-b border-white/20">
                            <th className="py-3 px-4 text-left">Name</th>
                            <th className="py-3 px-4 text-left">Roll No</th>
                            <th className="py-3 px-4 text-left">Status</th>
                            <th className="py-3 px-4 text-left">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {semesterWiseStudents[visibleSemester]?.map((s) => {
                            const isPass = s.subjects 
                              ? Object.values(s.subjects).every(marks => {
                                  const total = (marks.mid1 || 0) + (marks.mid2 || 0) + (marks.training || 0) + (marks.final || 0);
                                  return total >= 40;
                                }) 
                              : false;
                            return (
                              <tr key={s.id} className="border-b border-white/10 hover:bg-white/5">
                                <td className="py-3 px-4">{s.name}</td>
                                <td className="py-3 px-4 font-mono">{s.rollNo}</td>
                                <td className={`py-3 px-4 font-semibold ${
                                  isPass ? 'text-green-400' : 'text-red-400'
                                }`}>
                                  {isPass ? 'Pass' : 'Fail'}
                                </td>
                                <td className="py-3 px-4">
                                  <button 
                                    onClick={() => handleDeleteStudent(s.id, visibleSemester)}
                                    className="bg-red-500/20 hover:bg-red-500/30 text-red-200 px-3 py-1 rounded-lg border border-red-400/50 transition-all duration-200 hover:scale-105"
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : (
                      <div className="text-center py-8 text-white/70">
                        No students found for this semester and session.
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Performance Chart */}
                <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                  <h4 className="text-xl font-semibold text-white mb-4">Semester Performance</h4>
                  <div className="h-64 flex items-center justify-center">
                    <Doughnut 
                      data={prepareChartData(semesterWiseStudents[visibleSemester])} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { position: 'bottom' }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Annual Performance */}
          {filterSession && (
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-6 text-center">Annual Performance Overview</h2>
              <div className="h-64">
                <Bar 
                  data={prepareAnnualChartData()} 
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'top' },
                      title: { display: true, text: 'Pass/Fail by Year' }
                    }
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Performance Modal */}
      {showPerformanceModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowPerformanceModal(false)}>
          <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-white/20">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Performance Analysis - Session: {filterSession}</h2>
                <button className="text-white hover:text-gray-300 text-2xl" onClick={() => setShowPerformanceModal(false)}>
                  &times;
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-8">
              {/* Toppers Section */}
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-4">Top 5 Performers</h3>
                {toppers.length > 0 ? (
                  <table className="w-full text-white">
                    <thead>
                      <tr className="border-b border-white/20">
                        <th className="py-3 px-4 text-left">Rank</th>
                        <th className="py-3 px-4 text-left">Name</th>
                        <th className="py-3 px-4 text-left">Roll No</th>
                        <th className="py-3 px-4 text-left">Semester</th>
                        <th className="py-3 px-4 text-left">Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {toppers.map((student, index) => (
                        <tr key={student.id} className="border-b border-white/10 hover:bg-white/5">
                          <td className="py-3 px-4 font-bold">{index + 1}</td>
                          <td className="py-3 px-4">{student.name}</td>
                          <td className="py-3 px-4 font-mono">{student.rollNo}</td>
                          <td className="py-3 px-4">Semester {student.semester}</td>
                          <td className="py-3 px-4 font-bold text-green-400">{student.percentage.toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center py-4 text-white/70">No data available</div>
                )}
              </div>
              
              {/* Slow Learners Section */}
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-semibold text-white mb-4">Students Needing Attention</h3>
                {slowLearners.length > 0 ? (
                  <table className="w-full text-white">
                    <thead>
                      <tr className="border-b border-white/20">
                        <th className="py-3 px-4 text-left">Name</th>
                        <th className="py-3 px-4 text-left">Roll No</th>
                        <th className="py-3 px-4 text-left">Semester</th>
                        <th className="py-3 px-4 text-left">Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {slowLearners.map((student, index) => (
                        <tr key={student.id} className="border-b border-white/10 hover:bg-white/5">
                          <td className="py-3 px-4">{student.name}</td>
                          <td className="py-3 px-4 font-mono">{student.rollNo}</td>
                          <td className="py-3 px-4">Semester {student.semester}</td>
                          <td className="py-3 px-4 font-bold text-red-400">{student.percentage.toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center py-4 text-white/70">No data available</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComputerScience;