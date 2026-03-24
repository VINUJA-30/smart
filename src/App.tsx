import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Navigate, 
  useNavigate, 
  useLocation 
} from 'react-router-dom';
import { Toaster } from 'sonner';
import { UserProfile } from './types';

// Components
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import BedManagement from './components/BedManagement';
import PatientManagement from './components/PatientManagement';
import Reports from './components/Reports';

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local storage for session
    const savedProfile = localStorage.getItem('hospital_user');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userProfile: UserProfile) => {
    setProfile(userProfile);
    localStorage.setItem('hospital_user', JSON.stringify(userProfile));
  };

  const handleLogout = () => {
    setProfile(null);
    localStorage.removeItem('hospital_user');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={!profile ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
        
        <Route element={profile ? <Layout profile={profile} onLogout={handleLogout} /> : <Navigate to="/login" />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/beds" element={<BedManagement profile={profile} />} />
          <Route path="/patients" element={<PatientManagement profile={profile} />} />
          <Route path="/reports" element={<Reports profile={profile} />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}
