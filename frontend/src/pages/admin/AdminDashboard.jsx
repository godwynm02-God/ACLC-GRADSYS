import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { Users, BookOpen, GraduationCap, UserCheck, Plus, Edit, Trash2, X, Search, Archive, RefreshCw } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalSubjects: 0,
    totalAdmins: 0
  });
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState(null);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [studentForm, setStudentForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    contactNumber: '',
    address: '',
    studentId: '',
    program: 'BSIT',
    year: 1,
    section: ''
  });
  const [teacherForm, setTeacherForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    contactNumber: '',
    address: '',
    employeeId: '',
    department: ''
  });
  const [subjectForm, setSubjectForm] = useState({
    code: '',
    name: '',
    description: '',
    units: 3,
    program: 'BSIT',
    year: 1,
    semester: '1st',
    teacherId: '',
    schedule: { day: '', startTime: '', endTime: '', room: '' },
    maxStudents: 50
  });
  const [formError, setFormError] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [teacherSearch, setTeacherSearch] = useState('');
  const [subjectSearch, setSubjectSearch] = useState('');
  const [studentFilters, setStudentFilters] = useState({ program: '', year: '', section: '' });
  const [teacherFilters, setTeacherFilters] = useState({ department: '' });
  const [subjectFilters, setSubjectFilters] = useState({ program: '', year: '', semester: '' });
  const [archives, setArchives] = useState([]);
  const [archiveSearch, setArchiveSearch] = useState('');
  const [archiveFilters, setArchiveFilters] = useState({ entityType: '', dateFrom: '', dateTo: '' });

  const filteredStudents = students.filter(student => {
    const matchesSearch = studentSearch === '' || 
      student.studentId?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      student.userId?.firstName?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      student.userId?.lastName?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      student.userId?.email?.toLowerCase().includes(studentSearch.toLowerCase());
    const matchesProgram = studentFilters.program === '' || student.program === studentFilters.program;
    const matchesYear = studentFilters.year === '' || String(student.year) === studentFilters.year;
    const matchesSection = studentFilters.section === '' || student.section?.toLowerCase().includes(studentFilters.section.toLowerCase());
    return matchesSearch && matchesProgram && matchesYear && matchesSection;
  });

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacherSearch === '' || 
      (teacher.employeeId?.toLowerCase().includes(teacherSearch.toLowerCase()) ||
       teacher.teacherId?.toLowerCase().includes(teacherSearch.toLowerCase()) ||
       teacher.userId?.firstName?.toLowerCase().includes(teacherSearch.toLowerCase()) ||
       teacher.userId?.lastName?.toLowerCase().includes(teacherSearch.toLowerCase()) ||
       teacher.userId?.email?.toLowerCase().includes(teacherSearch.toLowerCase()) ||
       teacher.department?.toLowerCase().includes(teacherSearch.toLowerCase()));
    const matchesDepartment = teacherFilters.department === '' || teacher.department === teacherFilters.department;
    return matchesSearch && matchesDepartment;
  });

  const filteredSubjects = subjects.filter(subject => {
    const matchesSearch = subjectSearch === '' || 
      subject.code?.toLowerCase().includes(subjectSearch.toLowerCase()) ||
      subject.name?.toLowerCase().includes(subjectSearch.toLowerCase());
    const matchesProgram = subjectFilters.program === '' || subject.program === subjectFilters.program;
    const matchesYear = subjectFilters.year === '' || String(subject.year) === subjectFilters.year;
    const matchesSemester = subjectFilters.semester === '' || subject.semester === subjectFilters.semester;
    return matchesSearch && matchesProgram && matchesYear && matchesSemester;
  });

   useEffect(() => {
     if (user) {
       fetchData();
     }
   }, [user]);

const fetchData = async () => {
  try {
    const [studentsRes, teachersRes, subjectsRes, archivesRes] = await Promise.all([
      api.get('/students'),
      api.get('/teachers'),
      api.get('/subjects'),
      api.get('/archives')
    ]);

    const students = studentsRes.data;
    const teachers = teachersRes.data;
    const subjects = subjectsRes.data;
    const archives = archivesRes.data;

    setStudents(students);
    setTeachers(teachers);
    setSubjects(subjects);
    setArchives(archives);

    setStats({
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalSubjects: subjects.length,
      totalAdmins: 0
    });
  } catch (error) {
    console.error('Error fetching admin data:', error);
  } finally {
    setLoading(false);
  }
};

