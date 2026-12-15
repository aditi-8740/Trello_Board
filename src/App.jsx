import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Signup from "./pages/Signup";
import Login from "./pages/Login";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if(loading) {
    return <p>Loading...</p>;
  }

  if(user) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  const { user, signOut } = useAuth();
  return (
    <Routes>
      <Route path="/signup" element={
        <PublicRoute>
        <Signup />
          </PublicRoute>
        } />
      <Route path="/login" element={
        <PublicRoute>
        <Login />
        </PublicRoute>
    } />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <div>
              <h1>TaskFlow Dashboard</h1>
              <p>Welcome, {user?.email}</p>
              <button onClick={signOut}>Logout</button>
            </div>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
