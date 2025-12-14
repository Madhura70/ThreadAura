const axios = require('axios');

const API_URL = 'http://localhost:4000/api';
const EMAIL = 'test_address_user@example.com';
const PASSWORD = 'password123';

async function testAddressManagement() {
    try {
        // 1. Signup/Login
        console.log('1. Authenticating...');
        let token;
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, { email: EMAIL, password: PASSWORD });
            token = loginRes.data.token;
        } catch (e) {
            const signupRes = await axios.post(`${API_URL}/auth/signup`, {
                email: EMAIL,
                password: PASSWORD,
                name: 'Address Tester',
                phone: '555-0123'
            });
            token = signupRes.data.token;
        }
        console.log('   Authenticated.');

        const headers = { Authorization: `Bearer ${token}` };

        // 2. Add Address
        console.log('2. Adding Address...');
        const addressData = {
            name: 'Home',
            address: '123 Test St',
            city: 'Test City',
            state: 'TS',
            zipCode: '12345',
            phone: '555-0123',
            isDefault: true
        };
        const addRes = await axios.post(`${API_URL}/auth/addresses`, addressData, { headers });
        const addressId = addRes.data.id;
        console.log('   Address added:', addressId);

        // 3. Update Address
        console.log('3. Updating Address...');
        const updateData = { city: 'Updated City' };
        const updateRes = await axios.put(`${API_URL}/auth/addresses/${addressId}`, updateData, { headers });
        if (updateRes.data.city !== 'Updated City') throw new Error('Update failed');
        console.log('   Address updated.');

        // 4. Delete Address
        console.log('4. Deleting Address...');
        await axios.delete(`${API_URL}/auth/addresses/${addressId}`, { headers });
        console.log('   Address deleted.');

        // 5. Verify Deletion
        console.log('5. Verifying Deletion...');
        const meRes = await axios.get(`${API_URL}/auth/me`, { headers });
        const addresses = meRes.data.addresses;
        if (addresses.find(a => a.id === addressId)) throw new Error('Address still exists');
        console.log('   Verification successful.');

    } catch (error) {
        console.error('Test failed:', error.response ? error.response.data : error.message);
        process.exit(1);
    }
}

testAddressManagement();
