import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Auth
import { Login } from '@/pages/auth/Login';

// Dashboard
import { Dashboard } from '@/pages/dashboard/Dashboard';

// Students
import { StudentManagement } from '@/pages/students/StudentManagement';
import { CompletedStudents } from '@/pages/students/CompletedStudents';
import { StudentList } from '@/pages/students/StudentList';
import StudentForm from '@/pages/students/StudentForm';
import { StudentRegistration } from '@/pages/students/StudentRegistration';
import { StudentDetail } from '@/pages/students/StudentDetail';
import { InternalMarksView } from '@/pages/students/InternalMarksView';
import { SemesterMarksView } from '@/pages/students/SemesterMarksView';

// QR
import { QRScanPage } from '@/pages/qr/QRScanPage';

// Marks
import { MarksEntry } from '@/pages/marks/MarksEntry';

// Courses
import CoursesManagement from '@/pages/courses/CoursesManagement';
import { CoursesPage } from '@/pages/courses/CoursesPage';

// Layout
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Layout } from '@/components/layout/Layout';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  {/* Dashboard */}
                  <Route path="/dashboard" element={<Dashboard />} />

                  {/* Students */}
                  <Route path="/students" element={<StudentManagement />} />
                  <Route path="/students/completed" element={<CompletedStudents />} />
                  <Route path="/students/list" element={<StudentList />} />
                  <Route path="/students/register" element={<StudentRegistration />} />
                  <Route path="/students/:id" element={<StudentDetail />} />
                  <Route path="/students/:id/marks/internal" element={<InternalMarksView />} />
                  <Route path="/students/:id/marks/semester" element={<SemesterMarksView />} />
                  <Route path="/students/new" element={<StudentForm />} />
                  <Route path="/students/:id/edit" element={<StudentForm />} />

                  {/* QR Scanner */}
                  <Route path="/qr-scan" element={<QRScanPage />} />

                  {/* Marks */}
                  <Route path="/marks" element={<MarksEntry />} />

                  {/* Courses */}
                  <Route path="/courses" element={<CoursesManagement />} />
                  <Route path="/courses/list" element={<CoursesPage />} />

                  {/* Default redirect */}
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
