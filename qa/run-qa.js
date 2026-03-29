/**
 * LaCantina SDTQA — Live API Test Runner
 * Probes http://localhost:5000 across all endpoint categories
 * Outputs structured findings to /qa/logs/run.log and returns data for report
 */

import fs   from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const BASE = 'http://localhost:5000';

// ── Logging Setup ──────────────────────────────────────────────────────────
const logsDir    = path.join(__dirname, 'logs');
const reportsDir = path.join(__dirname, 'reports');
if (!fs.existsSync(logsDir))    fs.mkdirSync(logsDir,    { recursive: true });
if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

const logFile = path.join(logsDir, 'run.log');
fs.writeFileSync(logFile, `=== LaCantina QA Run — ${new Date().toISOString()} ===\n\n`);
const log = (msg) => {
  process.stdout.write(msg + '\n');
  fs.appendFileSync(logFile, msg + '\n');
};

// ── HTTP Helpers ───────────────────────────────────────────────────────────
async function req(method, path, body, headers = {}) {
  const url = `${BASE}${path}`;
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
  };
  if (body) opts.body = JSON.stringify(body);
  const t0 = Date.now();
  try {
    const r    = await fetch(url, opts);
    const ms   = Date.now() - t0;
    let json;
    try { json = await r.json(); } catch { json = null; }
    return { status: r.status, json, ms, ok: r.ok };
  } catch (e) {
    return { status: 0, error: e.message, ms: Date.now() - t0, ok: false };
  }
}

const GET  = (p, headers) => req('GET',    p, null,    headers);
const POST = (p, b, h)    => req('POST',   p, b, h);
const PUT  = (p, b, h)    => req('PUT',    p, b, h);
const DEL  = (p, h)       => req('DELETE', p, null, h);

const bearer = (token) => ({ Authorization: `Bearer ${token}` });

// ── Test Collector ─────────────────────────────────────────────────────────
const findings = [];
const summary  = { passed: 0, failed: 0, total: 0 };

function check(name, category, severity, condition, details, reproSteps) {
  summary.total++;
  if (condition) {
    summary.passed++;
    log(`  ✅ PASS  [${category}] ${name}`);
  } else {
    summary.failed++;
    findings.push({ name, category, severity, details, reproSteps, passed: false });
    log(`  ❌ FAIL  [${category}/${severity}] ${name}`);
    log(`           → ${details}`);
  }
  return condition;
}

