const axios = require('axios');

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

(async () => {
  try {
    // Login primero
    console.log('🔐 Logging in...');
    const loginRes = await api.post('/auth/login', {
      email: 'jeison@tecnologia.com',
      password: 'admin123'
    });
    const token = loginRes.data.data.token;
    console.log('✅ Logged in with token');

    // Crear usuario de prueba
    console.log('\n➕ Creating test user...');
    const createRes = await api.post('/usuarios', 
      {
        nombre: 'Test',
        apellido: 'Delete',
        email: `test-delete-${Date.now()}@test.com`,
        password: 'Test123456',
        telefono: '1234567890',
        rol: 'vendedor'
      },
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    const userId = createRes.data.data.id;
    console.log(`✅ Created user with ID: ${userId}`);

    // Obtener usuario antes de delete
    console.log('\n👀 Getting user before delete...');
    const beforeRes = await api.get(`/usuarios/${userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`Active before: ${beforeRes.data.data.activo}`);

    // Eliminar usuario
    console.log('\n🗑️ Deleting user (soft delete)...');
    const deleteRes = await api.delete(`/usuarios/${userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`✅ Delete response: ${deleteRes.data.message}`);

    // Obtener usuario después de delete
    console.log('\n👀 Getting user after delete...');
    const afterRes = await api.get(`/usuarios/${userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`Active after: ${afterRes.data.data.activo}`);

    // Obtener lista de usuarios
    console.log('\n📋 Getting all users...');
    const allRes = await api.get('/usuarios', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`Total users: ${allRes.data.total}`);
    const deletedUser = allRes.data.data.find(u => u.id === userId);
    if (deletedUser) {
      console.log(`✅ Deleted user found in list with activo: ${deletedUser.activo}`);
    }

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
})();
