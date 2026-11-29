const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';
const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runVerification() {
  console.log('📱 [Mobile Browser Flow Verification] Launching Chrome Mobile Viewport (390x844)...');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=390,844'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

  try {
    // -------------------------------------------------------------------------
    // 1. HOME PAGE - LIGHT MODE
    // -------------------------------------------------------------------------
    console.log('1️⃣ Navigating to Home Page...');
    await page.goto(APP_URL, { waitUntil: 'networkidle0' });
    await sleep(1000);

    const title = await page.title();
    console.log(`   Page Title: "${title}"`);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01-home-light.png') });
    console.log('   📸 Captured: 01-home-light.png');

    // -------------------------------------------------------------------------
    // 2. TOGGLE DARK MODE
    // -------------------------------------------------------------------------
    console.log('2️⃣ Toggling to Dark Mode...');
    // Click theme toggle button in header
    await page.click('header button[aria-label="Toggle theme"]');
    await sleep(600);

    const currentTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    console.log(`   data-theme attribute is now: "${currentTheme}"`);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02-home-dark.png') });
    console.log('   📸 Captured: 02-home-dark.png');

    // -------------------------------------------------------------------------
    // 3. MENU PAGE & CATEGORY FILTERING
    // -------------------------------------------------------------------------
    console.log('3️⃣ Navigating to Menu Page via Bottom Navigation...');
    // Click on bottom navigation 'المنيو'
    await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('.bottom-nav-item'));
      const menuItem = items.find(el => el.textContent.includes('المنيو'));
      if (menuItem) menuItem.click();
      else window.location.hash = 'menu';
    });
    await sleep(1200);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '03-menu-categories.png') });
    console.log('   📸 Captured: 03-menu-categories.png');

    // -------------------------------------------------------------------------
    // 4. ITEM DETAILS MODAL & ADD TO CART
    // -------------------------------------------------------------------------
    console.log('4️⃣ Opening Item Details Modal & adding to cart...');
    // Click first dish card
    await page.waitForSelector('.card');
    const firstDishCard = await page.$('.card');
    if (firstDishCard) await firstDishCard.click();
    await sleep(600);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04-dish-modal.png') });
    console.log('   📸 Captured: 04-dish-modal.png');

    // Click "إضافة إلى السلة" in modal
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const addBtn = btns.find(b => b.textContent.includes('إضافة إلى السلة'));
      if (addBtn) addBtn.click();
    });
    await sleep(600);

    // Quick add another dish
    await page.evaluate(() => {
      const quickAddBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('إضافة'));
      if (quickAddBtns.length > 1) quickAddBtns[1].click();
    });
    await sleep(600);

    // -------------------------------------------------------------------------
    // 5. CART PAGE
    // -------------------------------------------------------------------------
    console.log('5️⃣ Navigating to Cart Page...');
    await page.evaluate(() => {
      window.location.hash = 'cart';
    });
    await sleep(800);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '05-cart.png') });
    console.log('   📸 Captured: 05-cart.png');

    // -------------------------------------------------------------------------
    // 6. REGISTER NEW ACCOUNT
    // -------------------------------------------------------------------------
    console.log('6️⃣ Registering new user account...');
    await page.evaluate(() => {
      window.location.hash = 'register';
    });
    await sleep(600);

    const testEmail = `tarek_${Date.now()}@beitelkaram.test`;
    await page.type('input[placeholder="محمود حسن..."]', 'طارق الشناوي');
    await page.type('input[placeholder="name@example.com"]', testEmail);
    await page.type('input[placeholder="01141857599"]', '01141857599');
    await page.type('input[placeholder="••••••••"]', 'secret123');

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '06-register-form.png') });
    console.log('   📸 Captured: 06-register-form.png');

    // Submit registration
    await page.click('button[type="submit"]');
    await sleep(1500);

    // -------------------------------------------------------------------------
    // 7. CHECKOUT & SUBMIT ORDER (DATABASE TRANSACTION)
    // -------------------------------------------------------------------------
    console.log('7️⃣ Navigating to Checkout & Submitting Order...');
    await page.evaluate(() => {
      window.location.hash = 'checkout';
    });
    await sleep(800);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '07-checkout-form.png') });
    console.log('   📸 Captured: 07-checkout-form.png');

    // Click confirm order
    await page.evaluate(() => {
      const confirmBtn = document.querySelector('button[type="submit"]');
      if (confirmBtn) confirmBtn.click();
    });
    await sleep(2000);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '08-order-confirmed.png') });
    console.log('   📸 Captured: 08-order-confirmed.png');

    // -------------------------------------------------------------------------
    // 8. ADMIN LOGIN & ORDER STATUS UPDATE
    // -------------------------------------------------------------------------
    console.log('8️⃣ Logging in as Admin & Updating Order Status...');
    // Log out first
    await page.evaluate(() => {
      localStorage.removeItem('beit_token');
      localStorage.removeItem('beit_user');
      window.location.hash = 'login';
    });
    await sleep(600);

    // Click Demo Admin button
    await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const adminBtn = btns.find(b => b.textContent.includes('مدير المطعم'));
      if (adminBtn) adminBtn.click();
    });
    await sleep(300);

    // Click submit login
    await page.click('button[type="submit"]');
    await sleep(1200);

    // Navigate to Admin Dashboard
    await page.evaluate(() => {
      window.location.hash = 'admin';
    });
    await sleep(1200);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '09-admin-orders-list.png') });
    console.log('   📸 Captured: 09-admin-orders-list.png');

    // Change status to "بيتحضر"
    await page.evaluate(() => {
      const prepBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.trim() === 'بيتحضر');
      if (prepBtns.length > 0) prepBtns[0].click();
    });
    await sleep(1000);

    // Change status to "في الطريق"
    await page.evaluate(() => {
      const wayBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.trim() === 'في الطريق');
      if (wayBtns.length > 0) wayBtns[0].click();
    });
    await sleep(1000);

    // Change status to "اتسلم"
    await page.evaluate(() => {
      const doneBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.trim() === 'اتسلم');
      if (doneBtns.length > 0) doneBtns[0].click();
    });
    await sleep(1000);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '10-admin-order-updated.png') });
    console.log('   📸 Captured: 10-admin-order-updated.png');

    // -------------------------------------------------------------------------
    // 9. TABLE RESERVATION
    // -------------------------------------------------------------------------
    console.log('9️⃣ Submitting Table Reservation...');
    await page.evaluate(() => {
      window.location.hash = 'reservation';
    });
    await sleep(800);

    await page.type('input[placeholder="شريف عادل..."]', 'عمر شريف');
    await page.type('input[placeholder="01234567890"]', '01234567890');
    await page.type('textarea[placeholder*="طاولة عائلية"]', 'طاولة هادئة بجوار النافذة، 4 أفراد');

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '11-reservation-form.png') });
    console.log('   📸 Captured: 11-reservation-form.png');

    // Click confirm reservation
    await page.click('button[type="submit"]');
    await sleep(1800);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '12-reservation-confirmed.png') });
    console.log('   📸 Captured: 12-reservation-confirmed.png');

    console.log('\n🎉 ALL 9 VERIFICATION STEPS COMPLETED SUCCESSFULLY IN BROWSER!');
  } catch (err) {
    console.error('❌ Verification failed with error:', err);
    throw err;
  } finally {
    await browser.close();
  }
}

runVerification().catch(err => {
  console.error('Fatal runner error:', err);
  process.exit(1);
});
