import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { BookOpen, Calendar, Award, Clock, TrendingUp, User } from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [grades, setGrades] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

   useEffect(() => {
     if (user) {
       const fetchData = async () => {
         try {
           const [gradesRes, attendanceRes] = await Promise.all([
             api.get('/students/my-grades'),
             api.get('/students/my-attendance'),
           ]);
           setGrades(gradesRes.data);
           setAttendance(attendanceRes.data);
         } catch (error) {
           console.error('Error fetching data:', error);
         } finally {
           setLoading(false);
         }
       };

       fetchData();
     }
   }, [user]);

  const calculateGWA = () => {
    if (grades.length === 0) return 0;
    const totalAverage = grades.reduce((sum, grade) => sum + (parseFloat(grade.average) || 0), 0);
    return (totalAverage / grades.length).toFixed(2);
  };

  const getAttendanceRate = () => {
    if (attendance.length === 0) return 100;
    const present = attendance.filter(a => a.status === 'present').length;
    return ((present / attendance.length) * 100).toFixed(1);
  };

  const recentGrades = grades.slice(0, 5);
  const upcomingClasses = [
    { subject: 'Web Development', time: '8:00 AM - 9:30 AM', day: 'Monday' },
    { subject: 'Database Management', time: '10:00 AM - 11:30 AM', day: 'Tuesday' },
    { subject: 'Software Engineering', time: '1:00 PM - 2:30 PM', day: 'Wednesday' },
  ];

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
        <p className="text-gray-500">Here's your academic overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <Award className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">GWA</p>
              <p className="text-2xl font-bold text-gray-800">{calculateGWA()}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Subjects</p>
              <p className="text-2xl font-bold text-gray-800">{grades.length}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Attendance</p>
              <p className="text-2xl font-bold text-gray-800">{getAttendanceRate()}%</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Present</p>
              <p className="text-2xl font-bold text-gray-800">
                {attendance.filter(a => a.status === 'present').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-800">Recent Grades</h2>
          </div>
          <div className="card-body">
            {recentGrades.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No grades available yet</p>
            ) : (
              <div className="space-y-4">
                {recentGrades.map((grade) => (
                  <div key={grade._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800">
                        {grade.subjectId?.name || 'Unknown Subject'}
                      </p>
                      <p className="text-sm text-gray-500">{grade.subjectId?.code}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary-600">{grade.letterGrade}</p>
                      <p className="text-sm text-gray-500">{grade.average}%</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-800">Upcoming Classes</h2>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {upcomingClasses.map((cls, index) => (
                <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <Calendar className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{cls.subject}</p>
                    <p className="text-sm text-gray-500">{cls.time}</p>
                  </div>
                  <span className="badge badge-primary">{cls.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="text-lg font-semibold text-gray-800">Attendance Summary</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-3xl font-bold text-green-600">
                {attendance.filter(a => a.status === 'present').length}
              </p>
              <p className="text-sm text-green-700">Present</p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-3xl font-bold text-red-600">
                {attendance.filter(a => a.status === 'absent').length}
              </p>
              <p className="text-sm text-red-700">Absent</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-3xl font-bold text-yellow-600">
                {attendance.filter(a => a.status === 'late').length}
              </p>
              <p className="text-sm text-yellow-700">Late</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-3xl font-bold text-blue-600">
                {attendance.filter(a => a.status === 'excused').length}
              </p>
              <p className="text-sm text-blue-700">Excused</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
