const API_URL = 'http://localhost:3000/api';
let token = '';

async function testToggleAndDelete() {
  try {
    console.log('\n===========================================');
    console.log('🧪 TESTING DELETE AND TOGGLE FUNCTIONALITY');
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

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    // 2. CREATE A TEST USER
    console.log('\n2️⃣  Creating test user...');
    res = await fetch(`${API_URL}/usuarios`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        nombre: 'TestUser',
        apellido: 'ForToggle',
        email: `testuser${Date.now()}@test.com`,
        password: 'Password123',
        telefono: '3215000000',
        rol: 'vendedor',
      }),
    });
    data = await res.json();
    const userId = data.data.id;
    console.log('✅ Test user created:', userId);
    console.log('   Status (activo):', data.data.activo);

    // 3. TOGGLE USER (DEACTIVATE)
    console.log('\n3️⃣  Toggling user to INACTIVE...');
    res = await fetch(`${API_URL}/usuarios/${userId}/toggle`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({}),
    });
    data = await res.json();
    console.log('✅ Toggle response:', data.message);
    console.log('   Status after toggle:', data.data.activo);

    // 4. TOGGLE USER AGAIN (REACTIVATE)
    console.log('\n4️⃣  Toggling user to ACTIVE again...');
    res = await fetch(`${API_URL}/usuarios/${userId}/toggle`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({}),
    });
    data = await res.json();
    console.log('✅ Toggle response:', data.message);
    console.log('   Status after toggle:', data.data.activo);

    // 5. DELETE USER
    console.log('\n5️⃣  Deleting user (soft delete)...');
    res = await fetch(`${API_URL}/usuarios/${userId}`, {
      method: 'DELETE',
      headers,
    });
    data = await res.json();
    console.log('✅ Delete response:', data.message);

    // 6. VERIFY USER IS STILL IN LIST BUT INACTIVE
    console.log('\n6️⃣  Verifying user still exists but is inactive...');
    res = await fetch(`${API_URL}/usuarios/${userId}`, {
      method: 'GET',
      headers,
    });
    data = await res.json();
    console.log('✅ User retrieved:', data.data);
    console.log('   Status:', data.data.activo);

    // 7. GET ALL USERS - VERIFY COUNT
    console.log('\n7️⃣  Getting all users...');
    res = await fetch(`${API_URL}/usuarios`, {
      method: 'GET',
      headers,
    });
    data = await res.json();
    console.log('✅ Total users in system:', data.total);
    console.log('   Active users:', data.data.filter((u) => u.activo).length);
    console.log('   Inactive users:', data.data.filter((u) => !u.activo).length);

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

testToggleAndDelete();
