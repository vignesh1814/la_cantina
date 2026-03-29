/**
 * seed.js — Production-quality database seeder for LaCantina
 * Run: node seed.js
 * Safe to run multiple times (reset + seed)
 */

const mongoose = require('mongoose');
require('dotenv').config();

const Canteen  = require('./models/Canteen.model');
const Stall    = require('./models/Stall.model');
const FoodItem = require('./models/FoodItem.model');
const User     = require('./models/User.model');
const Cart     = require('./models/Cart.model');
const Order    = require('./models/Order.model');

// ─── Helpers ───────────────────────────────────────────────────────────────
const rnd  = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr)      => arr[rnd(0, arr.length - 1)];

// ─── Image URLs (Unsplash, always-public, properly sized) ──────────────────
const CANTEEN_IMAGES = [
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1200',
];

const STALL_IMAGES = {
  'South Indian':   'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&q=80&w=800',
  'North Indian':   'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&q=80&w=800',
  'Fast Food':      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800',
  'Juice & Shakes': 'https://images.unsplash.com/photo-1543362906-acfc16c67564?auto=format&fit=crop&q=80&w=800',
  'Chinese Corner': 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=800',
  'Snacks Bakery':  'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=800',
};

const FOOD_IMAGES = {
  // South Indian
  'Idli':               'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&q=80&w=400',
  'Masala Dosa':        'https://images.unsplash.com/photo-1565299507177-b0ac66763828?auto=format&fit=crop&q=80&w=400',
  'Pongal':             'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&q=80&w=400',
  'Uttapam':            'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&q=80&w=400',
  'Vada':               'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&q=80&w=400',
  'Sambar Rice':        'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&q=80&w=400',
  'Rava Upma':          'https://images.unsplash.com/photo-1542282811-9899f3292d83?auto=format&fit=crop&q=80&w=400',
  // North Indian
  'Dal Makhani':        'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&q=80&w=400',
  'Paneer Butter Masala':'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400',
  'Roti':               'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&q=80&w=400',
  'Chole Bhature':      'https://images.unsplash.com/photo-1626500155539-c09bbf5e9f1e?auto=format&fit=crop&q=80&w=400',
  'Rajma Chawal':       'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400',
  'Aloo Paratha':       'https://images.unsplash.com/photo-1626276025764-9cc7e0960cd4?auto=format&fit=crop&q=80&w=400',
  'Jeera Rice':         'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&q=80&w=400',
  // Fast Food
  'Cheese Burger':      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400',
  'Veg Burger':         'https://images.unsplash.com/photo-1550950158-d0d960dff596?auto=format&fit=crop&q=80&w=400',
  'French Fries':       'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&q=80&w=400',
  'Peri Peri Fries':    'https://images.unsplash.com/photo-1630431341973-02e1b662ec35?auto=format&fit=crop&q=80&w=400',
  'Grilled Sandwich':   'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&q=80&w=400',
  'Club Sandwich':      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&q=80&w=400',
  'Fried Chicken':      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&q=80&w=400',
  // Juice & Shakes
  'Cold Coffee':        'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=400',
  'Mango Lassi':        'https://images.unsplash.com/photo-1543362906-acfc16c67564?auto=format&fit=crop&q=80&w=400',
  'Strawberry Shake':   'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?auto=format&fit=crop&q=80&w=400',
  'Lemon Iced Tea':     'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=400',
  'Watermelon Juice':   'https://images.unsplash.com/photo-1516987736861-1b3e8e0e7f7f?auto=format&fit=crop&q=80&w=400',
  'Oreo Milkshake':     'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&q=80&w=400',
  'Tender Coconut':     'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&q=80&w=400',
  // Chinese
  'Veg Fried Rice':     'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&q=80&w=400',
  'Egg Fried Rice':     'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=400',
  'Hakka Noodles':      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=400',
  'Veg Manchurian':     'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=400',
  'Spring Rolls':       'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&q=80&w=400',
  'Chicken Fried Rice': 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&q=80&w=400',
  // Snacks
  'Samosa':             'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&q=80&w=400',
  'Bread Omelette':     'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&q=80&w=400',
  'Pav Bhaji':          'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&q=80&w=400',
  'Aloo Tikki':         'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&q=80&w=400',
  'Vada Pav':           'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&q=80&w=400',
  'Chocolate Brownie':  'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=400',
  'Paneer Biryani':     'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&q=80&w=400',
};

