import { useState, useEffect } from 'react';
import { productsService } from '../services/api';
import { ShoppingCart, Plus, Edit2, Trash2 } from 'lucide-react';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    sku: '',
    descripcion: '',
    categoria_id: '',
    precio_costo: '',
    precio_venta: '',
    stock_actual: '',
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Obtener todos los productos (activos e inactivos)
      const response = await productsService.getAll({ limit: 100 });
      
      console.log('Respuesta completa del backend:', response);
      
      // El backend devuelve: { success: true, data: { productos: [...], total: ... } }
      let productos = [];
      
      if (response?.data?.productos) {
        productos = response.data.productos;
      } else if (response?.productos) {
        productos = response.productos;
      } else if (Array.isArray(response?.data)) {
        productos = response.data;
      } else if (Array.isArray(response)) {
        productos = response;
      }
      
      setProducts(productos);
      
      if (productos.length === 0) {
        console.log('No se encontraron productos');
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Error desconocido al cargar los productos';
      setError(errorMessage);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await productsService.update(editingId, formData);
      } else {
        await productsService.create(formData);
      }
      fetchProducts();
      resetForm();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleDelete = async (id, permanent = false) => {
    const message = permanent
      ? '¿Estás seguro de que deseas ELIMINAR PERMANENTEMENTE este producto? Esta acción NO se puede deshacer y solo es posible si el producto no tiene ventas o compras asociadas.'
      : '¿Estás seguro de que deseas desactivar este producto? Podrás reactivarlo más tarde.';
    
    if (window.confirm(message)) {
      try {
        await productsService.delete(id, permanent);
        alert(permanent 
          ? 'Producto eliminado permanentemente de la base de datos' 
          : 'Producto desactivado correctamente');
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error al eliminar el producto: ' + (error?.response?.data?.message || error.message));
      }
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      sku: '',
      descripcion: '',
      categoria_id: '',
      precio_costo: '',
      precio_venta: '',
      stock_actual: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="p-6">
        <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <ShoppingCart size={32} className="text-blue-600" />
          Artículos de Tecnología
        </h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus size={20} /> Nuevo Artículo
          </button>
        </div>

        {/* Mensaje de error */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 font-semibold">Error al cargar productos</p>
            <p className="text-red-600 text-sm mt-1">{error}</p>
            <button
              onClick={fetchProducts}
              className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
            >
              Reintentar
            </button>
          </div>
        )}

      {/* Formulario */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? 'Editar Artículo' : 'Registrar Nuevo Artículo'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              className="col-span-2 px-4 py-2 border rounded-lg"
              required
            />
            <input
              type="text"
              placeholder="SKU"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
            <input
              type="number"
              placeholder="Categoría ID"
              value={formData.categoria_id}
              onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
            <input
              type="number"
              step="0.01"
              placeholder="Precio Costo"
              value={formData.precio_costo}
              onChange={(e) => setFormData({ ...formData, precio_costo: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
            <input
              type="number"
              step="0.01"
              placeholder="Precio Venta"
              value={formData.precio_venta}
              onChange={(e) => setFormData({ ...formData, precio_venta: e.target.value })}
              className="px-4 py-2 border rounded-lg"
              required
            />
            <input
              type="number"
              placeholder="Stock Inicial"
              value={formData.stock_actual}
              onChange={(e) => setFormData({ ...formData, stock_actual: e.target.value })}
              className="px-4 py-2 border rounded-lg"
            />
            <textarea
              placeholder="Descripción"
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              className="col-span-2 px-4 py-2 border rounded-lg"
              rows="3"
            />
            <div className="col-span-2 flex gap-2">
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                {editingId ? 'Actualizar' : 'Crear'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabla de Productos */}
      {loading ? (
        <div className="text-center py-10">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Cargando productos...</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {products.length > 0 && (
            <div className="px-6 py-3 bg-blue-50 border-b border-blue-200">
              <p className="text-sm text-blue-800">
                Mostrando {products.length} producto(s) {products.filter(p => !p.activo).length > 0 && `(${products.filter(p => !p.activo).length} inactivo(s))`}
              </p>
            </div>
          )}
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left font-semibold">Nombre</th>
                <th className="px-6 py-3 text-left font-semibold">SKU</th>
                <th className="px-6 py-3 text-left font-semibold">Precio Venta</th>
                <th className="px-6 py-3 text-left font-semibold">Stock</th>
                <th className="px-6 py-3 text-center font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No hay productos registrados
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  if (!product || !product.id) {
                    console.warn('Producto inválido:', product);
                    return null;
                  }
                  
                  return (
                    <tr 
                      key={product.id} 
                      className={`border-b hover:bg-gray-50 ${!product.activo ? 'bg-gray-100 opacity-75' : ''}`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {product.nombre || 'Sin nombre'}
                          {product.activo === false && (
                            <span className="px-2 py-0.5 text-xs bg-gray-300 text-gray-700 rounded">
                              Inactivo
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">{product.sku || 'N/A'}</td>
                      <td className="px-6 py-4">
                        ${product.precio_venta ? Number(product.precio_venta).toFixed(2) : '0.00'}
                      </td>
                      <td className="px-6 py-4">{product.stock_actual ?? 0}</td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => {
                            setEditingId(product.id);
                            setFormData(product);
                            setShowForm(true);
                          }}
                          className="text-blue-600 hover:text-blue-800 mr-4"
                          title="Editar"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id, false)}
                          className="text-orange-600 hover:text-orange-800 mr-2"
                          title="Desactivar (Soft Delete)"
                        >
                          <Trash2 size={18} />
                        </button>
                        {!product.activo && (
                          <button
                            onClick={() => handleDelete(product.id, true)}
                            className="text-red-600 hover:text-red-800"
                            title="Eliminar Permanentemente (Hard Delete)"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                }).filter(Boolean)
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
