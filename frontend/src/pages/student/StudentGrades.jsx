import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Award, BookOpen, TrendingUp } from 'lucide-react';

const StudentGrades = () => {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');

  useEffect(() => {
    const fetchGrades = async () => {
      try {
        const response = await api.get('/students/my-grades');
        setGrades(response.data);
      } catch (error) {
        console.error('Error fetching grades:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGrades();
  }, []);

  const filteredGrades = grades.filter(grade => {
    if (selectedSemester !== 'all' && grade.semester !== selectedSemester) return false;
    if (selectedYear !== 'all' && grade.academicYear !== selectedYear) return false;
    return true;
  });

  const calculateGWA = () => {
    if (filteredGrades.length === 0) return 0;
    const totalAverage = filteredGrades.reduce((sum, grade) => sum + (parseFloat(grade.average) || 0), 0);
    return (totalAverage / filteredGrades.length).toFixed(2);
  };

  const getLetterGradeColor = (letter) => {
    if (['A', 'B+'].includes(letter)) return 'text-green-600 bg-green-50';
    if (['B', 'C+'].includes(letter)) return 'text-blue-600 bg-blue-50';
    if (['C'].includes(letter)) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Grades</h1>
          <p className="text-gray-500">View your academic performance</p>
        </div>
        <div className="flex gap-4">
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="input-field w-40"
          >
            <option value="all">All Semesters</option>
            <option value="1st">1st Semester</option>
            <option value="2nd">2nd Semester</option>
            <option value="Summer">Summer</option>
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="input-field w-40"
          >
            <option value="all">All Years</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <Award className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Current GWA</p>
              <p className="text-3xl font-bold text-gray-800">{calculateGWA()}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Subjects</p>
              <p className="text-3xl font-bold text-gray-800">{filteredGrades.length}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Passed</p>
              <p className="text-3xl font-bold text-gray-800">
                {filteredGrades.filter(g => ['A', 'B+', 'B', 'C+', 'C'].includes(g.letterGrade)).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-800">Grade Details</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="table-header">Subject</th>
                <th className="table-header">Code</th>
                <th className="table-header">Units</th>
                <th className="table-header">Prelim</th>
                <th className="table-header">Midterm</th>
                <th className="table-header">Final</th>
                <th className="table-header">Average</th>
                <th className="table-header">Grade</th>
                <th className="table-header">Semester</th>
                <th className="table-header">AY</th>
              </tr>
            </thead>
            <tbody>
              {filteredGrades.length === 0 ? (
                <tr>
                  <td colSpan={10} className="table-cell text-center py-8 text-gray-500">
                    No grades found
                  </td>
                </tr>
              ) : (
                filteredGrades.map((grade) => (
                  <tr key={grade._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="table-cell font-medium">{grade.subjectId?.name}</td>
                    <td className="table-cell">{grade.subjectId?.code}</td>
                    <td className="table-cell">{grade.subjectId?.units}</td>
                    <td className="table-cell">{grade.prelim || '-'}</td>
                    <td className="table-cell">{grade.midterm || '-'}</td>
                    <td className="table-cell">{grade.final || '-'}</td>
                    <td className="table-cell font-medium">{grade.average || '-'}</td>
                    <td className="table-cell">
                      {grade.letterGrade && (
                        <span className={`badge ${getLetterGradeColor(grade.letterGrade)}`}>
                          {grade.letterGrade}
                        </span>
                      )}
                    </td>
                    <td className="table-cell">{grade.semester}</td>
                    <td className="table-cell">{grade.academicYear}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentGrades;
