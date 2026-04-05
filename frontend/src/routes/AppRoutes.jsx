import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import MainLayout from "../layouts/MainLayout";
import DashboardPage from "../pages/DashboardPage";
import LoginPage from "../pages/LoginPage";
import RecordsPage from "../pages/RecordsPage";
import RegisterPage from "../pages/RegisterPage";
import UsersPage from "../pages/UsersPage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route
            element={
              <ProtectedRoute allowedRoles={["viewer", "analyst", "admin"]} />
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={["analyst", "admin"]} />}
          >
            <Route path="/records" element={<RecordsPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
