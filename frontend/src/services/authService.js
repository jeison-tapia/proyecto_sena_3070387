import axios from "axios";

const API_URL = "http://localhost:3000/api/auth";

const authService = {
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        email,
        password,
      });

      // El backend devuelve: { success: true, message: "...", data: { user, token } }
      return response.data;
    } catch (error) {
      // Manejar errores de axios y re-lanzarlos para que AuthContext los maneje
      if (error.response) {
        // El servidor respondió con un código de error
        throw {
          response: {
            data: error.response.data,
          },
          message: error.response.data?.message || "Error al iniciar sesión",
        };
      } else if (error.request) {
        // La petición se hizo pero no hubo respuesta
        throw {
          message: "No se pudo conectar con el servidor. Verifica tu conexión.",
        };
      } else {
        // Algo más causó el error
        throw {
          message: error.message || "Error desconocido al iniciar sesión",
        };
      }
    }
  },

  logout: () => {
    // Si más adelante usas tokens en backend puedes agregar lógica aquí
    return true;
  },
};

export default authService;
