import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RegisterNew from "./pages/RegisterNew";
import RegisterTemp from "./pages/RegisterTemp";
import Dashboard from "./pages/Dashboard";
import BooksPage from "./pages/BooksPage";
import BorrowPage from "./pages/BorrowPage";
import CategoriesPage from "./pages/CategoriesPage";
import UsersPage from "./pages/UsersPage";
import ProfilePage from "./pages/ProfilePage";
import { AuthProvider, useAuth } from "./context/AuthContext";

function LoadingScreen() {
  return (
    <div style={{ 
      display: "flex", 
      justifyContent: "center", 
      alignItems: "center", 
      height: "100vh",
      background: "#f5f5f5"
    }}>
      <div style={{ 
        padding: "20px 40px", 
        background: "white", 
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        fontSize: "18px",
        color: "#333"
      }}>
        Loading...
      </div>
    </div>
  );
}

function NotAuthenticated() {
  const navigate = useNavigate();
  return (
    <div style={{ 
      display: "flex", 
      flexDirection: "column",
      justifyContent: "center", 
      alignItems: "center", 
      height: "100vh",
      background: "#f5f5f5"
    }}>
      <div style={{ 
        padding: "30px 50px", 
        background: "white", 
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        textAlign: "center"
      }}>
        <h2 style={{ fontSize: "24px", color: "#dc2626", marginBottom: "10px" }}>Not authenticated</h2>
        <p style={{ color: "#666", marginBottom: "20px" }}>Please log in to access this page.</p>
        <button 
          onClick={() => navigate("/")}
          style={{
            padding: "10px 20px",
            background: "#f59e0b",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "16px"
          }}
        >
          Go to Login
        </button>
      </div>
    </div>
  );
}

function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{ 
      display: "flex", 
      flexDirection: "column",
      justifyContent: "center", 
      alignItems: "center", 
      height: "100vh",
      background: "#f5f5f5"
    }}>
      <div style={{ 
        padding: "30px 50px", 
        background: "white", 
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        textAlign: "center"
      }}>
        <h2 style={{ fontSize: "32px", color: "#333", marginBottom: "10px" }}>404</h2>
        <p style={{ color: "#666", marginBottom: "20px" }}>Page not found</p>
        <button 
          onClick={() => navigate("/dashboard")}
          style={{
            padding: "10px 20px",
            background: "#f59e0b",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "16px"
          }}
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  if (!user) {
    return <NotAuthenticated />;
  }
  
  return children;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  if (!user) {
    return <NotAuthenticated />;
  }
  
  if (user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/register-new" element={<RegisterNew />} />
          <Route path="/register-temp" element={<RegisterTemp />} />
          <Route
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/books" 
            element={
              <ProtectedRoute>
                <BooksPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/borrow" 
            element={
              <ProtectedRoute>
                <BorrowPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/categories" 
            element={
              <ProtectedRoute>
                <CategoriesPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/users" 
            element={
              <AdminRoute>
                <UsersPage />
              </AdminRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } 
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;


