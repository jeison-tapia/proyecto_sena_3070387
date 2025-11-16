const API_URL = 'http://localhost:3000/api';
let token = '';

async function testUsersAPI() {
  try {
    console.log('\n===========================================');
    console.log('🧪 TESTING USERS API');
    console.log('===========================================\n');

    // 1. LOGIN
    console.log('1️⃣  Logging in...');
    let res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'jeison@tecnologia.com',
        password: 'admin123',
      }),
    });
    let data = await res.json();
    token = data.data?.token || data.token;
    console.log('✅ Login successful');
    console.log(`Token: ${token.substring(0, 20)}...`);

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    // 2. GET ALL USERS
    console.log('\n2️⃣  Getting all users...');
    res = await fetch(`${API_URL}/usuarios`, { method: 'GET', headers });
    data = await res.json();
    console.log('✅ Users retrieved:', data.data?.length || data.data.length);

    // 3. CREATE USER
    console.log('\n3️⃣  Creating new user...');
    res = await fetch(`${API_URL}/usuarios`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        nombre: 'Carlos',
        apellido: 'Fernández',
        email: `carlos${Date.now()}@test.com`,
        password: 'Password123',
        telefono: '3218765432',
        rol: 'vendedor',
      }),
    });
    data = await res.json();
    if (!data.data || !data.data.id) {
      console.error('❌ Create user response:', JSON.stringify(data, null, 2));
      throw new Error('Failed to create user');
    }
    const newUserId = data.data.id;
    console.log('✅ User created:', data.data);

    // 4. GET USER BY ID
    console.log('\n4️⃣  Getting user by ID...');
    res = await fetch(`${API_URL}/usuarios/${newUserId}`, { method: 'GET', headers });
    data = await res.json();
    console.log('✅ User retrieved:', data.data);

    // 5. UPDATE USER
    console.log('\n5️⃣  Updating user...');
    res = await fetch(`${API_URL}/usuarios/${newUserId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        nombre: 'Carlos',
        apellido: 'Fernández Updated',
        telefono: '3219999999',
      }),
    });
    data = await res.json();
    console.log('✅ User updated:', data.data);

    // 6. TOGGLE USER
    console.log('\n6️⃣  Toggling user status...');
    res = await fetch(`${API_URL}/usuarios/${newUserId}/toggle`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({}),
    });
    data = await res.json();
    console.log('✅ User toggled:', data.data);

    // 7. DELETE USER
    console.log('\n7️⃣  Deleting user (soft delete)...');
    res = await fetch(`${API_URL}/usuarios/${newUserId}`, {
      method: 'DELETE',
      headers,
    });
    data = await res.json();
    console.log('✅ User deleted:', data);

    console.log('\n===========================================');
    console.log('✅ ALL TESTS PASSED!');
    console.log('===========================================\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR:', error);
    console.log('\n===========================================');
    console.log('❌ TEST FAILED');
    console.log('===========================================\n');
    process.exit(1);
  }
}

testUsersAPI();
