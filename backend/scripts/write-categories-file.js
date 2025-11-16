const fs = require('fs');
const path = require('path');

const content = `import { useState, useEffect } from 'react';
import { categoriesService } from '../services/api';
import { Tag, Plus, Edit2, Trash2, Search } from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoriesService.getAll();
      let list = [];
      if (Array.isArray(response)) list = response;
      else if (response?.data?.categorias) list = response.data.categorias;
      else if (response?.categorias) list = response.categorias;
      else if (Array.isArray(response?.data)) list = response.data;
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
      alert(error.response?.data?.message || 'Error al guardar la categoría');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta categoría?')) return;
    try {
      await categoriesService.delete(id);
      fetchCategories();
      alert('Categoría eliminada');
    } catch (error) {
      console.error('Error deleting category:', error);
      alert(error.response?.data?.message || 'Error al eliminar la categoría');
    }
  };

  const handleToggle = async (id) => {
    try {
      await categoriesService.toggle(id);
      fetchCategories();
    } catch (error) {
      console.error('Error toggling category:', error);
      alert(error.response?.data?.message || 'Error al cambiar el estado de la categoría');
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

  const filtered = categories.filter(c =>
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || (c.descripcion || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Tag size={32} className="text-purple-600" />
          Categorías
        </h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={16} /> Nueva Categoría
        </button>
      </div>

      {/* Search + Form */}
      <div className="mb-6 flex flex-col md:flex-row md:items-start md:gap-6">
        <div className="flex-1 mb-4 md:mb-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input type="text" placeholder="Buscar categorías..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg" />
          </div>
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

      {/* Grid */}
      {loading ? (
        <div className="text-center py-8">Cargando...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No hay categorías</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(category => (
            <div key={category.id} className={`p-4 rounded-lg border ${category.activo ? 'border-gray-200' : 'border-dashed border-gray-300 bg-gray-50'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">{category.nombre}</h4>
                  <p className="text-sm text-gray-600">{category.descripcion}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(category)} className="px-2 py-1 bg-blue-50 text-blue-700 rounded"><Edit2 size={16} /></button>
                  <button onClick={() => handleToggle(category.id)} className="px-2 py-1 bg-yellow-50 text-yellow-700 rounded">{category.activo ? 'Desactivar' : 'Activar'}</button>
                  <button onClick={() => handleDelete(category.id)} className="px-2 py-1 bg-red-50 text-red-700 rounded"><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
`;

const target = path.join('..', 'frontend', 'src', 'pages', 'Categories.jsx');

try {
  fs.writeFileSync(target, content, 'utf8');
  console.log('✅ Reescrito:', target);
} catch (err) {
  console.error('❌ Error escribiendo el archivo:', err.message);
  process.exit(1);
}
