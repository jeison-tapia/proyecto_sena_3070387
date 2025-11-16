import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Categories from "./pages/Categories";
import Products from "./pages/Products";
import Users from "./pages/Users";
import DashboardLayout from "./components/layout/DashboardLayout";

// 🔒 RUTA PROTEGIDA
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// 🔓 RUTA PÚBLICA
function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta pública */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          {/* Rutas protegidas */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />

            {/* Categorías */}
            <Route path="categorias" element={<Categories />} />

            {/* Productos */}
            <Route path="productos" element={<Products />} />

            {/* Asesorías */}
            <Route
              path="asesorias"
              element={
                <div className="text-center py-12">
                  <h2 className="text-2xl font-bold text-gray-900">Asesorías Tecnológicas</h2>
                  <p className="text-gray-600 mt-2">Módulo en desarrollo - Gestión de asesorías y consultorías</p>
                </div>
              }
            />

            {/* Servicios */}
            <Route
              path="servicios"
              element={
                <div className="text-center py-12">
                  <h2 className="text-2xl font-bold text-gray-900">Servicios Tecnológicos</h2>
                  <p className="text-gray-600 mt-2">Módulo en desarrollo - Gestión de servicios técnicos</p>
                </div>
              }
            />

            {/* Usuarios */}
            <Route path="usuarios" element={<Users />} />
          </Route>

          {/* Redirección raíz */}
        <Route path="/" element={<Navigate to="/login" replace />} />


          {/* 404 */}
          <Route
            path="*"
            element={
              <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-6xl font-bold text-gray-900">404</h1>
                  <p className="text-xl text-gray-600 mt-4">
                    Página no encontrada
                  </p>
                  <a
                    href="/dashboard"
                    className="mt-6 inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Volver al Dashboard
                  </a>
                </div>
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
