import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { BookOpen, Users, Clock, Calendar } from 'lucide-react';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('');

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [subjectsRes, studentsRes] = await Promise.all([
        api.get('/teachers/my-subjects'),
        api.get('/teachers/my-students'),
      ]);
      setSubjects(subjectsRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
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
        <h1 className="text-2xl font-bold text-gray-800">Welcome, {user?.firstName}!</h1>
        <p className="text-gray-500">Teacher Dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Subjects</p>
              <p className="text-2xl font-bold text-gray-800">{subjects.length}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Classes Today</p>
              <p className="text-2xl font-bold text-gray-800">{subjects.filter(s => s.schedule?.day && s.schedule.day.toLowerCase() === new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase()).length}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Avg. Load</p>
              <p className="text-2xl font-bold text-gray-800">{subjects.length > 0 ? Math.round(subjects.reduce((sum, s) => sum + (s.units || 0), 0) / subjects.length) : 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Students</p>
              <p className="text-2xl font-bold text-gray-800">{students.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-800">Record Attendance</h2>
          </div>
          <div className="card-body">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="input-field"
              >
                <option value="">Choose a subject</option>
                {subjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.code} - {subject.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-800">My Subjects</h2>
          </div>
          <div className="card-body">
            {subjects.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No subjects assigned</p>
            ) : (
              <div className="space-y-4">
                {subjects.map((subject) => (
                  <div key={subject._id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-800">{subject.name}</p>
                        <p className="text-sm text-gray-500">{subject.code}</p>
                      </div>
                      <span className="badge badge-primary">{subject.program}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                      <span>{subject.schedule?.day}</span>
                      <span>{subject.schedule?.startTime} - {subject.schedule?.endTime}</span>
                      <span>{subject.schedule?.room}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-800">Recent Students</h2>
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
              </tr>
            </thead>
            <tbody>
              {students.slice(0, 10).map((student) => (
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
