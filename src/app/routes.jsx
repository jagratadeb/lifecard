import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import DashboardPage from "../pages/DashboardPage"
import RequireAuth from "../components/RequireAuth";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import ConsentPage from "../pages/ConsentPage";

function PublicHome() {
  return <Navigate to="/login" replace />;
}

function PublicProfilePage() {
  return <div>Public profile placeholder</div>;
}

function NotFoundPage() {
  return <h2>404 - Page not found</h2>;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PublicHome />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage/>}/>
      <Route path="/consent" element={<ConsentPage/>}/>
      <Route path="/e/:token" element={<PublicProfilePage />} />


      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardPage />
          </RequireAuth>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}