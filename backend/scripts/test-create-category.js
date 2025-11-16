const API = 'http://localhost:3000/api';
const admin = { email: 'jeison@tecnologia.com', password: 'admin123' };

async function run() {
  try {
    // Login using global fetch (Node 18+)
    const loginRes = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(admin),
    });

    console.log('Login response status:', loginRes.status);
    const loginData = await loginRes.json();
    if (!loginRes.ok) {
      console.error('Login failed:', loginData);
      process.exit(1);
    }
    const token = loginData.data?.token || loginData.token;
    console.log('Got token (truncated):', token ? token.slice(0, 40) + '...' : 'no-token');

    // Create category
    const newCategory = { nombre: 'Prueba API', descripcion: 'Creada desde script de test' };
    const createRes = await fetch(`${API}/categorias`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(newCategory),
    });

    console.log('Create category status:', createRes.status);
    const createData = await createRes.json();
    if (!createRes.ok) {
      console.error('Create failed:', createData);
      process.exit(1);
    }
    console.log('Create response data:', createData);
  } catch (err) {
    console.error('Request error:', err.message);
    process.exit(1);
  }
}

run();