const fallbackImg = (name) =>
  FOOD_IMAGES[name] ||
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400';

// ─── STALL DEFINITIONS ────────────────────────────────────────────────────
const STALL_DEFS = [
  // Annapurna Canteen (index 0)
  { name: 'South Indian Tiffins', type: 'South Indian',   canteen: 0 },
  { name: 'North Indian Meals',   type: 'North Indian',   canteen: 0 },
  { name: 'Snacks & Bakery',      type: 'Snacks Bakery',  canteen: 0 },
  { name: 'Juice Bar',            type: 'Juice & Shakes', canteen: 0 },
  // PEB Canteen (index 1)
  { name: 'Burger Point',         type: 'Fast Food',      canteen: 1 },
  { name: 'Chinese Corner',       type: 'Chinese Corner', canteen: 1 },
  { name: 'Fresh Sips',           type: 'Juice & Shakes', canteen: 1 },
  { name: 'Annapurna Express',    type: 'South Indian',   canteen: 1 },
  // CocoCola Food Court (index 2)
  { name: 'Spice Kitchen',        type: 'North Indian',   canteen: 2 },
  { name: 'Wok & Roll',           type: 'Chinese Corner', canteen: 2 },
  { name: 'Street Bites',         type: 'Snacks Bakery',  canteen: 2 },
  { name: 'Shake Station',        type: 'Juice & Shakes', canteen: 2 },
  { name: 'Dosa Express',         type: 'South Indian',   canteen: 2 },
  { name: 'Burger Barn',          type: 'Fast Food',      canteen: 2 },
];