const handleRefresh = async () => {
  setLoading(true);
  // Reset filters based on activeTab
  if (activeTab === 'students') {
    setStudentSearch('');
    setStudentFilters({ program: '', year: '', section: '' });
  } else if (activeTab === 'teachers') {
    setTeacherSearch('');
    setTeacherFilters({ department: '' });
  } else if (activeTab === 'subjects') {
    setSubjectSearch('');
    setSubjectFilters({ program: '', year: '', semester: '' });
  }
  fetchData();
};

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      let res;
      if (editingStudentId) {
        res = await api.put(`/students/${editingStudentId}`, studentForm);
        setStudents(students.map(student => 
          student._id === editingStudentId ? res.data : student
        ));
      } else {
        res = await api.post('/students', studentForm);
        setStudents([...students, res.data]);
      }
      setShowStudentModal(false);
      setStudentForm({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        contactNumber: '',
        address: '',
        studentId: '',
        program: 'BSIT',
        year: 1,
        section: ''
      });
      setEditingStudentId(null);
    } catch (err) {
      setFormError(err.response?.data?.message || (editingStudentId ? 'Failed to update student' : 'User already exists'));
    }
  };

  const handleTeacherSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      let res;
      if (editingTeacherId) {
        res = await api.put(`/teachers/${editingTeacherId}`, teacherForm);
        setTeachers(teachers.map(teacher => 
          teacher._id === editingTeacherId ? res.data : teacher
        ));
      } else {
        res = await api.post('/teachers', teacherForm);
        setTeachers([...teachers, res.data]);
      }
      setShowTeacherModal(false);
