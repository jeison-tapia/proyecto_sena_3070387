import { useState, useEffect } from 'react';
import { categoriesService } from '../services/api';
import { Tag, Plus, Edit2, Trash2, Search } from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false); // Filtro para mostrar inactivas

  useEffect(() => {
    fetchCategories();
  }, [showInactive]); // Recargar cuando cambie el filtro

  const fetchCategories = async () => {
    try {
      setLoading(true);
      // Obtener solo categorías activas por defecto
      const params = showInactive ? {} : { activo: 'true' };
      const response = await categoriesService.getAll(params);
      let list = [];
      if (Array.isArray(response)) list = response;
      else if (response && response.data && response.data.categorias) list = response.data.categorias;
      else if (response && response.categorias) list = response.categorias;
      else if (response && Array.isArray(response.data)) list = response.data;
      setCategories(list || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      alert('Error al obtener las categorías');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await categoriesService.update(editingId, formData);
        alert('Categoría actualizada correctamente');
      } else {
        await categoriesService.create(formData);
        alert('Categoría creada correctamente');
      }
      fetchCategories();
      resetForm();
    } catch (error) {
      console.error('Error saving category:', error);
      alert((error && error.response && error.response.data && error.response.data.message) || 'Error al guardar la categoría');
    }
  };

  const handleDelete = async (id, permanent = true) => {
    // Por defecto intentar eliminación permanente
    const message = permanent
      ? '¿Estás seguro de que deseas ELIMINAR PERMANENTEMENTE esta categoría? Esta acción NO se puede deshacer. Si la categoría tiene productos asociados, no se podrá eliminar.'
      : '¿Estás seguro de que deseas desactivar esta categoría? Podrás reactivarla más tarde.';
    
    if (!window.confirm(message)) return;
    
    console.log('🗑️ Eliminando categoría:', { id, permanent });
    
    try {
      const result = await categoriesService.delete(id, permanent);
      console.log('✅ Respuesta del servidor:', result);
      
      // Recargar categorías después de eliminar
      await fetchCategories();
      
      alert(permanent 
        ? 'Categoría eliminada permanentemente de la base de datos' 
        : 'Categoría desactivada correctamente');
    } catch (error) {
      console.error('❌ Error deleting category:', error);
      console.error('Error completo:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status
      });
      
      const errorMessage = error?.response?.data?.message || error?.message || 'Error al eliminar la categoría';
      
      // Si falla la eliminación permanente porque tiene productos, ofrecer desactivar
      if (permanent && errorMessage.includes('producto(s) asociado')) {
        const desactivar = window.confirm(
          errorMessage + '\n\n¿Deseas desactivarla en su lugar? (Soft delete)'
        );
        if (desactivar) {
          try {
            await categoriesService.delete(id, false);
            await fetchCategories();
            alert('Categoría desactivada correctamente');
          } catch (err) {
            console.error('Error al desactivar:', err);
            alert('Error al desactivar: ' + (err?.response?.data?.message || err.message));
          }
        }
      } else {
        alert(errorMessage);
      }
    }
  };

  const handleToggle = async (id) => {
    try {
      await categoriesService.toggle(id);
      fetchCategories();
    } catch (error) {
      console.error('Error toggling category:', error);
      alert((error && error.response && error.response.data && error.response.data.message) || 'Error al cambiar el estado de la categoría');
    }
  };

  const resetForm = () => {
    setFormData({ nombre: '', descripcion: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (category) => {
    setEditingId(category.id);
    setFormData({ nombre: category.nombre, descripcion: category.descripcion || '' });
    setShowForm(true);
  };

  // Filtrar por búsqueda
  const filtered = categories.filter(c => 
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.descripcion || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Tag size={32} className="text-purple-600" />
          Categorías de Productos
        </h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={16} /> Nueva Categoría de Productos
        </button>
      </div>

      <div className="mb-6 flex flex-col md:flex-row md:items-start md:gap-6">
        <div className="flex-1 mb-4 md:mb-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input type="text" placeholder="Buscar categorías..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg" />
          </div>
        </div>
        
        {/* Toggle para mostrar inactivas */}
        <div className="flex items-center gap-2 mb-4 md:mb-0">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">Mostrar inactivas</span>
          </label>
        </div>

        {showForm && (
          <div className="bg-white p-4 rounded-lg shadow-md w-full md:w-96">
            <h3 className="font-semibold mb-3">{editingId ? 'Editar categoría' : 'Nueva categoría'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input type="text" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} placeholder="Nombre" required className="w-full px-3 py-2 border rounded" />
              <textarea value={formData.descripcion} onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })} placeholder="Descripción (opcional)" className="w-full px-3 py-2 border rounded" rows={3} />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 px-3 py-2 bg-green-600 text-white rounded">{editingId ? 'Guardar' : 'Crear'}</button>
                <button type="button" onClick={resetForm} className="px-3 py-2 border rounded">Cancelar</button>
              </div>
            </form>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-8">Cargando...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No hay categorías</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(category => (
            <div key={category.id} className={category.activo ? 'p-4 rounded-lg border border-gray-200' : 'p-4 rounded-lg border border-dashed border-gray-300 bg-gray-50'}>
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold">{category.nombre}</h4>
                    {!category.activo && (
                      <span className="px-2 py-0.5 text-xs bg-gray-300 text-gray-700 rounded">
                        Inactiva
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{category.descripcion}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(category)} className="px-2 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100" title="Editar">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleToggle(category.id)} className="px-2 py-1 bg-yellow-50 text-yellow-700 rounded hover:bg-yellow-100" title={category.activo ? 'Desactivar' : 'Activar'}>
                    {category.activo ? 'Desactivar' : 'Activar'}
                  </button>
                  <button 
                    onClick={() => handleDelete(category.id, true)} 
                    className="px-2 py-1 bg-red-50 text-red-700 rounded hover:bg-red-100" 
                    title="Eliminar Permanentemente"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}