// ─── FOOD ITEM DEFINITIONS per stall type ────────────────────────────────
const FOOD_BY_TYPE = {
  'South Indian': [
    { name: 'Idli',       price: 30,  category: 'Snacks',    desc: '2 soft idlis served with sambar and coconut chutney' },
    { name: 'Masala Dosa', price: 60, category: 'Meals',     desc: 'Crispy dosa with spiced potato filling and chutneys' },
    { name: 'Pongal',     price: 50,  category: 'Meals',     desc: 'Rice and lentil porridge garnished with ghee and cashews' },
    { name: 'Uttapam',    price: 55,  category: 'Meals',     desc: 'Thick rice pancake topped with onions, tomatoes and chilli' },
    { name: 'Vada',       price: 25,  category: 'Snacks',    desc: 'Crispy savoury doughnut made from urad dal batter' },
    { name: 'Sambar Rice', price: 70, category: 'Meals',     desc: 'Rice mixed with tangy sambar and a dollop of ghee' },
    { name: 'Rava Upma',  price: 40,  category: 'Snacks',    desc: 'Semolina porridge cooked with vegetables and spices' },
    { name: 'Filter Coffee', price: 25, category: 'Beverages', desc: 'Traditional South Indian filter coffee with frothy milk' },
    { name: 'Paneer Biryani', price: 120, category: 'Meals', desc: 'Fragrant basmati rice layered with spiced paneer' },
  ],
  'North Indian': [
    { name: 'Dal Makhani', price: 90,  category: 'Meals',   desc: 'Slow-cooked black lentils in rich tomato butter gravy' },
    { name: 'Paneer Butter Masala', price: 110, category: 'Meals', desc: 'Paneer cubes in velvety tomato and cream sauce' },
    { name: 'Roti',        price: 10,  category: 'Snacks',  desc: 'Freshly baked whole wheat flatbread' },
    { name: 'Chole Bhature', price: 80, category: 'Meals',  desc: 'Spiced chickpea curry with fluffy deep-fried bread' },
    { name: 'Rajma Chawal', price: 85,  category: 'Meals',  desc: 'Kidney bean curry served with steamed rice' },
    { name: 'Aloo Paratha', price: 50,  category: 'Meals',  desc: 'Whole wheat flatbread stuffed with spiced mashed potato' },
    { name: 'Jeera Rice',   price: 60,  category: 'Meals',  desc: 'Basmati rice tempered with cumin and butter' },
    { name: 'Lassi',        price: 45,  category: 'Beverages', desc: 'Chilled sweet yogurt drink topped with cream' },
    { name: 'Masala Chai',  price: 20,  category: 'Beverages', desc: 'Spiced tea brewed with ginger, cardamom and milk' },
  ],
  'Fast Food': [
    { name: 'Cheese Burger',   price: 90,  category: 'Meals',  desc: 'Juicy beef-style patty with cheddar, lettuce and special sauce' },
    { name: 'Veg Burger',      price: 70,  category: 'Meals',  desc: 'Crispy veggie patty loaded with crunchy veggies and mayo' },
    { name: 'French Fries',    price: 55,  category: 'Snacks', desc: 'Golden crispy fries lightly salted — classic side' },
    { name: 'Peri Peri Fries', price: 65,  category: 'Snacks', desc: 'Fries tossed in fiery peri-peri seasoning' },
    { name: 'Grilled Sandwich', price: 80, category: 'Snacks', desc: 'Multi-layer grilled sandwich with veggies and cheese' },
    { name: 'Club Sandwich',   price: 95,  category: 'Meals',  desc: 'Triple-decker sandwich with egg, cheese and salad' },
    { name: 'Fried Chicken',   price: 120, category: 'Meals',  desc: 'Crunchy fried chicken pieces seasoned with herbs' },
    { name: 'Chocolate Shake', price: 80,  category: 'Beverages', desc: 'Thick chocolate milkshake topped with whipped cream' },
  ],
  'Juice & Shakes': [
    { name: 'Cold Coffee',      price: 75,  category: 'Beverages', desc: 'Chilled coffee blended with milk and ice cream' },
    { name: 'Mango Lassi',      price: 65,  category: 'Beverages', desc: 'Thick mango and yogurt drink, lightly sweetened' },
    { name: 'Strawberry Shake', price: 80,  category: 'Beverages', desc: 'Fresh strawberry blended with milk and vanilla ice cream' },
    { name: 'Lemon Iced Tea',   price: 50,  category: 'Beverages', desc: 'Refreshing black tea with lemon and mint over ice' },
    { name: 'Watermelon Juice', price: 55,  category: 'Beverages', desc: 'Fresh-pressed watermelon juice, served chilled' },
    { name: 'Oreo Milkshake',   price: 90,  category: 'Beverages', desc: 'Creamy milkshake blended with crushed Oreo cookies' },
    { name: 'Tender Coconut',   price: 60,  category: 'Beverages', desc: 'Fresh tender coconut water served straight from the shell' },
    { name: 'Mixed Fruit Juice', price: 70, category: 'Beverages', desc: 'Seasonal fruits blended fresh without added sugar' },
  ],
  'Chinese Corner': [
    { name: 'Veg Fried Rice',     price: 100, category: 'Meals',  desc: 'Wok-tossed rice with mixed vegetables and soy sauce' },
    { name: 'Egg Fried Rice',     price: 110, category: 'Meals',  desc: 'Classic egg fried rice with a smoky wok flavour' },
    { name: 'Hakka Noodles',      price: 100, category: 'Meals',  desc: 'Stir-fried noodles tossed with veggies and chilli sauce' },
    { name: 'Veg Manchurian',     price: 90,  category: 'Snacks', desc: 'Deep-fried veggie balls in tangy Manchurian sauce' },
    { name: 'Spring Rolls',       price: 70,  category: 'Snacks', desc: 'Crispy rolls stuffed with seasoned cabbage and noodles' },
    { name: 'Chicken Fried Rice', price: 130, category: 'Meals',  desc: 'Fried rice loaded with juicy chicken pieces' },
    { name: 'Kung Pao Noodles',   price: 120, category: 'Meals',  desc: 'Noodles in spicy peanut-ginger Kung Pao sauce' },
    { name: 'Honey Chilli Potato', price: 80, category: 'Snacks', desc: 'Crispy potato fingers tossed in sweet chilli glaze' },
  ],
  'Snacks Bakery': [
    { name: 'Samosa',          price: 20,  category: 'Snacks', desc: 'Golden pastry stuffed with spiced potato and peas' },
    { name: 'Bread Omelette',  price: 45,  category: 'Snacks', desc: 'Fluffy egg omelette sandwiched in buttered bread slices' },
    { name: 'Pav Bhaji',       price: 70,  category: 'Meals',  desc: 'Mashed vegetable bhaji served with buttery pav buns' },
    { name: 'Aloo Tikki',      price: 30,  category: 'Snacks', desc: 'Shallow-fried potato patties with mint and tamarind chutney' },
    { name: 'Vada Pav',        price: 25,  category: 'Snacks', desc: 'Mumbai-style spiced potato dumpling in a soft bun' },
    { name: 'Chocolate Brownie', price: 55, category: 'Snacks', desc: 'Fudgy chocolate brownie, warm and gooey in the centre' },
    { name: 'Veg Puff',        price: 25,  category: 'Snacks', desc: 'Flaky pastry stuffed with spiced mixed vegetables' },
    { name: 'Boiled Egg',      price: 20,  category: 'Snacks', desc: 'Perfectly boiled egg with a sprinkle of spice powder' },
    { name: 'Masala Bun',      price: 15,  category: 'Snacks', desc: 'Soft bun spread with spicy masala butter' },
  ],
};

