/**
 * Automated Test Runner for Beit El Karam (بيت الكرم) Express API
 * Tests every single endpoint, input validation, JWT auth, and transactions.
 */

const { startServer } = require('./src/app');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('\n🧪 Starting Beit El Karam Automated API Endpoint Tests...\n');
  const server = await startServer();

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name} ->`, err.message);
      failed++;
    }
  }

  let adminToken = '';
  let customerToken = '';
  let createdMenuItemId = null;
  let createdOrderId = null;
  let createdReservationId = null;

  try {
    // 1. Health Check
    await test('GET /health - Server is running and healthy', async () => {
      const res = await fetch(`${BASE_URL}/health`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (data.status !== 'ok') throw new Error('Expected status ok');
    });

    // 2. Categories
    await test('GET /categories - Returns 6 Egyptian food categories', async () => {
      const res = await fetch(`${BASE_URL}/categories`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.success || data.count !== 6) throw new Error(`Expected 6 categories, got ${data.count}`);
    });

    await test('GET /categories/1 - Returns Breakfast category with dishes', async () => {
      const res = await fetch(`${BASE_URL}/categories/1`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.data.items || data.data.items.length === 0) throw new Error('Expected dishes in category');
    });

    // 3. Menu Items
    await test('GET /menu - Returns all authentic Egyptian dishes', async () => {
      const res = await fetch(`${BASE_URL}/menu`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (data.count < 20) throw new Error(`Expected at least 20 dishes, got ${data.count}`);
    });

    await test('GET /menu?category_id=2 - Filters dishes by Koshary', async () => {
      const res = await fetch(`${BASE_URL}/menu?category_id=2`);
      const data = await res.json();
      if (!data.data.every(d => d.category_id === 2)) throw new Error('Filter by category failed');
    });

    await test('GET /menu?search=كباب - Searches dishes by name', async () => {
      const res = await fetch(`${BASE_URL}/menu?search=${encodeURIComponent('كباب')}`);
      const data = await res.json();
      if (data.count === 0) throw new Error('Expected search to find Kebab');
    });

    // 4. Auth - Login
    await test('POST /auth/login - Admin logs in and receives JWT token', async () => {
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@beitelkaram.com', password: '123456' })
      });
      const data = await res.json();
      if (!data.success || !data.token || data.user.role !== 'admin') {
        throw new Error(`Admin login failed: ${data.message}`);
      }
      adminToken = data.token;
    });

    await test('POST /auth/login - Customer logs in and receives JWT token', async () => {
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'ahmed@gmail.com', password: '123456' })
      });
      const data = await res.json();
      if (!data.success || !data.token || data.user.role !== 'customer') {
        throw new Error(`Customer login failed: ${data.message}`);
      }
      customerToken = data.token;
    });

    // 5. Auth - Register with Phone Validation
    await test('POST /auth/register - Rejects invalid Egyptian phone number', async () => {
      const res = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'سارة',
          email: 'sara@test.com',
          phone: '01812345678', // Invalid Egyptian prefix (018)
          password: 'password123'
        })
      });
      if (res.status !== 400) throw new Error(`Expected 400 Bad Request, got ${res.status}`);
    });

    await test('POST /auth/register - Successfully registers new customer with valid phone', async () => {
      const res = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'محمود حسن',
          email: `mahmoud_${Date.now()}@test.com`,
          phone: '01198765432', // Valid Egyptian 011 number
          password: 'password123'
        })
      });
      const data = await res.json();
      if (!data.success || !data.token) throw new Error(`Registration failed: ${data.message}`);
    });

    await test('GET /auth/me - Protected endpoint returns current user profile', async () => {
      const res = await fetch(`${BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!data.success || data.user.email !== 'admin@beitelkaram.com') throw new Error('Profile fetch failed');
    });

    // 6. Menu Management (Admin Only)
    await test('POST /menu - Admin creates a new dish', async () => {
      const res = await fetch(`${BASE_URL}/menu`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          category_id: 3, // مشويات
          name_ar: 'ريش ضاني مشوية على الفحم',
          name_en: 'Charcoal Grilled Lamb Chops',
          description_ar: 'ريش ضاني بتلو متبلة بالأعشاب والليمون ومشوية على الفحم الحجري',
          price: 420.00,
          image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
          is_available: true
        })
      });
      const data = await res.json();
      if (!data.success || !data.data.id) throw new Error(`Create dish failed: ${data.message}`);
      createdMenuItemId = data.data.id;
    });

    await test('PUT /menu/:id - Admin updates dish price', async () => {
      const res = await fetch(`${BASE_URL}/menu/${createdMenuItemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ price: 440.00 })
      });
      const data = await res.json();
      if (!data.success || parseFloat(data.data.price) !== 440) throw new Error('Update dish failed');
    });

    // 7. Orders - Transaction & Egyptian Phone Validation
    await test('POST /orders - Rejects order with invalid Egyptian phone number', async () => {
      const res = await fetch(`${BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: 'طارق',
          customer_phone: '01312345678', // Invalid prefix (013 is landline Qalyubia, not mobile)
          order_type: 'pickup',
          items: [{ menu_item_id: 1, quantity: 1 }]
        })
      });
      if (res.status !== 400) throw new Error(`Expected 400 Bad Request, got ${res.status}`);
    });

    await test('POST /orders - Places order via Database Transaction with valid Egyptian phone', async () => {
      const res = await fetch(`${BASE_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${customerToken}`
        },
        body: JSON.stringify({
          customer_name: 'أحمد محمود',
          customer_phone: '01012345678', // Valid 010 Egyptian number
          order_type: 'delivery',
          delivery_address: 'التجمع الخامس، شارع التسعين، فيلا 12',
          items: [
            { menu_item_id: 1, quantity: 2 }, // 2 فول بالزيت الحار
            { menu_item_id: 2, quantity: 1 }  // 1 فلافل محشية
          ],
          notes: 'يرجى إرسال عيش بلدي ساخن إضافي'
        })
      });
      const data = await res.json();
      if (!data.success || !data.orderId) throw new Error(`Order creation failed: ${data.message}`);
      createdOrderId = data.orderId;
    });

    await test('GET /orders - Admin retrieves orders list', async () => {
      const res = await fetch(`${BASE_URL}/orders`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!data.success || data.count === 0) throw new Error('Orders fetch failed');
    });

    await test('GET /orders/:id - Fetches order details with line items', async () => {
      const res = await fetch(`${BASE_URL}/orders/${createdOrderId}`, {
        headers: { Authorization: `Bearer ${customerToken}` }
      });
      const data = await res.json();
      if (!data.success || !data.data.items || data.data.items.length !== 2) {
        throw new Error('Order items detail fetch failed');
      }
    });

    await test('PATCH /orders/:id/status - Admin updates order status through Egyptian stages', async () => {
      // Step 1: بيتحضر
      let res = await fetch(`${BASE_URL}/orders/${createdOrderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: 'بيتحضر' })
      });
      let data = await res.json();
      if (data.data.status !== 'بيتحضر') throw new Error('Failed to update status to بيتحضر');

      // Step 2: في الطريق
      res = await fetch(`${BASE_URL}/orders/${createdOrderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: 'في الطريق' })
      });
      data = await res.json();
      if (data.data.status !== 'في الطريق') throw new Error('Failed to update status to في الطريق');

      // Step 3: اتسلم
      res = await fetch(`${BASE_URL}/orders/${createdOrderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: 'اتسلم' })
      });
      data = await res.json();
      if (data.data.status !== 'اتسلم') throw new Error('Failed to update status to اتسلم');
    });

    // 8. Reservations
    await test('POST /reservations - Rejects reservation with invalid Egyptian phone', async () => {
      const res = await fetch(`${BASE_URL}/reservations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: 'خالد',
          customer_phone: '12345',
          reservation_date: '2026-12-01',
          reservation_time: '20:00',
          guest_count: 4
        })
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    });

    await test('POST /reservations - Books table with valid phone number', async () => {
      const res = await fetch(`${BASE_URL}/reservations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: 'عمر شريف',
          customer_phone: '01234567890', // Valid 012 Orange Egypt number
          reservation_date: '2026-12-05',
          reservation_time: '19:30',
          guest_count: 6,
          special_requests: 'طاولة بالقرب من الشرفة'
        })
      });
      const data = await res.json();
      if (!data.success || !data.data.id) throw new Error(`Reservation failed: ${data.message}`);
      createdReservationId = data.data.id;
    });

    await test('GET /reservations - Admin views all table reservations', async () => {
      const res = await fetch(`${BASE_URL}/reservations`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!data.success || data.count === 0) throw new Error('Reservations list fetch failed');
    });

    await test('PATCH /reservations/:id/status - Admin confirms reservation', async () => {
      const res = await fetch(`${BASE_URL}/reservations/${createdReservationId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: 'مؤكد' })
      });
      const data = await res.json();
      if (!data.success || data.data.status !== 'مؤكد') throw new Error('Status update failed');
    });

    // 9. Clean up test dish
    await test('DELETE /menu/:id - Admin deletes test dish', async () => {
      const res = await fetch(`${BASE_URL}/menu/${createdMenuItemId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (!data.success) throw new Error('Delete menu item failed');
    });

  } finally {
    server.close();
  }

  console.log(`\n======================================================`);
  console.log(`🏁 API TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log(`======================================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
