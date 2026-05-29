import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { BookOpen, Edit2, Check, X, Plus, Trash2, Search } from 'lucide-react';

const TeacherGrades = () => {
  const [subjects, setSubjects] = useState([]);
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('1st');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [editingGrades, setEditingGrades] = useState({});
  const [addingGrade, setAddingGrade] = useState(false);
  const [newGrade, setNewGrade] = useState({
    studentId: '',
    prelim: '',
    midterm: '',
    final: '',
    remarks: '',
  });
  const [deletingGradeId, setDeletingGradeId] = useState(null);
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subjectsRes, studentsRes] = await Promise.all([
          api.get('/teachers/my-subjects'),
          api.get('/students'),
        ]);
        setSubjects(subjectsRes.data);
        setStudents(studentsRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchGrades = async () => {
      if (!selectedSubject) return;
      try {
        const response = await api.get(`/subjects/${selectedSubject}/grades`, {
          params: { semester: selectedSemester, academicYear: selectedYear },
        });
        setGrades(response.data);
      } catch (error) {
        console.error('Error fetching grades:', error);
      }
    };
    fetchGrades();
  }, [selectedSubject, selectedSemester, selectedYear]);

  const handleGradeChange = (gradeId, field, value) => {
    setEditingGrades({
      ...editingGrades,
      [gradeId]: {
        ...editingGrades[gradeId],
        [field]: value,
      },
    });
  };

  const saveGrade = async (gradeId) => {
    const gradeData = editingGrades[gradeId];
    if (!gradeData) return;

    try {
      const originalGrade = grades.find(g => g._id === gradeId);
      if (!originalGrade) {
        alert('Grade not found');
        return;
      }

      const updateData = {
        prelim: gradeData.prelim !== undefined ? gradeData.prelim : originalGrade.prelim,
        midterm: gradeData.midterm !== undefined ? gradeData.midterm : originalGrade.midterm,
        final: gradeData.final !== undefined ? gradeData.final : originalGrade.final,
        remarks: gradeData.remarks !== undefined ? gradeData.remarks : originalGrade.remarks,
        status: gradeData.status !== undefined ? gradeData.status : originalGrade.status,
      };

      await api.put(`/grades/${gradeId}`, updateData);
      if (selectedSubject) {
        const response = await api.get(`/subjects/${selectedSubject}/grades`, {
          params: { semester: selectedSemester, academicYear: selectedYear },
        });
        setGrades(response.data);
      }
      setEditingGrades({
        ...editingGrades,
        [gradeId]: null,
      });
    } catch (error) {
      console.error('Error saving grade:', error);
      alert('Failed to save grade');
    }
  };

  const handleNewGradeChange = (field, value) => {
    setNewGrade({
      ...newGrade,
      [field]: value,
    });
  };

  const addGrade = async () => {
    if (!newGrade.studentId || !newGrade.prelim || !newGrade.midterm || !newGrade.final) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const teacherRes = await api.get('/teachers/my-profile');
      const teacherId = teacherRes.data._id;

      const gradeData = {
        studentId: newGrade.studentId,
        teacherId,
        subjectId: selectedSubject,
        academicYear: selectedYear,
        semester: selectedSemester,
        prelim: parseFloat(newGrade.prelim),
        midterm: parseFloat(newGrade.midterm),
        final: parseFloat(newGrade.final),
        remarks: newGrade.remarks || '',
      };

      await api.post('/grades', gradeData);
      if (selectedSubject) {
        const response = await api.get(`/subjects/${selectedSubject}/grades`, {
          params: { semester: selectedSemester, academicYear: selectedYear },
        });
        setGrades(response.data);
      }
      setAddingGrade(false);
      setNewGrade({
        studentId: '',
        prelim: '',
        midterm: '',
        final: '',
        remarks: '',
      });
    } catch (error) {
      console.error('Error adding grade:', error);
      alert('Failed to add grade');
    }
  };

  const deleteGrade = async (gradeId) => {
    if (!window.confirm('Are you sure you want to delete this grade?')) {
      return;
    }

    try {
      await api.delete(`/grades/${gradeId}`);
      if (selectedSubject) {
        const response = await api.get(`/subjects/${selectedSubject}/grades`, {
          params: { semester: selectedSemester, academicYear: selectedYear },
        });
        setGrades(response.data);
      }
    } catch (error) {
      console.error('Error deleting grade:', error);
      alert('Failed to delete grade');
    }
  };

  const calculateAverage = (prelim, midterm, final) => {
    const p = parseFloat(prelim);
    const m = parseFloat(midterm);
    const f = parseFloat(final);
    if (!p || !m || !f || isNaN(p) || isNaN(m) || isNaN(f)) {
      return '';
    }
    return ((p + m + f) / 3).toFixed(2);
  };

  const getLetterGrade = (average) => {
    if (!average || average === '' || isNaN(parseFloat(average))) return '';
    const avg = parseFloat(average);
    if (avg >= 95) return 'A';
    if (avg >= 90) return 'B+';
    if (avg >= 85) return 'B';
    if (avg >= 80) return 'C+';
    if (avg >= 75) return 'C';
    if (avg >= 70) return 'D';
    return 'F';
  };

  const filteredGrades = grades.filter(grade => {
    if (!studentSearch) return true;
    const searchLower = studentSearch.toLowerCase();
    return (
      grade.studentId?.studentId?.toLowerCase().includes(searchLower) ||
      grade.studentId?.userId?.firstName?.toLowerCase().includes(searchLower) ||
      grade.studentId?.userId?.lastName?.toLowerCase().includes(searchLower) ||
      grade.studentId?.section?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Grade Management</h1>
          <p className="text-gray-500">Manage student grades for your subjects</p>
        </div>
        <div className="flex items-center gap-4">
          <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="input-field">
            <option value="">Select Subject</option>
            {subjects.map((subject) => (
              <option key={subject._id} value={subject._id}>
                {subject.code} - {subject.name}
              </option>
            ))}
          </select>
          <select value={selectedSemester} onChange={(e) => setSelectedSemester(e.target.value)} className="input-field">
            <option value="1st">1st Semester</option>
            <option value="2nd">2nd Semester</option>
            <option value="Summer">Summer</option>
          </select>
          <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="input-field">
            <option value="2024">2024-2025</option>
            <option value="2023">2023-2024</option>
            <option value="2022">2022-2023</option>
          </select>
        </div>
      </div>

      {selectedSubject && (
        <div className="flex justify-end">
          <button onClick={() => setAddingGrade(!addingGrade)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            {addingGrade ? 'Cancel' : 'Add Grade'}
          </button>
        </div>
      )}

      {/* Add Grade Form */}
      {addingGrade && selectedSubject && (
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-800">Add New Grade</h2>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              <select
                value={newGrade.studentId}
                onChange={(e) => handleNewGradeChange('studentId', e.target.value)}
                className="input-field w-full"
              >
                <option value="">Select Student</option>
                {students
                  .filter(student => !grades.some(g => g.studentId?._id === student._id))
                  .filter(student => {
                    if (!studentSearch) return true;
                    const searchLower = studentSearch.toLowerCase();
                    return (
                      student.studentId?.toLowerCase().includes(searchLower) ||
                      student.userId?.firstName?.toLowerCase().includes(searchLower) ||
                      student.userId?.lastName?.toLowerCase().includes(searchLower) ||
                      student.section?.toLowerCase().includes(searchLower)
                    );
                  })
                  .map((student) => (
                    <option key={student._id} value={student._id}>
                      {student.studentId} - {student.userId?.firstName} {student.userId?.lastName}
                    </option>
                  ))}
              </select>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prelim (0-100)
                  </label>
                  <input type="number" min="0" max="100" value={newGrade.prelim} onChange={(e) => handleNewGradeChange('prelim', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Midterm (0-100)
                  </label>
                  <input type="number" min="0" max="100" value={newGrade.midterm} onChange={(e) => handleNewGradeChange('midterm', e.target.value)} className="input-field" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Final (0-100)
                  </label>
                  <input type="number" min="0" max="100" value={newGrade.final} onChange={(e) => handleNewGradeChange('final', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Remarks
                  </label>
                  <input type="text" value={newGrade.remarks} onChange={(e) => handleNewGradeChange('remarks', e.target.value)} className="input-field" />
                </div>
              </div>

              <div className="flex justify-end">
                <button onClick={addGrade} className="btn-primary">
                  Add Grade
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-800">Student Grades</h2>
            {selectedSubject && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <BookOpen className="w-4 h-4" />
                {subjects.find(s => s._id === selectedSubject)?.name}
              </div>
            )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search students by name, ID, or section..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="input-field pl-10 w-full"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="table-header">Student ID</th>
                <th className="table-header">Name</th>
                <th className="table-header">Section</th>
                <th className="table-header">Prelim</th>
                <th className="table-header">Midterm</th>
                <th className="table-header">Final</th>
                <th className="table-header">Average</th>
                <th className="table-header">Grade</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredGrades.length === 0 ? (
                <tr>
                  <td colSpan="9" className="p-6 text-center text-gray-500">
                    {studentSearch ? 'No students found matching your search' : selectedSubject ? 'No grades found for this subject' : 'Select a subject to view grades'}
                  </td>
                </tr>
              ) : (
                filteredGrades.map((grade) => {
                  const isEditing = editingGrades[grade._id];
                  const prelim = isEditing?.prelim ?? grade?.prelim ?? '';
                  const midterm = isEditing?.midterm ?? grade?.midterm ?? '';
                  const final = isEditing?.final ?? grade?.final ?? '';
                  const average = calculateAverage(prelim, midterm, final);
                  const letterGrade = grade?.letterGrade || getLetterGrade(average);

                  return (
                    <tr key={grade._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="table-cell font-medium">{grade.studentId?.studentId}</td>
                      <td className="table-cell">
                        {grade.studentId?.userId?.firstName} {grade.studentId?.userId?.lastName}
                      </td>
                      <td className="table-cell">{grade.studentId?.section || '-'}</td>
                      <td className="table-cell">
                        <input type="number" min="0" max="100" value={prelim} onChange={(e) => handleGradeChange(grade._id, 'prelim', e.target.value)} className="input-field w-20" placeholder="0-100" />
                      </td>
                      <td className="table-cell">
                        <input type="number" min="0" max="100" value={midterm} onChange={(e) => handleGradeChange(grade._id, 'midterm', e.target.value)} className="input-field w-20" placeholder="0-100" />
                      </td>
                      <td className="table-cell">
                        <input type="number" min="0" max="100" value={final} onChange={(e) => handleGradeChange(grade._id, 'final', e.target.value)} className="input-field w-20" placeholder="0-100" />
                      </td>
                      <td className="table-cell font-medium">{average || '-'}</td>
                      <td className="table-cell">
                        <span className={`badge ${['A', 'B+'].includes(letterGrade) ? 'badge-success' : ['B', 'C+'].includes(letterGrade) ? 'badge-primary' : ['C'].includes(letterGrade) ? 'badge-warning' : letterGrade ? 'badge-danger' : ''}`}>
                          {letterGrade || '-'}
                        </span>
                      </td>
                      <td className="table-cell">
                        {isEditing ? (
                          <div className="flex gap-2">
                            <button onClick={() => saveGrade(grade._id)} className="p-1 text-green-600 hover:bg-green-50 rounded">
                              <Check className="w-5 h-5" />
                            </button>
                            <button onClick={() => setEditingGrades(prev => {
                                const newState = { ...prev };
                                delete newState[grade._id];
                                return newState;
                              })} className="p-1 text-red-600 hover:bg-red-50 rounded">
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button onClick={() => {
                                setEditingGrades({
                                  ...editingGrades,
                                  [grade._id]: {
                                    prelim: grade?.prelim || '',
                                    midterm: grade?.midterm || '',
                                    final: grade?.final || '',
                                    remarks: grade?.remarks || '',
                                    status: grade?.status || '',
                                  }
                                });
                              }} className="p-1 text-primary-600 hover:bg-primary-50 rounded">
                              <Edit2 className="w-5 h-5" />
                            </button>
                            {!deletingGradeId || deletingGradeId !== grade._id ? (
                              <button onClick={() => setDeletingGradeId(grade._id)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                                <Trash2 className="w-5 h-5" />
                              </button>
                            ) : (
                              <div className="flex gap-2">
                                <button onClick={() => deleteGrade(grade._id)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                                  Yes
                                </button>
                                <button onClick={() => setDeletingGradeId(null)} className="p-1 text-gray-600 hover:bg-gray-50 rounded">
                                  No
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TeacherGrades;