// ── Main ───────────────────────────────────────────────────────────────────
async function runAll() {

  // ═══════════════════════════════════════════════════════════════════════
  // PHASE 0 — Health Check
  // ═══════════════════════════════════════════════════════════════════════
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log('PHASE 0 — Health Check');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  const health = await GET('/api/health');
  check('Server is reachable', 'API', 'CRITICAL', health.status === 200,
    `Expected 200, got ${health.status}. Server may be down.`,
    'GET /api/health');
  check('Health returns {ok:true}', 'API', 'CRITICAL', health.json?.ok === true,
    `Body: ${JSON.stringify(health.json)}`,
    'GET /api/health → check body.ok');
  if (health.status !== 200) {
    log('\n🔴 Server unreachable — aborting remaining tests');
    return finalize();
  }

  // ═══════════════════════════════════════════════════════════════════════
  // PHASE 1 — Auth: Register + Login
  // ═══════════════════════════════════════════════════════════════════════
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log('PHASE 1 — Auth Tests');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // Valid registration (new  unique email per run)
  const ts = Date.now();
  const regR = await POST('/api/auth/register', {
    name: 'QA Test User', email: `qa${ts}@test.com`, password: 'Password123'
  });
  check('Register with valid data → 201', 'Auth', 'CRITICAL',
    regR.status === 201, `Status: ${regR.status}`, 'POST /api/auth/register with valid payload');
  check('Register response has token', 'Auth', 'HIGH',
    !!regR.json?.token, `Response: ${JSON.stringify(regR.json)}`, 'Check token in register response');
  check('Register response has user object', 'Auth', 'MEDIUM',
    !!regR.json?.user?.id, `Response: ${JSON.stringify(regR.json)}`, 'Check user.id in register response');

  // Duplicate registration
  const dupR = await POST('/api/auth/register', {
    name: 'QA Test User', email: `qa${ts}@test.com`, password: 'Password123'
  });
  check('Duplicate register → 400', 'Auth', 'HIGH',
    dupR.status === 400, `Status: ${dupR.status}`, 'POST same email twice');

  // Missing fields
  const noName = await POST('/api/auth/register', { email: `x${ts}@test.com`, password: 'Password123' });
  check('Register without name → 422', 'Auth', 'MEDIUM',
    noName.status === 422, `Status: ${noName.status}`, 'POST /api/auth/register without name');

  // Weak password (no uppercase)
  const weakPw = await POST('/api/auth/register', { name: 'X', email: `y${ts}@test.com`, password: 'password1' });
  check('Register weak password → 422', 'Auth', 'HIGH',
    weakPw.status === 422, `Status: ${weakPw.status} — weak passwords should be rejected`, 'POST with all-lowercase password');

  // Short password
  const shortPw = await POST('/api/auth/register', { name: 'X', email: `z${ts}@test.com`, password: 'Ab1' });
  check('Register short password → 422', 'Auth', 'HIGH',
    shortPw.status === 422, `Status: ${shortPw.status}`, 'POST with 3-char password');

  // Valid login (demo student seeded)
  const loginR = await POST('/api/auth/login', { email: 'student@demo.com', password: 'Student@123' });
  check('Login with valid credentials → 200', 'Auth', 'CRITICAL',
    loginR.status === 200, `Status: ${loginR.status}`, 'POST /api/auth/login with seeded student');
  const studentToken = loginR.json?.token;
  check('Login returns JWT token', 'Auth', 'CRITICAL',
    !!studentToken, `Response: ${JSON.stringify(loginR.json)}`, 'Check token field in login response');

  // Wrong password
  const badPw = await POST('/api/auth/login', { email: 'student@demo.com', password: 'wrongpass' });
  check('Login wrong password → 401', 'Auth', 'HIGH',
    badPw.status === 401, `Status: ${badPw.status}`, 'POST /api/auth/login with wrong password');

  // Non-existent user
  const noUser = await POST('/api/auth/login', { email: 'nobody@nowhere.com', password: 'Password123' });
  check('Login non-existent user → 401', 'Auth', 'HIGH',
    noUser.status === 401, `Status: ${noUser.status}`, 'POST /api/auth/login with fake email');

  // Empty body
  const emptyLogin = await POST('/api/auth/login', {});
  check('Login empty body → 422', 'Auth', 'MEDIUM',
    emptyLogin.status === 422, `Status: ${emptyLogin.status}`, 'POST /api/auth/login with empty body');

  // /me with valid token
  const meR = await GET('/api/auth/me', bearer(studentToken));
  check('/me with valid token → 200', 'Auth', 'HIGH',
    meR.status === 200, `Status: ${meR.status}`, 'GET /api/auth/me with valid Bearer token');
  check('/me does NOT return password', 'Security', 'CRITICAL',
    !meR.json?.password, `Password field present in /me response: ${JSON.stringify(meR.json)}`, 'Check /me response for password leakage');

  // /me without token
  const meNoAuth = await GET('/api/auth/me');
  check('/me without token → 401', 'Auth', 'CRITICAL',
    meNoAuth.status === 401, `Status: ${meNoAuth.status}`, 'GET /api/auth/me without Authorization header');

  // /me with garbage token
  const meBadToken = await GET('/api/auth/me', bearer('garbage.token.here'));
  check('/me with invalid token → 401', 'Security', 'HIGH',
    meBadToken.status === 401, `Status: ${meBadToken.status}`, 'GET /api/auth/me with malformed JWT');

  // Admin login
  const adminLogin = await POST('/api/auth/login', { email: 'admin@lacantina.com', password: 'Admin@1234' });
  check('Admin login → 200', 'Auth', 'CRITICAL',
    adminLogin.status === 200, `Status: ${adminLogin.status}`, 'POST /api/auth/login with seeded admin');
  const adminToken = adminLogin.json?.token;

  // Owner login
  const ownerLogin = await POST('/api/auth/login', { email: 'owner.southindian@lacantina.com', password: 'Owner@1234' });
  check('Owner login → 200', 'Auth', 'CRITICAL',
    ownerLogin.status === 200, `Status: ${ownerLogin.status}`, 'POST /api/auth/login with seeded stall owner');
  const ownerToken = ownerLogin.json?.token;

  // ═══════════════════════════════════════════════════════════════════════
  // PHASE 2 — Canteen & Stall Public Endpoints
  // ═══════════════════════════════════════════════════════════════════════
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log('PHASE 2 — Canteen / Stall Endpoints');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const canteenList = await GET('/api/canteens');
  check('GET /api/canteens → 200', 'API', 'CRITICAL',
    canteenList.status === 200, `Status: ${canteenList.status}`, 'GET /api/canteens (no auth required)');
  check('Canteen list is non-empty array', 'Logic', 'HIGH',
    Array.isArray(canteenList.json) && canteenList.json.length > 0,
    `Got: ${JSON.stringify(canteenList.json)?.substring(0, 200)}`, 'Verify seeded canteens appear');

  let firstCanteenId = canteenList.json?.[0]?._id;
  check('Canteen objects have _id', 'API', 'MEDIUM',
    !!firstCanteenId, `First canteen: ${JSON.stringify(canteenList.json?.[0])}`, 'Check _id field on canteen');
  check('Canteen objects have name', 'API', 'MEDIUM',
    !!canteenList.json?.[0]?.name, `First canteen: ${JSON.stringify(canteenList.json?.[0])}`, 'Check name field on canteen');
  check('Canteen objects have imageUrl', 'UX', 'MEDIUM',
    !!canteenList.json?.[0]?.imageUrl, `imageUrl missing on canteen — UI will show broken/empty images`,
    'Check imageUrl field on canteen');

  // Stalls for first canteen
  const stallList = firstCanteenId
    ? await GET(`/api/canteens/${firstCanteenId}/stalls`)
    : { status: 0, json: null };
  check('GET /api/canteens/:id/stalls → 200', 'API', 'CRITICAL',
    stallList.status === 200, `Status: ${stallList.status}`, `GET /api/canteens/${firstCanteenId}/stalls`);
  check('Stall list is non-empty array', 'Logic', 'HIGH',
    Array.isArray(stallList.json) && stallList.json.length > 0,
    `Got: ${JSON.stringify(stallList.json)?.substring(0, 200)}`, 'Verify stalls linked to canteen');

  const firstStallId = stallList.json?.[0]?._id;
  check('Stall objects have imageUrl', 'UX', 'MEDIUM',
    !!stallList.json?.[0]?.imageUrl, `imageUrl missing on stall — UI will show broken/empty images`, 'Check imageUrl on stall');

  // Invalid canteen ID
  const badCanteen = await GET('/api/canteens/000000000000000000000000/stalls');
  check('Stalls for non-existent canteen → non-500', 'Logic', 'HIGH',
    badCanteen.status !== 500 && badCanteen.status !== 0,
    `Status: ${badCanteen.status} — server should return 404 or empty, not crash`, 'GET /api/canteens/000.../stalls');

  // Stall menu
  const stallMenu = firstStallId ? await GET(`/api/stalls/${firstStallId}/menu`) : { status: 0, json: null };
  check('GET /api/stalls/:id/menu → 200', 'API', 'CRITICAL',
    stallMenu.status === 200, `Status: ${stallMenu.status}`, `GET /api/stalls/${firstStallId}/menu`);
  check('Stall menu response has stall + menu keys', 'API', 'MEDIUM',
    stallMenu.json?.stall && Array.isArray(stallMenu.json?.menu),
    `Got keys: ${Object.keys(stallMenu.json || {})}`, 'Check structure of stall menu response');
  check('Menu items have imageUrl', 'UX', 'HIGH',
    stallMenu.json?.menu?.length > 0 && !!stallMenu.json.menu[0]?.imageUrl,
    `First item: ${JSON.stringify(stallMenu.json?.menu?.[0])}`, 'Check imageUrl on food items (no images was reported bug)');
  check('Menu items have price > 0', 'Logic', 'HIGH',
    stallMenu.json?.menu?.every(i => i.price > 0),
    `Items: ${JSON.stringify(stallMenu.json?.menu?.map(i => ({n:i.name, p:i.price})))}`, 'All prices positive');

  // Invalid stall
  const badStall = await GET('/api/stalls/000000000000000000000000/menu');
  check('Invalid stall → 404 (not 500)', 'Logic', 'HIGH',
    badStall.status === 404, `Status: ${badStall.status}`, 'GET /api/stalls/000.../menu');

  // Category filter
  const mealFilter = firstStallId ? await GET(`/api/stalls/${firstStallId}/menu?category=Meals`) : { status: 0 };
  check('Stall menu category filter works', 'API', 'MEDIUM',
    mealFilter.status === 200, `Status: ${mealFilter.status}`, `GET /api/stalls/${firstStallId}/menu?category=Meals`);

  // ═══════════════════════════════════════════════════════════════════════
  // PHASE 3 — Cart Endpoints
  // ═══════════════════════════════════════════════════════════════════════
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log('PHASE 3 — Cart Endpoints');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // Cart without auth
  const cartNoAuth = await GET('/api/cart');
  check('GET /api/cart without auth → 401', 'Security', 'CRITICAL',
    cartNoAuth.status === 401, `Status: ${cartNoAuth.status}`, 'GET /api/cart without Authorization header');

  // Cart with auth (student)
  const cartR = await GET('/api/cart', bearer(studentToken));
  check('GET /api/cart with student token → 200', 'API', 'HIGH',
    cartR.status === 200, `Status: ${cartR.status}`, 'GET /api/cart with valid student token');

  // Add to cart with invalid itemId
  const addInvalid = await POST('/api/cart/add', { itemId: 'bad-id', qty: 1 }, bearer(studentToken));
  check('Add non-MongoID itemId → 422', 'Logic', 'HIGH',
    addInvalid.status === 422, `Status: ${addInvalid.status}`, 'POST /api/cart/add with itemId=bad-id');

  // Add with qty=0
  const addZeroQty = firstStallId
    ? await POST('/api/cart/add',
        { itemId: stallMenu.json?.menu?.[0]?._id, qty: 0 },
        bearer(studentToken))
    : { status: 0 };
  check('Add to cart qty=0 → 422', 'Logic', 'HIGH',
    addZeroQty.status === 422, `Status: ${addZeroQty.status}`, 'POST /api/cart/add with qty=0');

  // Add valid item
  const firstItem = stallMenu.json?.menu?.[0];
  let addR = { status: 0 };
  if (firstItem) {
    addR = await POST('/api/cart/add', { itemId: firstItem._id, qty: 2 }, bearer(studentToken));
    check('Add valid item to cart → 200', 'API', 'HIGH',
      addR.status === 200, `Status: ${addR.status}`, `POST /api/cart/add with itemId=${firstItem._id}`);
    check('Cart response has cart object', 'API', 'MEDIUM',
      !!addR.json?.cart, `Response: ${JSON.stringify(addR.json)?.substring(0, 200)}`, 'Check cart key in response');
  }

  // Cross-stall cart protection
  const otherStall = stallList.json?.find(s => s._id !== firstStallId);
  if (otherStall) {
    const otherMenu = await GET(`/api/stalls/${otherStall._id}/menu`);
    const otherItem = otherMenu.json?.menu?.[0];
    if (otherItem) {
      const crossR = await POST('/api/cart/add', { itemId: otherItem._id, qty: 1 }, bearer(studentToken));
      check('Cross-stall add → 400 (single-stall cart enforced)', 'Logic', 'HIGH',
        crossR.status === 400,
        `Status: ${crossR.status} — cart allows items from multiple stalls (should be blocked)`,
        `POST /api/cart/add with item from different stall while cart has items from stall ${firstStallId}`);
    }
  }

  // Add with negative qty
  if (firstItem) {
    const negQty = await POST('/api/cart/add', { itemId: firstItem._id, qty: -1 }, bearer(studentToken));
    check('Add to cart with qty=-1 → 422', 'Logic', 'HIGH',
      negQty.status === 422, `Status: ${negQty.status}`, 'POST /api/cart/add with qty=-1');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // PHASE 4 — Orders
  // ═══════════════════════════════════════════════════════════════════════
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log('PHASE 4 — Order Endpoints');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // List my orders (student)
  const myOrders = await GET('/api/orders', bearer(studentToken));
  check('GET /api/orders (student) → 200', 'API', 'HIGH',
    myOrders.status === 200, `Status: ${myOrders.status}`, 'GET /api/orders with student token');
  check('GET /api/orders returns array', 'API', 'MEDIUM',
    Array.isArray(myOrders.json), `Got: ${JSON.stringify(myOrders.json)?.substring(0, 100)}`, 'Check orders is array');

  // Place order (cart must have item from above)
  const placeR = await POST('/api/orders', {}, bearer(studentToken));
  check('POST /api/orders (place from cart) → 201', 'API', 'HIGH',
    placeR.status === 201, `Status: ${placeR.status} — ${JSON.stringify(placeR.json)?.substring(0, 200)}`,
    'POST /api/orders with student who has items in cart');

  const orderId = placeR.json?.order?._id;
  check('Place order response has order._id', 'API', 'MEDIUM',
    !!orderId, `Response: ${JSON.stringify(placeR.json)?.substring(0, 300)}`, 'Check order._id in place response');

  // Get order status
  if (orderId) {
    const statusR = await GET(`/api/orders/${orderId}/status`, bearer(studentToken));
    check('GET /api/orders/:id/status → 200', 'API', 'HIGH',
      statusR.status === 200, `Status: ${statusR.status}`, `GET /api/orders/${orderId}/status`);
    check('Order status is valid enum value', 'Logic', 'MEDIUM',
      ['Placed','Preparing','Ready','Delivered'].includes(statusR.json?.status),
      `Status value: ${statusR.json?.status}`, 'Check status enum value');
  }

  // Order status without auth
  const orderNoAuth = await GET('/api/orders');
  check('GET /api/orders without auth → 401', 'Security', 'CRITICAL',
    orderNoAuth.status === 401, `Status: ${orderNoAuth.status}`, 'GET /api/orders without token');

  // IDOR: Try to get another user's order
  const adminOrders = await GET('/api/admin/orders', bearer(adminToken));
  if (Array.isArray(adminOrders.json) && adminOrders.json.length > 0) {
    const otherOrder = adminOrders.json.find(o => o.userId?.email !== 'student@demo.com');
    if (otherOrder) {
      const idorR = await GET(`/api/orders/${otherOrder._id}/status`, bearer(studentToken));
      check('IDOR: Student cannot access other user order status → 404', 'Security', 'CRITICAL',
        idorR.status === 404,
        `Status: ${idorR.status} — order ${otherOrder._id} owned by ${otherOrder.userId?.email} is accessible by demo student`,
        `GET /api/orders/${otherOrder._id}/status with different user's token`);
    }
  }

  // Place order with empty cart
  const newStudentReg = await POST('/api/auth/register', {
    name: 'Empty Cart User', email: `emptycart${ts}@test.com`, password: 'Password123'
  });
  if (newStudentReg.json?.token) {
    const emptyPlaceR = await POST('/api/orders', {}, bearer(newStudentReg.json.token));
    check('Place order with empty cart → non-201 (should error)', 'Logic', 'HIGH',
      emptyPlaceR.status !== 201,
      `Status: ${emptyPlaceR.status} — empty cart order should fail`, 'POST /api/orders with user who has no cart items');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // PHASE 5 — Owner Dashboard
  // ═══════════════════════════════════════════════════════════════════════
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log('PHASE 5 — Owner Endpoints');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // Owner menu — ownerToken
  const ownerMenu = await GET('/api/owner/menu', bearer(ownerToken));
  check('GET /api/owner/menu (owner) → 200', 'API', 'HIGH',
    ownerMenu.status === 200, `Status: ${ownerMenu.status}`, 'GET /api/owner/menu with stall_owner token');
  check('Owner menu is array', 'API', 'MEDIUM',
    Array.isArray(ownerMenu.json), `Got: ${JSON.stringify(ownerMenu.json)?.substring(0,100)}`, 'Check response is array');

  // Owner menu with student token (role check)
  const ownerMenuAsStudent = await GET('/api/owner/menu', bearer(studentToken));
  check('GET /api/owner/menu as student → 403', 'Security', 'HIGH',
    ownerMenuAsStudent.status === 403,
    `Status: ${ownerMenuAsStudent.status} — student accessed owner-only route`, 'GET /api/owner/menu with student token');

  // Owner create item — valid
  const createItem = await POST('/api/owner/menu',
    { name: 'QA Test Item', price: 50, category: 'Snacks', isAvailable: true },
    bearer(ownerToken));
  check('Owner create menu item → 201', 'API', 'HIGH',
    createItem.status === 201, `Status: ${createItem.status}`, 'POST /api/owner/menu with valid payload');
  const newItemId = createItem.json?._id;

  // Owner create item — invalid category
  const badCategory = await POST('/api/owner/menu',
    { name: 'Bad Item', price: 50, category: 'Pizza' },
    bearer(ownerToken));
  check('Owner create item invalid category → 422', 'Logic', 'HIGH',
    badCategory.status === 422, `Status: ${badCategory.status}`, "POST /api/owner/menu with category='Pizza'");

  // Owner create item — negative price
  const negPrice = await POST('/api/owner/menu',
    { name: 'Neg Price', price: -10, category: 'Snacks' },
    bearer(ownerToken));
  check('Owner create item negative price → 422', 'Logic', 'HIGH',
    negPrice.status === 422, `Status: ${negPrice.status}`, 'POST /api/owner/menu with price=-10');

  // Owner create item — missing name
  const noNameItem = await POST('/api/owner/menu',
    { price: 50, category: 'Snacks' },
    bearer(ownerToken));
  check('Owner create item missing name → 422', 'Logic', 'MEDIUM',
    noNameItem.status === 422, `Status: ${noNameItem.status}`, 'POST /api/owner/menu without name');

  // Owner orders
  const ownerOrders = await GET('/api/owner/orders', bearer(ownerToken));
  check('GET /api/owner/orders → 200', 'API', 'HIGH',
    ownerOrders.status === 200, `Status: ${ownerOrders.status}`, 'GET /api/owner/orders with owner token');

  // Update item — owner
  if (newItemId) {
    const updItem = await PUT(`/api/owner/menu/${newItemId}`,
      { name: 'QA Test Updated', price: 75, category: 'Meals' },
      bearer(ownerToken));
    check('Owner update menu item → 200', 'API', 'HIGH',
      updItem.status === 200, `Status: ${updItem.status}`, `PUT /api/owner/menu/${newItemId}`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // PHASE 6 — Admin Endpoints
  // ═══════════════════════════════════════════════════════════════════════
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log('PHASE 6 — Admin Endpoints');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // Admin all orders
  check('GET /api/admin/orders → 200', 'API', 'HIGH',
    adminOrders.status === 200, `Status: ${adminOrders.status}`, 'GET /api/admin/orders with admin token');

  // Admin all orders as student
  const adminOrdersAsStudent = await GET('/api/admin/orders', bearer(studentToken));
  check('GET /api/admin/orders as student → 403', 'Security', 'CRITICAL',
    adminOrdersAsStudent.status === 403,
    `Status: ${adminOrdersAsStudent.status} — student accessed admin-only endpoint`,
    'GET /api/admin/orders with student token');

  // Admin all orders as owner
  const adminOrdersAsOwner = await GET('/api/admin/orders', bearer(ownerToken));
  check('GET /api/admin/orders as owner → 403', 'Security', 'HIGH',
    adminOrdersAsOwner.status === 403,
    `Status: ${adminOrdersAsOwner.status} — owner accessed admin-only endpoint`,
    'GET /api/admin/orders with stall_owner token');

  // Admin without auth
  const adminNoAuth = await GET('/api/admin/orders');
  check('GET /api/admin/orders without auth → 401', 'Security', 'CRITICAL',
    adminNoAuth.status === 401, `Status: ${adminNoAuth.status}`, 'GET /api/admin/orders without token');

  // Admin create menu item without stallId (should fail validation)
  const adminCreateItem = await POST('/api/admin/menu',
    { name: 'Admin Menu Item', price: 99, category: 'Meals' },
    bearer(adminToken));
  check('Admin POST /api/admin/menu fails without stallId', 'Logic', 'HIGH',
    adminCreateItem.status === 422,
    `Status: ${adminCreateItem.status} — server allowed creating an orphaned item without a stallId`,
    'POST /api/admin/menu without stallId (missing required field)');

  // Admin create with valid stallId
  if (firstStallId) {
    const adminCreateValid = await POST('/api/admin/menu',
      { name: 'Admin Item Valid', price: 99, category: 'Meals', stallId: firstStallId },
      bearer(adminToken));
    check('Admin POST /api/admin/menu with stallId → 201', 'API', 'MEDIUM',
      adminCreateValid.status === 201, `Status: ${adminCreateValid.status}`,
      `POST /api/admin/menu with stallId=${firstStallId}`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // PHASE 7 — Security Probes
  // ═══════════════════════════════════════════════════════════════════════
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log('PHASE 7 — Security Probes');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  // SQL/NoSQL Injection in email
  const injEmail = await POST('/api/auth/login', { email: { $gt: '' }, password: 'x' });
  check('NoSQL injection in email → not 200', 'Security', 'CRITICAL',
    injEmail.status !== 200,
    `Status: ${injEmail.status} — NoSQL operator in email should not return successful login`,
    'POST /api/auth/login with {$gt:""} as email');

  // XSS in name field
  const xssReg = await POST('/api/auth/register', {
    name: '<script>alert(1)</script>',
    email: `xss${ts}@test.com`,
    password: 'Password123'
  });
  const xssName = xssReg.json?.user?.name;
  check('XSS: Stored script tag should be sanitized or escaped', 'Security', 'HIGH',
    xssName !== '<script>alert(1)</script>',
    `Name stored as-is: "${xssName}" — HTML tags not sanitized in name field`,
    'Register with <script>alert(1)</script> as name, check returned name value');

  // Very long name (DoS / overflow probe)
  const longName = 'A'.repeat(10000);
  const longNameR = await POST('/api/auth/register', {
    name: longName, email: `long${ts}@test.com`, password: 'Password123'
  });
  check('Very long name → not 500 (handled gracefully)', 'Security', 'HIGH',
    longNameR.status !== 500,
    `Status: ${longNameR.status} — server should handle excessively long input without crashing`,
    'POST /api/auth/register with 10000-char name');

  // Order status update to invalid value
  if (orderId) {
    const badStatus = await PUT(`/api/admin/orders/${orderId}/status`,
      { status: 'HACKED' }, bearer(adminToken));
    check('Order status invalid value → 422', 'Logic', 'HIGH',
      badStatus.status === 422, `Status: ${badStatus.status}`, `PUT /api/admin/orders/${orderId}/status with status=HACKED`);
  }

  // Role escalation: register as admin
  const escalReg = await POST('/api/auth/register', {
    name: 'Hacker', email: `hacker${ts}@test.com`, password: 'Password123', role: 'admin'
  });
  // Then check if the registered user actually has admin role
  if (escalReg.json?.token) {
    const escalMe = await GET('/api/auth/me', bearer(escalReg.json.token));
    check('Role escalation: register with role=admin → role is student', 'Security', 'CRITICAL',
      escalMe.json?.role !== 'admin',
      `Registered with role=admin and got role=${escalMe.json?.role} — privilege escalation possible!`,
      'POST /api/auth/register with role:admin in body, then GET /api/auth/me to check actual role');
  }

  // Order from non-existent route (404 handling)
  const unknownRoute = await GET('/api/nonexistent');
  check('Unknown route → 404', 'API', 'LOW',
    unknownRoute.status === 404, `Status: ${unknownRoute.status}`, 'GET /api/nonexistent');
  check('404 response does not leak stack trace', 'Security', 'MEDIUM',
    !JSON.stringify(unknownRoute.json || {}).includes('at Object.'),
    `Response: ${JSON.stringify(unknownRoute.json)?.substring(0, 300)}`, '404 response body for stack trace');

  // ═══════════════════════════════════════════════════════════════════════
  // PHASE 8 — Order State Machine
  // ═══════════════════════════════════════════════════════════════════════
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log('PHASE 8 — Logic / State Machine');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  if (orderId && adminToken) {
    // Attempt invalid jump from Placed directly to Delivered
    const skipR = await PUT(`/api/admin/orders/${orderId}/status`,
      { status: 'Delivered' }, bearer(adminToken));
    check('State machine prevents skipping states (Placed -> Delivered)', 'Logic', 'HIGH',
      skipR.status === 400,
      `Status: ${skipR.status} — admin allowed to jump Placed→Delivered. State machine failed.`,
      `PUT /api/admin/orders/${orderId}/status with status=Delivered while order is Placed`);

    // Advance order legally to Delivered
    await PUT(`/api/admin/orders/${orderId}/status`, { status: 'Preparing' }, bearer(adminToken));
    await PUT(`/api/admin/orders/${orderId}/status`, { status: 'Ready' }, bearer(adminToken));
    await PUT(`/api/admin/orders/${orderId}/status`, { status: 'Delivered' }, bearer(adminToken));

    // Attempt invalid reverse order status
    const regressR = await PUT(`/api/admin/orders/${orderId}/status`,
      { status: 'Placed' }, bearer(adminToken));
    check('State machine prevents backward transition (Delivered -> Placed)', 'Logic', 'HIGH',
      regressR.status === 400,
      `Status: ${regressR.status} — server allowed backward transition.`,
      `PUT /api/admin/orders/${orderId}/status with status=Placed after it was set to Delivered`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  return finalize();
}

function finalize() {
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  log(`SUMMARY: ${summary.passed} passed / ${summary.failed} failed / ${summary.total} total`);
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // Save structured findings
  const data = { generatedAt: new Date().toISOString(), summary, findings };
  fs.writeFileSync(path.join(__dirname, 'logs', 'findings.json'), JSON.stringify(data, null, 2));
  log(`Findings written to qa/logs/findings.json`);
  return data;
}

runAll().catch(console.error);