setTeacherForm({
         email: '',
         password: '',
         firstName: '',
         lastName: '',
         contactNumber: '',
         address: '',
         employeeId: '',
         department: ''
       });
      setEditingTeacherId(null);
    } catch (err) {
      setFormError(err.response?.data?.message || (editingTeacherId ? 'Failed to update teacher' : 'User already exists'));
    }
  };

        const handleSubjectSubmit = async (e) => {
      e.preventDefault();
      setFormError('');
      if (subjectForm.teacherId.trim() === '') {
        setFormError('Teacher is required');
        return;
      }
      try {
        const payload = {
          ...subjectForm,
        };

        let res;
        if (editingSubjectId) {
          res = await api.put(`/subjects/${editingSubjectId}`, payload);
          setSubjects(subjects.map(subject => 
            subject._id === editingSubjectId ? res.data : subject
          ));
        } else {
          res = await api.post('/subjects', payload);
          setSubjects([...subjects, res.data]);
        }

        setShowSubjectModal(false);
        setSubjectForm({
          code: '',
          name: '',
          description: '',
          units: 3,
          program: 'BSIT',
          year: 1,
          semester: '1st',
          teacherId: '',
          schedule: { day: '', startTime: '', endTime: '', room: '' },
          maxStudents: 50
        });
        setEditingSubjectId(null);
      } catch (err) {
        setFormError(err.response?.data?.message || 'Failed to save subject');
      }
    };

  const handleEditClickStudent = (student) => {
    setStudentForm({
      email: student.userId?.email || '',
      password: '',
      firstName: student.userId?.firstName || '',
      lastName: student.userId?.lastName || '',
      contactNumber: student.contactNumber || '',
      address: student.address || '',
      studentId: student.studentId || '',
      program: student.program || 'BSIT',
      year: student.year || 1,
      section: student.section || ''
    });
    setEditingStudentId(student._id);
    setShowStudentModal(true);
  };

   const handleDeleteClickStudent = async (studentId) => {
     if (window.confirm('Are you sure you want to archive this student?')) {
       try {
         const student = students.find(s => s._id === studentId);
         const res = await api.post('/archives', {
           entityType: 'student',
           entityId: student._id,
           data: student
         });
         setStudents(students.filter(s => s._id !== studentId));
         setArchives(prev => [res.data, ...prev]);
       } catch (err) {
         setFormError(err.response?.data?.message || 'Failed to archive student');
       }
     }
   };

  const handleEditClickTeacher = (teacher) => {
    setTeacherForm({
      email: teacher.userId?.email || '',
      password: '',
      firstName: teacher.userId?.firstName || '',
      lastName: teacher.userId?.lastName || '',
      contactNumber: teacher.contactNumber || '',
      address: teacher.address || '',
      employeeId: teacher.employeeId || '',
      department: teacher.department || ''
    });
    setEditingTeacherId(teacher._id);
    setShowTeacherModal(true);
  };

   const handleDeleteClickTeacher = async (teacherId) => {
     if (window.confirm('Are you sure you want to archive this teacher?')) {
       try {
         const teacher = teachers.find(t => t._id === teacherId);
         const res = await api.post('/archives', {
           entityType: 'teacher',
           entityId: teacher._id,
           data: teacher
         });
         setTeachers(teachers.filter(t => t._id !== teacherId));
         setArchives(prev => [res.data, ...prev]);
       } catch (err) {
         setFormError(err.response?.data?.message || 'Failed to archive teacher');
       }
     }
   };

  const handleEditClick = (subject) => {
    setSubjectForm({
      code: subject.code,
      name: subject.name,
      description: subject.description || '',
      units: subject.units,
      program: subject.program,
      year: subject.year,
      semester: subject.semester,
      teacherId: subject.teacherId ? subject.teacherId._id : '',
      schedule: subject.schedule || { day: '', startTime: '', endTime: '', room: '' },
      maxStudents: subject.maxStudents
    });
    setEditingSubjectId(subject._id);
    setShowSubjectModal(true);
  };

   const handleDeleteClick = async (subjectId) => {
     if (window.confirm('Are you sure you want to archive this subject?')) {
       try {
         const subject = subjects.find(s => s._id === subjectId);
         const res = await api.post('/archives', {
           entityType: 'subject',
           entityId: subject._id,
           data: subject
         });
         setSubjects(subjects.filter(s => s._id !== subjectId));
         setArchives(prev => [res.data, ...prev]);
       } catch (err) {
         setFormError(err.response?.data?.message || 'Failed to archive subject');
       }
     }
   };

  const handleRestoreArchive = async (archiveId) => {
    if (window.confirm('Are you sure you want to restore this record?')) {
      try {
        const res = await api.post(`/archives/${archiveId}/restore`);
        setArchives(archives.filter(archive => archive._id !== archiveId));
        if (res.data.program) {
          setStudents([...students, res.data]);
        } else if (res.data.department) {
          setTeachers([...teachers, res.data]);
        } else {
          setSubjects([...subjects, res.data]);
        }
        fetchData();
      } catch (err) {
        setFormError(err.response?.data?.message || 'Failed to restore record');
      }
    }
  };

  const handleDeleteArchive = async (archiveId) => {
    if (window.confirm('Are you sure you want to permanently delete this archived record?')) {
      try {
        await api.delete(`/archives/${archiveId}`);
        setArchives(archives.filter(archive => archive._id !== archiveId));
      } catch (err) {
        setFormError(err.response?.data?.message || 'Failed to delete archive record');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-gray-500">Welcome back, {user?.firstName}!</p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button onClick={() => setActiveTab('overview')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Overview
        </button>
        <button onClick={() => setActiveTab('students')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'students' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Students
        </button>
        <button onClick={() => setActiveTab('teachers')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'teachers' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Teachers
        </button>
<button onClick={() => setActiveTab('subjects')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'subjects' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
           Subjects
         </button>
         <button onClick={() => setActiveTab('archives')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'archives' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
           Archive
         </button>
       </div>

      {activeTab === 'overview' && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Students</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.totalStudents}</p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <UserCheck className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Teachers</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.totalTeachers}</p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <BookOpen className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Subjects</p>
                  <p className="text-2xl font-bold text-gray-800">{stats.totalSubjects}</p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <GraduationCap className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">System Users</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {stats.totalStudents + stats.totalTeachers + stats.totalAdmins}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="card-header flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-800">Recent Students</h2>
                <button onClick={() => setShowStudentModal(true)} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Student
                </button>
              </div>
              <div className="card-body">
                {students.slice(0, 5).length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No students registered</p>
                ) : (
                  <div className="space-y-4">
                    {students.slice(0, 5).map((student) => (
                      <div key={student._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-800">
                            {student.userId?.firstName} {student.userId?.lastName}
                          </p>
                          <p className="text-sm text-gray-500">ID: {student.studentId}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="badge badge-primary">{student.program}</span>
                          <button className="p-1 text-gray-400 hover:text-blue-600" onClick={() => handleEditClickStudent(student)}>
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-800">Recent Teachers</h2>
                <button onClick={() => setShowTeacherModal(true)} className="btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Teacher
                </button>
              </div>
              <div className="card-body">
                {teachers.slice(0, 5).length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No teachers registered</p>
                ) : (
                  <div className="space-y-4">
                    {teachers.slice(0, 5).map((teacher) => (
                      <div key={teacher._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-800">
                            {teacher.userId?.firstName} {teacher.userId?.lastName}
                          </p>
                          <p className="text-sm text-gray-500">ID: {teacher.employeeId || teacher.teacherId}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="badge badge-success">Active</span>
                          <button className="p-1 text-gray-400 hover:text-blue-600" onClick={() => handleEditClickTeacher(teacher)}>
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'students' && (
           <div className="card">
           <div className="card-header flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">All Students</h2>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setShowStudentModal(true)} className="btn-primary flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        Add Student
                      </button>
                      <button onClick={handleRefresh} className="btn-secondary flex items-center gap-2">
                        <RefreshCw className="w-4 h-4" />
                        Refresh
                      </button>
                    </div>
                  </div>
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="input-field pl-10 w-full"
                  />
                </div>
              <div className="flex gap-2">
                <select
                  value={studentFilters.program}
                  onChange={(e) => setStudentFilters({ ...studentFilters, program: e.target.value })}
                  className="input-field"
                >
                  <option value="">All Programs</option>
                  <option value="BSIT">BSIT</option>
                  <option value="BSBA">BSBA</option>
                  <option value="BSA">BSA</option>
                  <option value="BSCRIM">BSCRIM</option>
                  <option value="BSED">BSED</option>
                  <option value="BEED">BEED</option>
                  <option value="AB">AB</option>
                </select>
                <select
                  value={studentFilters.year}
                  onChange={(e) => setStudentFilters({ ...studentFilters, year: e.target.value })}
                  className="input-field"
                >
                  <option value="">All Years</option>
                  <option value={1}>Year 1</option>
                  <option value={2}>Year 2</option>
                  <option value={3}>Year 3</option>
                  <option value={4}>Year 4</option>
                </select>
                <input
                  type="text"
                  placeholder="Section"
                  value={studentFilters.section}
                  onChange={(e) => setStudentFilters({ ...studentFilters, section: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="table-header">Student ID</th>
                  <th className="table-header">Name</th>
                  <th className="table-header">Program</th>
                  <th className="table-header">Year</th>
                  <th className="table-header">Section</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="table-cell font-medium">{student.studentId}</td>
                    <td className="table-cell">
                      {student.userId?.firstName} {student.userId?.lastName}
                    </td>
                    <td className="table-cell">{student.program}</td>
                    <td className="table-cell">{student.year}</td>
                    <td className="table-cell">{student.section}</td>
                    <td className="table-cell">
                      <span className={`badge ${student.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <button className="p-1 text-gray-400 hover:text-blue-600" onClick={() => handleEditClickStudent(student)}>
                          <Edit className="w-4 h-4" />
                        </button>
                         <button className="p-1 text-gray-400 hover:text-orange-500" onClick={() => handleDeleteClickStudent(student._id)}>
                           <Archive className="w-4 h-4" />
                         </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredStudents.length === 0 && (
              <p className="text-center py-8 text-gray-500">No students found matching your criteria</p>
            )}
          </div>
        </div>
      )}

       {activeTab === 'teachers' && (
         <div className="card">
           <div className="card-header flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">All Teachers</h2>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setShowTeacherModal(true)} className="btn-primary flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        Add Teacher
                      </button>
                      <button onClick={handleRefresh} className="btn-secondary flex items-center gap-2">
                        <RefreshCw className="w-4 h-4" />
                        Refresh
                      </button>
                    </div>
                  </div>
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search teachers..."
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                    className="input-field pl-10 w-full"
                  />
                </div>
                <select
                  value={teacherFilters.department}
                  onChange={(e) => setTeacherFilters({ ...teacherFilters, department: e.target.value })}
                  className=""
                >
                <option value="">All Departments</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Business Administration">Business Administration</option>
                <option value="Accountancy">Accountancy</option>
                <option value="Criminal Justice">Criminal Justice</option>
                <option value="Education">Education</option>
                <option value="Liberal Arts">Liberal Arts</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
<thead>
                <tr className="border-b border-gray-200">
                    <th className="table-header">Teacher ID</th>
                    <th className="table-header">Name</th>
                    <th className="table-header">Email</th>
                    <th className="table-header">Department</th>
                    <th className="table-header">Actions</th>
                  </tr>
              </thead>
<tbody>
                {filteredTeachers.map((teacher) => (
                  <tr key={teacher._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="table-cell font-medium">{teacher.employeeId || teacher.teacherId}</td>
                      <td className="table-cell">
                        {teacher.userId?.firstName} {teacher.userId?.lastName}
                      </td>
                      <td className="table-cell">{teacher.userId?.email}</td>
                      <td className="table-cell">{teacher.department || 'N/A'}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <button className="p-1 text-gray-400 hover:text-blue-600" onClick={() => handleEditClickTeacher(teacher)}>
                            <Edit className="w-4 h-4" />
                          </button>
                           <button className="p-1 text-gray-400 hover:text-orange-500" onClick={() => handleDeleteClickTeacher(teacher._id)}>
                             <Archive className="w-4 h-4" />
                           </button>
                        </div>
                      </td>
                   </tr>
                ))}
              </tbody>
            </table>
            {filteredTeachers.length === 0 && (
              <p className="text-center py-8 text-gray-500">No teachers found matching your criteria</p>
            )}
          </div>
        </div>
      )}

       {activeTab === 'subjects' && (
         <div className="card">
           <div className="card-header flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">All Subjects</h2>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setShowSubjectModal(true)} className="btn-primary flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        Add Subject
                      </button>
                      <button onClick={handleRefresh} className="btn-secondary flex items-center gap-2">
                        <RefreshCw className="w-4 h-4" />
                        Refresh
                      </button>
                    </div>
                  </div>
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search subjects..."
                    value={subjectSearch}
                    onChange={(e) => setSubjectSearch(e.target.value)}
                    className="input-field pl-10 w-full"
                  />
                </div>
              <div className="flex gap-2">
                <select
                  value={subjectFilters.program}
                  onChange={(e) => setSubjectFilters({ ...subjectFilters, program: e.target.value })}
                  className="input-field"
                >
                  <option value="">All Programs</option>
                  <option value="BSIT">BSIT</option>
                  <option value="BSBA">BSBA</option>
                  <option value="BSA">BSA</option>
                  <option value="BSCRIM">BSCRIM</option>
                  <option value="BSED">BSED</option>
                  <option value="BEED">BEED</option>
                  <option value="AB">AB</option>
                  <option value="ALL">ALL</option>
                </select>
                <select
                  value={subjectFilters.year}
                  onChange={(e) => setSubjectFilters({ ...subjectFilters, year: e.target.value })}
                  className="input-field"
                >
                  <option value="">All Years</option>
                  <option value={1}>Year 1</option>
                  <option value={2}>Year 2</option>
                  <option value={3}>Year 3</option>
                  <option value={4}>Year 4</option>
                </select>
                <select
                  value={subjectFilters.semester}
                  onChange={(e) => setSubjectFilters({ ...subjectFilters, semester: e.target.value })}
                  className="input-field"
                >
                  <option value="">All Semesters</option>
                  <option value="1st">1st Semester</option>
                  <option value="2nd">2nd Semester</option>
                  <option value="Summer">Summer</option>
                </select>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="table-header">Code</th>
                  <th className="table-header">Name</th>
                  <th className="table-header">Program</th>
                  <th className="table-header">Year</th>
                  <th className="table-header">Semester</th>
                  <th className="table-header">Units</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubjects.map((subject) => (
                  <tr key={subject._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="table-cell font-medium">{subject.code}</td>
                    <td className="table-cell">{subject.name}</td>
                    <td className="table-cell">{subject.program}</td>
                    <td className="table-cell">{subject.year}</td>
                    <td className="table-cell">{subject.semester}</td>
                    <td className="table-cell">{subject.units}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <button className="p-1 text-gray-400 hover:text-blue-600" onClick={() => handleEditClick(subject)}>
                          <Edit className="w-4 h-4" />
                        </button>
                         <button className="p-1 text-gray-400 hover:text-orange-500" onClick={() => handleDeleteClick(subject._id)}>
                           <Archive className="w-4 h-4" />
                         </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
{filteredSubjects.length === 0 && (
               <p className="text-center py-8 text-gray-500">No subjects found matching your criteria</p>
             )}
           </div>
         </div>
       )}

       {activeTab === 'archives' && (
         <div className="card">
           <div className="card-header flex flex-col gap-4">
             <div className="flex justify-between items-center">
               <h2 className="text-lg font-semibold text-gray-800">Archived Records</h2>
             </div>
             <div className="flex flex-col sm:flex-row gap-3">
               <div className="relative flex-1 min-w-0">
                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                 <input
                   type="text"
                   placeholder="Search archived records..."
                   value={archiveSearch}
                   onChange={(e) => setArchiveSearch(e.target.value)}
                   className="input-field pl-10 w-full"
                 />
               </div>
<div className="flex gap-2">
                  <select
                    value={archiveFilters.entityType}
                    onChange={(e) => setArchiveFilters({ ...archiveFilters, entityType: e.target.value })}
                    className="input-field"
                  >
                    <option value="">All Types</option>
                    <option value="student">Students</option>
                    <option value="teacher">Teachers</option>
                    <option value="subject">Subjects</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="table-header">Entity Type</th>
                    <th className="table-header">Archived Data</th>
                    <th className="table-header">Deleted At</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {archives
                    .filter(archive => {
                      const matchesSearch = archiveSearch === '' || 
                        (archive.data.studentId?.toLowerCase().includes(archiveSearch.toLowerCase()) ||
                         archive.data.employeeId?.toLowerCase().includes(archiveSearch.toLowerCase()) ||
                         archive.data.code?.toLowerCase().includes(archiveSearch.toLowerCase()));
                      const matchesType = archiveFilters.entityType === '' || archive.entityType === archiveFilters.entityType;
                      return matchesSearch && matchesType;
                    })
                    .map((archive) => (
                      <tr key={archive._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="table-cell">
                          <span className={`badge ${
                            archive.entityType === 'student' ? 'badge-primary' :
                            archive.entityType === 'teacher' ? 'badge-success' : 'badge-warning'
                          }`}>
                            {archive.entityType.charAt(0).toUpperCase() + archive.entityType.slice(1)}
                          </span>
                        </td>
                        <td className="table-cell">
                          {archive.entityType === 'student' && (
                            <div>
                              <p className="font-medium">{archive.data.userId?.firstName} {archive.data.userId?.lastName}</p>
                              <p className="text-sm text-gray-500">ID: {archive.data.studentId}</p>
                            </div>
                          )}
                          {archive.entityType === 'teacher' && (
                            <div>
                              <p className="font-medium">{archive.data.userId?.firstName} {archive.data.userId?.lastName}</p>
                              <p className="text-sm text-gray-500">ID: {archive.data.employeeId}</p>
                            </div>
                          )}
                          {archive.entityType === 'subject' && (
                            <div>
                              <p className="font-medium">{archive.data.code} - {archive.data.name}</p>
                              <p className="text-sm text-gray-500">{archive.data.program} | Year {archive.data.year}</p>
                            </div>
                          )}
                        </td>
                        <td className="table-cell">
                          {new Date(archive.deletedAt).toLocaleDateString()} {new Date(archive.deletedAt).toLocaleTimeString()}
                        </td>
                        <td className="table-cell">
                          <div className="flex items-center gap-2">
                            <button 
                              className="p-1 text-gray-400 hover:text-green-600" 
                              onClick={() => handleRestoreArchive(archive._id)}
                              title="Restore"
                            >
                              ↺
                            </button>
                            <button 
                              className="p-1 text-gray-400 hover:text-red-600" 
                              onClick={() => handleDeleteArchive(archive._id)}
                              title="Delete Permanently"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {archives.filter(archive => {
                const matchesSearch = archiveSearch === '' || 
                                      (archive.data.studentId?.toLowerCase().includes(archiveSearch.toLowerCase()) ||
                                       archive.data.employeeId?.toLowerCase().includes(archiveSearch.toLowerCase()) ||
                                       archive.data.code?.toLowerCase().includes(archiveSearch.toLowerCase()));
                const matchesType = archiveFilters.entityType === '' || archive.entityType === archiveFilters.entityType;
                return matchesSearch && matchesType;
              }).length === 0 && (
                <p className="text-center py-8 text-gray-500">No archived records found</p>
              )}
            </div>
          </div>
        )}
      {showStudentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingStudentId ? 'Edit Student' : 'Add Student'}</h2>
              <button onClick={() => setShowStudentModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            {formError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                {formError}
              </div>
            )}
            <form onSubmit={handleStudentSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">First Name</label>
                  <input type="text" value={studentForm.firstName} onChange={(e) => setStudentForm({ ...studentForm, firstName: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last Name</label>
                  <input type="text" value={studentForm.lastName} onChange={(e) => setStudentForm({ ...studentForm, lastName: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" value={studentForm.email} onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input type="password" value={studentForm.password} onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })} className="input-field" required minLength={6} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Student ID</label>
                <input type="text" value={studentForm.studentId} onChange={(e) => setStudentForm({ ...studentForm, studentId: e.target.value })} className="input-field" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Program</label>
                  <select value={studentForm.program} onChange={(e) => setStudentForm({ ...studentForm, program: e.target.value })} className="input-field">
                    <option value="BSIT">BSIT</option>
                    <option value="BSBA">BSBA</option>
                    <option value="BSA">BSA</option>
                    <option value="BSCRIM">BSCRIM</option>
                    <option value="BSED">BSED</option>
                    <option value="BEED">BEED</option>
                    <option value="AB">AB</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Year</label>
                  <select value={studentForm.year} onChange={(e) => setStudentForm({ ...studentForm, year: parseInt(e.target.value) })} className="input-field">
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                    <option value={4}>4</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Section</label>
                  <input type="text" value={studentForm.section} onChange={(e) => setStudentForm({ ...studentForm, section: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Contact Number</label>
                  <input type="tel" value={studentForm.contactNumber} onChange={(e) => setStudentForm({ ...studentForm, contactNumber: e.target.value })} className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <input type="text" value={studentForm.address} onChange={(e) => setStudentForm({ ...studentForm, address: e.target.value })} className="input-field" />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={() => setShowStudentModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingStudentId ? 'Update Student' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Teacher Modal */}
      {showTeacherModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingTeacherId ? 'Edit Teacher' : 'Add Teacher'}</h2>
              <button onClick={() => setShowTeacherModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            {formError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                {formError}
              </div>
            )}
            <form onSubmit={handleTeacherSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">First Name</label>
                  <input type="text" value={teacherForm.firstName} onChange={(e) => setTeacherForm({ ...teacherForm, firstName: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last Name</label>
                  <input type="text" value={teacherForm.lastName} onChange={(e) => setTeacherForm({ ...teacherForm, lastName: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" value={teacherForm.email} onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input type="password" value={teacherForm.password} onChange={(e) => setTeacherForm({ ...teacherForm, password: e.target.value })} className="input-field" required minLength={6} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Employee ID</label>
                  <input type="text" value={teacherForm.employeeId} onChange={(e) => setTeacherForm({ ...teacherForm, employeeId: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Department</label>
                  <select value={teacherForm.department} onChange={(e) => setTeacherForm({ ...teacherForm, department: e.target.value })} className="input-field" required>
                    <option value="">Select Department</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Business Administration">Business Administration</option>
                    <option value="Accountancy">Accountancy</option>
                    <option value="Criminal Justice">Criminal Justice</option>
                    <option value="Education">Education</option>
                    <option value="Liberal Arts">Liberal Arts</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Contact Number</label>
                <input type="tel" value={teacherForm.contactNumber} onChange={(e) => setTeacherForm({ ...teacherForm, contactNumber: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <input type="text" value={teacherForm.address} onChange={(e) => setTeacherForm({ ...teacherForm, address: e.target.value })} className="input-field" />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={() => setShowTeacherModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingTeacherId ? 'Update Teacher' : 'Add Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subject Modal */}
      {showSubjectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingSubjectId ? 'Edit Subject' : 'Add Subject'}</h2>
              <button onClick={() => setShowSubjectModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            {formError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                {formError}
              </div>
            )}
            <form onSubmit={handleSubjectSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Subject Code</label>
                  <input type="text" value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value.toUpperCase() })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Subject Name</label>
                  <input type="text" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <input type="text" value={subjectForm.description} onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })} className="input-field" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Units</label>
                  <input type="number" min="1" max="6" value={subjectForm.units} onChange={(e) => setSubjectForm({ ...subjectForm, units: parseInt(e.target.value) })} className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Program</label>
                  <select value={subjectForm.program} onChange={(e) => setSubjectForm({ ...subjectForm, program: e.target.value })} className="input-field">
                    <option value="BSIT">BSIT</option>
                    <option value="BSBA">BSBA</option>
                    <option value="BSA">BSA</option>
                    <option value="BSCRIM">BSCRIM</option>
                    <option value="BSED">BSED</option>
                    <option value="BEED">BEED</option>
                    <option value="AB">AB</option>
                    <option value="ALL">ALL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Year</label>
                  <select value={subjectForm.year} onChange={(e) => setSubjectForm({ ...subjectForm, year: parseInt(e.target.value) })} className="input-field">
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                    <option value={4}>4</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Semester</label>
                  <select value={subjectForm.semester} onChange={(e) => setSubjectForm({ ...subjectForm, semester: e.target.value })} className="input-field">
                    <option value="1st">1st Semester</option>
                    <option value="2nd">2nd Semester</option>
                    <option value="Summer">Summer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Teacher</label>
                  <select value={subjectForm.teacherId} onChange={(e) => setSubjectForm({ ...subjectForm, teacherId: e.target.value })} className="input-field" required>
                    <option value="">Select a teacher</option>
                    {teachers.map(teacher => (
                       <option key={teacher._id} value={teacher._id}>
                         {teacher.employeeId} - {teacher.userId?.firstName} {teacher.userId?.lastName}
                       </option>
                     ))}
                   </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Schedule Day</label>
                  <select value={subjectForm.schedule.day} onChange={(e) => setSubjectForm({ ...subjectForm, schedule: { ...subjectForm.schedule, day: e.target.value } })} className="input-field">
                    <option value="">None</option>
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Start Time</label>
                  <input type="time" value={subjectForm.schedule.startTime} onChange={(e) => setSubjectForm({ ...subjectForm, schedule: { ...subjectForm.schedule, startTime: e.target.value } })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Time</label>
                  <input type="time" value={subjectForm.schedule.endTime} onChange={(e) => setSubjectForm({ ...subjectForm, schedule: { ...subjectForm.schedule, endTime: e.target.value } })} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Room</label>
                  <input type="text" value={subjectForm.schedule.room} onChange={(e) => setSubjectForm({ ...subjectForm, schedule: { ...subjectForm.schedule, room: e.target.value } })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Max Students</label>
                  <input type="number" min="1" value={subjectForm.maxStudents} onChange={(e) => setSubjectForm({ ...subjectForm, maxStudents: parseInt(e.target.value) })} className="input-field" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={() => setShowSubjectModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingSubjectId ? 'Update Subject' : 'Add Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
