async function testAdmin() {
    try {
        console.log('Logging in as admin...');
        const loginRes = await fetch('http://localhost:4000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@threadpro.com', password: 'adminpassword' })
        });
        const loginData = await loginRes.json();

        if (!loginData.token) {
            console.error('Login failed:', loginData);
            return;
        }
        console.log('Login successful.');
        console.log('User Role:', loginData.user.role);

        console.log('Accessing Admin Stats...');
        const statsRes = await fetch('http://localhost:4000/api/admin/stats', {
            headers: { 'Authorization': `Bearer ${loginData.token}` }
        });

        if (statsRes.status === 200) {
            const stats = await statsRes.json();
            console.log('Admin stats access successful:', stats);
        } else {
            console.error('Admin stats access failed:', statsRes.status, await statsRes.text());
        }

    } catch (error) {
        console.error('Test failed:', error);
    }
}

testAdmin();
