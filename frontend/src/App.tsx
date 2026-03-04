import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PlanetDetail from './pages/PlanetDetail';
import CreatePlanet from './pages/CreatePlanet';
import DiscoverPlanets from './pages/DiscoverPlanets';
import EditPlanet from './pages/EditPlanet';
import AnswerDetail from './pages/AnswerDetail';
import './index.css';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div className="loading-spinner"></div>
      </div>
    );
  }
  
  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/planet/:id"
            element={
              <ProtectedRoute>
                <PlanetDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-planet"
            element={
              <ProtectedRoute>
                <CreatePlanet />
              </ProtectedRoute>
            }
          />
          <Route
            path="/discover-planets"
            element={
              <ProtectedRoute>
                <DiscoverPlanets />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-planet/:id"
            element={
              <ProtectedRoute>
                <EditPlanet />
              </ProtectedRoute>
            }
          />
          <Route
            path="/answer/:id"
            element={
              <ProtectedRoute>
                <AnswerDetail />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
