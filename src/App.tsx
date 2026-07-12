import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Dashboard } from './pages/Dashboard';
import { CollectionForm } from './pages/Collection';
import { Receipt } from './pages/Receipt';
import { Expenses } from './pages/Expenses';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Users } from './pages/Users';
import { Superadmin } from './pages/Superadmin';
import { Settings } from './pages/Settings';
import { CMS } from './pages/CMS';
import { GalleryManager } from './pages/GalleryManager';
import { PublicLayout } from './components/PublicLayout';
import { AboutUs } from './pages/Public/AboutUs';
import { PublicGallery } from './pages/Public/PublicGallery';
import { useTheme } from './lib/useTheme';

import { AuthProvider } from './context/AuthContext';

function App() {
  // Initialize theme globally so it applies to all routes (Login, Public, Dashboard)
  useTheme();
  
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Superadmin specific route */}
        <Route path="/superadmin" element={<Superadmin />} />

        {/* Routes wrapped in Layout */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          
          {/* Dashboard available dynamically */}
          <Route element={<ProtectedRoute module="viewDashboard" />}>
            <Route index element={<Dashboard />} />
          </Route>

          <Route element={<ProtectedRoute module="viewExpenses" />}>
            <Route path="expenses" element={<Expenses />} />
          </Route>
          
          {/* Collection available to everyone (Admin, Treasurer, Volunteer) */}
          <Route path="collection" element={<CollectionForm />} />
          
          {/* Admin only routes */}
          <Route element={<ProtectedRoute module="Admin" />}>
            <Route path="users" element={<Users />} />
            <Route path="cms" element={<CMS />} />
            <Route path="gallery-manager" element={<GalleryManager />} />
            <Route path="settings" element={<Settings />} />
          </Route>

        </Route>
        
        {/* Receipt view is outside main layout for clean printing, but protected */}
        <Route path="/receipt/:id" element={<ProtectedRoute><Receipt /></ProtectedRoute>} />
        
        {/* Public Pages */}
        <Route path="/public/:companyId" element={<PublicLayout />}>
          <Route index element={<AboutUs />} />
          <Route path="gallery" element={<PublicGallery />} />
        </Route>
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
