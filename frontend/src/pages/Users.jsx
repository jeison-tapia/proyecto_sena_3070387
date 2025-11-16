import { useState, useEffect } from 'react';
import { usersService } from '../services/api';
import { Users, Plus, Edit2, Trash2, Search, Check, X } from 'lucide-react';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showInactive, setShowInactive] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    rol: 'vendedor',
    password: '',
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await usersService.getAll();
      // Response from API: { success: true, data: [...], total: N }
      // usersService.getAll() returns response.data, so we get the data property
      let list = [];
      if (Array.isArray(response.data)) {
        list = response.data;
      } else if (Array.isArray(response)) {
        list = response;
      }
      setUsers(list || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      // If 403 or 401, the interceptor has already cleared the token and redirected
      if (error.response?.status === 403 || error.response?.status === 401) {
        // Give the redirect a moment to take effect
        setTimeout(() => {
          window.location.href = '/login';
        }, 500);
      } else {
        alert('Error al obtener los usuarios');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await usersService.update(editingId, {
          nombre: formData.nombre,
          apellido: formData.apellido,
          email: formData.email,
          telefono: formData.telefono,
          rol: formData.rol,
        });
        alert('Usuario actualizado correctamente');
      } else {
        if (!formData.password) {
          alert('La contraseña es requerida para nuevos usuarios');
          return;
        }
        await usersService.create(formData);
        alert('Usuario creado correctamente');
      }
      fetchUsers();
      resetForm();
    } catch (error) {
      console.error('Error saving user:', error);
      const message = error?.response?.data?.message || 'Error al guardar el usuario';
      alert(message);
    }
  };

  const handleDelete = async (user) => {
    try {
      if (user.activo) {
        // Soft delete (desactivar)
        if (!window.confirm('¿Estás seguro de que deseas eliminar (desactivar) este usuario?')) return;
        await usersService.delete(user.id, false);
        fetchUsers();
        alert('Usuario desactivado');
      } else {
        // Already inactive -> ask for permanent delete
        if (!window.confirm('El usuario ya está inactivo. ¿Deseas eliminarlo permanentemente? Esta acción no se puede deshacer.')) return;
        await usersService.delete(user.id, true);
        fetchUsers();
        alert('Usuario eliminado permanentemente');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert(error?.response?.data?.message || 'Error al eliminar el usuario');
    }
  };

  const handleToggle = async (id) => {
    try {
      await usersService.toggle(id);
      fetchUsers();
    } catch (error) {
      console.error('Error toggling user:', error);
      alert(error?.response?.data?.message || 'Error al cambiar el estado del usuario');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      rol: 'vendedor',
      password: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (user) => {
    setEditingId(user.id);
    setFormData({
      nombre: user.nombre,
      apellido: user.apellido,
      email: user.email,
      telefono: user.telefono || '',
      rol: user.rol,
      password: '',
    });
    setShowForm(true);
  };

  const filtered = users
    .filter((u) => showInactive || u.activo) // Filtrar inactivos a menos que showInactive sea true
    .filter((u) =>
      `${u.nombre} ${u.apellido} ${u.email}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

  const getRolBadgeColor = (rol) => {
    const colors = {
      administrador: 'bg-red-100 text-red-800',
      gerente: 'bg-blue-100 text-blue-800',
      vendedor: 'bg-green-100 text-green-800',
    };
    return colors[rol] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Users size={32} className="text-blue-600" />
          Usuarios
        </h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            if (editingId) resetForm();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={16} /> Nuevo Usuario
        </button>
      </div>

      <div className="mb-6 flex flex-col md:flex-row md:items-start md:gap-6">
        <div className="flex-1 mb-4 md:mb-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar usuarios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <label className="flex items-center mt-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="mr-2"
            />
            Mostrar usuarios inactivos
          </label>
        </div>

        {showForm && (
          <div className="bg-white p-4 rounded-lg shadow-md w-full md:w-96">
            <h3 className="font-semibold mb-3">
              {editingId ? 'Editar usuario' : 'Nuevo usuario'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Nombre"
                  required
                  className="px-3 py-2 border rounded"
                />
                <input
                  type="text"
                  value={formData.apellido}
                  onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                  placeholder="Apellido"
                  required
                  className="px-3 py-2 border rounded"
                />
              </div>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Email"
                required
                className="w-full px-3 py-2 border rounded"
              />
              <input
                type="tel"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                placeholder="Teléfono (opcional)"
                className="w-full px-3 py-2 border rounded"
              />
              <select
                value={formData.rol}
                onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                className="w-full px-3 py-2 border rounded"
              >
                <option value="vendedor">Vendedor</option>
                <option value="gerente">Gerente</option>
                <option value="administrador">Administrador</option>
              </select>
              {!editingId && (
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Contraseña"
                  required={!editingId}
                  className="w-full px-3 py-2 border rounded"
                />
              )}
              <div className="flex gap-2">
                <button type="submit" className="flex-1 px-3 py-2 bg-green-600 text-white rounded">
                  {editingId ? 'Guardar' : 'Crear'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3 py-2 border rounded"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-8">Cargando...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No hay usuarios</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 p-3 text-left">Nombre</th>
                <th className="border border-gray-300 p-3 text-left">Email</th>
                <th className="border border-gray-300 p-3 text-left">Teléfono</th>
                <th className="border border-gray-300 p-3 text-left">Rol</th>
                <th className="border border-gray-300 p-3 text-center">Estado</th>
                <th className="border border-gray-300 p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="border border-gray-300 p-3">
                    {user.nombre} {user.apellido}
                  </td>
                  <td className="border border-gray-300 p-3">{user.email}</td>
                  <td className="border border-gray-300 p-3">{user.telefono || '-'}</td>
                  <td className="border border-gray-300 p-3">
                    <span className={`px-2 py-1 rounded text-sm font-medium ${getRolBadgeColor(user.rol)}`}>
                      {user.rol}
                    </span>
                  </td>
                  <td className="border border-gray-300 p-3 text-center">
                    {user.activo ? (
                      <Check className="inline text-green-600" size={20} />
                    ) : (
                      <X className="inline text-red-600" size={20} />
                    )}
                  </td>
                  <td className="border border-gray-300 p-3 text-center">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => openEdit(user)}
                        className="px-2 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleToggle(user.id)}
                        className={`px-2 py-1 rounded ${
                          user.activo
                            ? 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'
                            : 'bg-green-50 text-green-700 hover:bg-green-100'
                        }`}
                      >
                        {user.activo ? 'Desactivar' : 'Activar'}
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="px-2 py-1 bg-red-50 text-red-700 rounded hover:bg-red-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
