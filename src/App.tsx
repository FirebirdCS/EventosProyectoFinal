import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import EventsPage from './pages/EventsPage';

function App() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <EventsPage />
      </ProtectedRoute>
    </AuthProvider>
  );
}

export default App;