// ─── STUDENT NAMES ────────────────────────────────────────────────────────
const STUDENT_NAMES = [
  'Arjun Sharma', 'Priya Menon', 'Karthik Rajan', 'Ananya Nair', 'Rohit Verma',
  'Sneha Iyer', 'Vikram Pillai', 'Deepika Krishnaswamy', 'Aditya Singh', 'Kavitha Subramaniam',
  'Rahul Reddy', 'Pooja Chandrasekaran', 'Suresh Patel', 'Meenakshi Balakrishnan', 'Nikhil Joshi',
  'Divya Raghunathan', 'Sanjay Kumar', 'Lakshmi Venkataraman', 'Ashwin Bhat', 'Ritu Mishra',
  'Gopal Nair', 'Swati Sharma', 'Manoj Pillai', 'Revathi Ramanathan', 'Harish Gupta',
  'Sunita Krishnan', 'Pranav Sood', 'Archana Murthy', 'Varun Kapoor', 'Preethi Chandrasekar',
];

async function seed() {
  try {
    console.log('\n🌱 LaCantina Database Seeder');
    console.log('━'.repeat(50));
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/canteen');
    console.log('✅ Connected\n');

    // ── RESET ──────────────────────────────────────────────────────────────
    console.log('🧹 Clearing existing data...');
    await Promise.all([
      Canteen.deleteMany({}), Stall.deleteMany({}), FoodItem.deleteMany({}),
      User.deleteMany({}),    Cart.deleteMany({}),   Order.deleteMany({}),
    ]);
    console.log('✅ Cleared\n');

    // ── ADMINS ─────────────────────────────────────────────────────────────
    // DECISION: Use User.create() (not insertMany) so Mongoose pre-save bcrypt hook fires.
    // insertMany bypasses hooks — passwords would be stored as plaintext.
    console.log('👤 Creating admin users...');
    const admins = await User.create([
      { name: 'Super Admin',    email: 'admin@lacantina.com',   password: 'Admin@1234', role: 'admin' },
      { name: 'Campus Manager', email: 'manager@lacantina.com', password: 'Admin@1234', role: 'admin' },
    ]);

    // ── STALL OWNERS ───────────────────────────────────────────────────────
    console.log('🧑‍🍳 Creating stall owner users...');
    const ownerDefs = [
      { name: 'Murugan Krishnan',    email: 'owner.southindian@lacantina.com' },
      { name: 'Ramesh Gupta',        email: 'owner.northindian@lacantina.com' },
      { name: 'Snehalatha Devi',     email: 'owner.snacks@lacantina.com' },
      { name: 'Farhan Ahmed',        email: 'owner.juicebar@lacantina.com' },
      { name: 'Kevin D\'Souza',      email: 'owner.burgers@lacantina.com' },
      { name: 'Chan Wei Lin',        email: 'owner.chinese@lacantina.com' },
      { name: 'Sunita Pillai',       email: 'owner.freshsips@lacantina.com' },
      { name: 'Arunachalam S',       email: 'owner.annexpres@lacantina.com' },
      { name: 'Nalini Raghunathan',  email: 'owner.spicekitchen@lacantina.com' },
      { name: 'Zhang Wei',           email: 'owner.wokroll@lacantina.com' },
      { name: 'Mani Balasubramaniam', email: 'owner.streetbites@lacantina.com' },
      { name: 'Yusuf Ibrahim',       email: 'owner.shakestation@lacantina.com' },
      { name: 'Dhanashri Patil',     email: 'owner.dosaexpress@lacantina.com' },
      { name: 'Thomas Varghese',     email: 'owner.burgerbarn@lacantina.com' },
    ];
    // Create one-by-one so pre-save bcrypt hook runs on each
    const owners = [];
    for (const def of ownerDefs) {
      owners.push(await User.create({ ...def, password: 'Owner@1234', role: 'stall_owner' }));
    }

    // ── STUDENTS ───────────────────────────────────────────────────────────
    // DECISION: Use User.create() one-by-one so Mongoose pre-save bcrypt hook fires.
    console.log('🎓 Creating student users...');
    const students = [];
    for (let i = 0; i < STUDENT_NAMES.length; i++) {
      const name = STUDENT_NAMES[i];
      students.push(await User.create({
        name,
        email: `${name.toLowerCase().replace(/\s+/g, '.').replace(/'/g, '')}${i}@student.campus.edu`,
        password: 'Student@123',
        role: 'student',
      }));
    }
    // Quick-access demo student
    const demoStudent = await User.create({
      name: 'Demo Student', email: 'student@demo.com', password: 'Student@123', role: 'student'
    });
    // QA-harness seeded student (used by /qa generated tests)
    const qaStudent = await User.create({
      name: 'QA Student', email: 'student@test.com', password: 'Password123', role: 'student'
    });

    // ── CANTEENS ───────────────────────────────────────────────────────────
    console.log('🏫 Creating canteens...');
    const canteenDocs = [
      { name: 'Annapurna Canteen',   imageUrl: CANTEEN_IMAGES[0] },
      { name: 'PEB Canteen',         imageUrl: CANTEEN_IMAGES[1] },
      { name: 'CocoCola Food Court', imageUrl: CANTEEN_IMAGES[2] },
    ];
    const canteens = await Canteen.create(canteenDocs);

    // ── STALLS ─────────────────────────────────────────────────────────────
    console.log('🍽  Creating stalls...');
    const stallDocs = STALL_DEFS.map((def, i) => ({
      name:      def.name,
      canteenId: canteens[def.canteen]._id,
      ownerId:   owners[i]?._id ?? owners[0]._id,
      imageUrl:  STALL_IMAGES[def.type] || STALL_IMAGES['Fast Food'],
      isActive:  true,
    }));
    const stalls = await Stall.create(stallDocs);

    // ── FOOD ITEMS ─────────────────────────────────────────────────────────
    console.log('🍔 Creating food items...');
    const allFoodItems = [];
    for (let i = 0; i < STALL_DEFS.length; i++) {
      const stallType  = STALL_DEFS[i].type;
      const items = FOOD_BY_TYPE[stallType] || FOOD_BY_TYPE['Snacks Bakery'];
      for (const item of items) {
        allFoodItems.push({
          name:        item.name,
          stallId:     stalls[i]._id,
          price:       item.price,
          category:    item.category,
          isAvailable: true,
          imageUrl:    fallbackImg(item.name),
          // description field not in schema — used only for context
        });
      }
    }
    const foodItems = await FoodItem.create(allFoodItems);

    // ── ORDERS ─────────────────────────────────────────────────────────────
    console.log('📦 Creating orders...');
    const allStudents = [...students, demoStudent, qaStudent];
    const statuses    = ['Placed', 'Preparing', 'Ready', 'Delivered'];
    const orders      = [];

    // Simulate 80 realistic orders
    const now = new Date();
    for (let i = 0; i < 80; i++) {
      const user   = pick(allStudents);
      const stall  = pick(stalls);

      // Get food items for this stall
      const stallItems = foodItems.filter(f => f.stallId.toString() === stall._id.toString());
      if (!stallItems.length) continue;

      const numItems  = rnd(1, Math.min(4, stallItems.length));
      const selected  = [];
      const usedIdx   = new Set();
      for (let j = 0; j < numItems; j++) {
        let idx;
        do { idx = rnd(0, stallItems.length - 1); } while (usedIdx.has(idx));
        usedIdx.add(idx);
        selected.push(stallItems[idx]);
      }

      const orderItems = selected.map(item => ({
        itemId: item._id,
        name:   item.name,
        price:  item.price,
        qty:    rnd(1, 3),
      }));
      const totalPrice = orderItems.reduce((sum, it) => sum + it.price * it.qty, 0);

      // Realistic timestamps — spread over last 7 days
      const daysAgo  = rnd(0, 6);
      const hoursAgo = pick([8, 9, 10, 11, 12, 13, 14, 15, 16, 17]); // peak canteen hours
      const createdAt = new Date(now);
      createdAt.setDate(now.getDate() - daysAgo);
      createdAt.setHours(hoursAgo, rnd(0, 59), rnd(0, 59), 0);

      // Weight: more orders are delivered (realistic)
      const statusWeighted = i < 60 ? 'Delivered' : pick(['Placed', 'Preparing', 'Ready']);

      orders.push({
        userId:        user._id,
        stallId:       stall._id,
        items:         orderItems,
        totalPrice,
        status:        statusWeighted,
        estimatedMins: rnd(5, 20),
        createdAt,
        updatedAt:     new Date(createdAt.getTime() + rnd(5, 25) * 60000),
      });
    }
    await Order.create(orders);

    // ── SUMMARY ────────────────────────────────────────────────────────────
    console.log('\n');
    console.log('━'.repeat(50));
    console.log('✅ SEEDING COMPLETE 🎉');
    console.log('━'.repeat(50));
    console.log(`📍 ${canteens.length} canteens created`);
    console.log(`🍽  ${stalls.length} stalls created`);
    console.log(`🍔 ${allFoodItems.length} food items created`);
    console.log(`👤 ${2 + owners.length + students.length + 2} users created`);
    console.log(`   ├─ ${admins.length} admins`);
    console.log(`   ├─ ${owners.length} stall owners`);
    console.log(`   └─ ${students.length + 2} students`);
    console.log(`📦 ${orders.length} orders created`);
    console.log('━'.repeat(50));
    console.log('\n🔑 DEMO CREDENTIALS');
    console.log('━'.repeat(50));
    console.log('🔴 Admin:       admin@lacantina.com     / Admin@1234');
    console.log('🟡 Stall Owner: owner.southindian@lacantina.com / Owner@1234');
    console.log('🟢 Student:     student@demo.com         / Student@123');
    console.log('🔵 QA Student:  student@test.com         / Password123');
    console.log('━'.repeat(50));
    console.log('');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Seeding error:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
}

seed();
