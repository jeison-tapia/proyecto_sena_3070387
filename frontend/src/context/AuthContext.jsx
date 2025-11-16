import { createContext, useState, useContext, useEffect } from "react";
import authService from "../services/authService"; // ✅ IMPORTACIÓN CORREGIDA

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // ===============================
  // Cargar datos desde localStorage
  // ===============================
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }

    setLoading(false);
  }, []);

  // ===============================
  // LOGIN POST CORREGIDO
  // ===============================
  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);

      console.log("🔵 Respuesta backend:", response);

      // El backend devuelve: { success: true, message: "...", data: { user, token } }
      // authService.login() ya devuelve response.data, así que response es el objeto completo
      if (!response.success) {
        return {
          success: false,
          message: response.message || "Error al iniciar sesión",
        };
      }

      // Extraer user y token de response.data
      const user = response.data?.user || null;
      const token = response.data?.token || null;

      if (!user || !token) {
        console.error("❌ Respuesta incompleta:", response);
        return {
          success: false,
          message: "La respuesta del servidor es incompleta",
        };
      }

      // Guardar valores
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);

      setUser(user);
      setToken(token);

      console.log("✅ Login exitoso, usuario guardado:", user);

      return { success: true, user };
    } catch (error) {
      console.error("❌ Error en login:", error);

      return {
        success: false,
        message:
          error?.response?.data?.message ||
          error?.message ||
          "Error de conexión con el servidor",
      };
    }
  };

  // ===============================
  // LOGOUT
  // ===============================
  const logout = () => {
    authService.logout();
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
