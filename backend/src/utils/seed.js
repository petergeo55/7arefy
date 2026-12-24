'use strict';
// src/utils/seed.js
// Run with: npm run seed
// Requires migrations to have run first: npm run migrate

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const {
  sequelize,
  User,
  Category,
  WorkerProfile,
  WorkerService,
  Booking,
  Review,
  Conversation,
  Message,
} = require('../../models');

// ─── Data ─────────────────────────────────────────────────────────

const CATEGORIES = [
  { name: 'Electrician',   name_ar: 'كهربائي',      icon: '⚡', sort_order: 1 },
  { name: 'Plumber',       name_ar: 'سباك',          icon: '🔧', sort_order: 2 },
  { name: 'Carpenter',     name_ar: 'نجار',          icon: '🪚', sort_order: 3 },
  { name: 'Painter',       name_ar: 'نقاش',          icon: '🎨', sort_order: 4 },
  { name: 'AC Technician', name_ar: 'فني تكييف',     icon: '❄️', sort_order: 5 },
  { name: 'Tiler',         name_ar: 'فني سيراميك',   icon: '🏠', sort_order: 6 },
  { name: 'Welder',        name_ar: 'حداد',          icon: '🔩', sort_order: 7 },
  { name: 'Cleaner',       name_ar: 'عامل نظافة',    icon: '🧹', sort_order: 8 },
  { name: 'Gardener',      name_ar: 'حداقي',         icon: '🌱', sort_order: 9 },
  { name: 'Mason',         name_ar: 'بناء',          icon: '🧱', sort_order: 10 },
];

const LOCATIONS = [
  { city: 'Nasr City',   lat: 30.0626, lng: 31.3219 },
  { city: 'Heliopolis',  lat: 30.0944, lng: 31.3228 },
  { city: 'Maadi',       lat: 29.9602, lng: 31.2569 },
  { city: 'Zamalek',     lat: 30.0618, lng: 31.2194 },
  { city: 'Dokki',       lat: 30.0393, lng: 31.2115 },
  { city: 'Giza',        lat: 30.0131, lng: 31.2089 },
  { city: 'Mohandessin', lat: 30.0571, lng: 31.1999 },
  { city: 'New Cairo',   lat: 30.0098, lng: 31.4764 },
  { city: 'Sheikh Zayed',lat: 30.0333, lng: 30.9667 },
  { city: 'Rehab City',  lat: 30.0597, lng: 31.4926 },
  { city: 'October City',lat: 29.9285, lng: 30.9188 },
  { city: 'Obour City',  lat: 30.2042, lng: 31.4752 },
];

const WORKERS = [
  { name: 'Mohamed Hassan',  name_ar: 'محمد حسن',     phone: '01001234567', cat: 0, exp: 12, rating: 4.9, jobs: 127, hourly: 150, top: true,  loc: 0, resp: 10, bio: 'Professional electrician with 12 years experience. Certified by the Egyptian Electrical Syndicate.', bio_ar: 'كهربائي محترف بخبرة 12 سنة. حاصل على شهادة من نقابة الكهربائيين المصرية.' },
  { name: 'Khalid Ahmed',    name_ar: 'خالد أحمد',    phone: '01012345678', cat: 1, exp:  8, rating: 4.7, jobs:  89, hourly: 120, top: false, loc: 1, resp: 15, bio: 'Expert plumber specializing in leak detection and bathroom installations.', bio_ar: 'سباك خبير متخصص في كشف التسريبات وتركيب الحمامات.' },
  { name: 'Samir Ragab',     name_ar: 'سمير رجب',     phone: '01023456789', cat: 2, exp: 15, rating: 4.5, jobs:  63, hourly: 200, top: false, loc: 2, resp: 20, bio: 'Master carpenter: custom furniture, kitchen cabinets, interior woodwork.', bio_ar: 'نجار متقدم: أثاث مخصص، خزائن مطبخ، أعمال خشبية داخلية.' },
  { name: 'Omar Mahmoud',    name_ar: 'عمر محمود',    phone: '01034567890', cat: 3, exp: 10, rating: 4.8, jobs: 104, hourly: 180, top: true,  loc: 3, resp: 12, bio: 'Professional painter: interior, exterior, wallpaper, texture finishes.', bio_ar: 'نقاش محترف: طلاء داخلي وخارجي، ورق جدران، تشطيبات.' },
  { name: 'Ahmed Ali',       name_ar: 'أحمد علي',     phone: '01045678901', cat: 4, exp:  7, rating: 4.6, jobs:  78, hourly: 160, top: false, loc: 4, resp: 18, bio: 'AC technician: installation, maintenance and repair of all brands.', bio_ar: 'فني تكييف: تركيب وصيانة وإصلاح جميع الماركات.' },
  { name: 'Youssef Ibrahim', name_ar: 'يوسف إبراهيم', phone: '01056789012', cat: 0, exp:  6, rating: 4.4, jobs:  52, hourly: 130, top: false, loc: 5, resp: 25, bio: 'Qualified electrician for all types of electrical work.', bio_ar: 'كهربائي مؤهل لجميع أنواع الأعمال الكهربائية.' },
  { name: 'Mostafa Samir',   name_ar: 'مصطفى سمير',   phone: '01067890123', cat: 5, exp:  9, rating: 4.7, jobs:  95, hourly: 170, top: true,  loc: 6, resp: 14, bio: 'Expert tiler: ceramic, porcelain and marble for kitchens and bathrooms.', bio_ar: 'فني سيراميك: بلاط ورخام للمطابخ والحمامات.' },
  { name: 'Tarek Mohamed',   name_ar: 'طارق محمد',    phone: '01078901234', cat: 1, exp: 11, rating: 4.5, jobs:  71, hourly: 140, top: false, loc: 7, resp: 22, bio: 'Plumbing specialist, residential and commercial. Emergency 24/7.', bio_ar: 'متخصص سباكة سكنية وتجارية. طوارئ 24/7.' },
  { name: 'Hossam Nasser',   name_ar: 'حسام ناصر',    phone: '01089012345', cat: 6, exp: 14, rating: 4.3, jobs:  47, hourly: 190, top: false, loc: 8, resp: 30, bio: 'Certified welder: steel structures, gates, stairs, custom metalwork.', bio_ar: 'حداد معتمد: هياكل فولاذية، بوابات، سلالم، أعمال معدنية.' },
  { name: 'Adel Farouk',     name_ar: 'عادل فاروق',   phone: '01090123456', cat: 7, exp:  5, rating: 4.2, jobs:  38, hourly: 100, top: false, loc: 9, resp: 20, bio: 'Professional cleaning for homes, offices and post-construction.', bio_ar: 'تنظيف احترافي للمنازل والمكاتب وما بعد البناء.' },
  { name: 'Karim Saber',     name_ar: 'كريم صابر',    phone: '01101234567', cat: 2, exp:  8, rating: 4.6, jobs:  68, hourly: 210, top: false, loc: 10, resp: 16, bio: 'Carpenter: wardrobes, kitchen units, office furniture.', bio_ar: 'نجار: خزانات مدمجة، وحدات مطبخ، أثاث مكاتب.' },
  { name: 'Walid Hamid',     name_ar: 'وليد حامد',    phone: '01112345678', cat: 4, exp: 12, rating: 4.8, jobs: 112, hourly: 175, top: true,  loc: 11, resp: 11, bio: 'AC specialist: LG, Samsung, Carrier, Daikin and all major brands.', bio_ar: 'متخصص تكييف بخبرة 12 سنة في جميع الماركات الكبرى.' },
  { name: 'Nasser Fouad',    name_ar: 'ناصر فؤاد',    phone: '01123456789', cat: 9, exp: 20, rating: 4.4, jobs:  56, hourly: 220, top: false, loc: 0, resp: 25, bio: 'Experienced mason: bricklaying, plastering and renovation.', bio_ar: 'بنّاء متمرس: بناء بالطوب، جص، تجديد.' },
  { name: 'Amr Salah',       name_ar: 'عمرو صلاح',    phone: '01134567890', cat: 3, exp:  6, rating: 4.3, jobs:  41, hourly: 160, top: false, loc: 1, resp: 28, bio: 'Painter and decorator: finishes, stenciling and wallpaper.', bio_ar: 'نقاش ومزين: تشطيبات وورق جدران.' },
  { name: 'Ramy Tamer',      name_ar: 'رامي تامر',    phone: '01145678901', cat: 8, exp:  8, rating: 4.5, jobs:  60, hourly: 130, top: false, loc: 2, resp: 20, bio: 'Gardener: lawn care, tree trimming and garden design.', bio_ar: 'حدائقي: عناية بالنباتات وتصميم حدائق.' },
  { name: 'Fady Girgis',     name_ar: 'فادي جرجس',    phone: '01156789012', cat: 0, exp:  9, rating: 4.7, jobs:  88, hourly: 145, top: false, loc: 3, resp: 13, bio: 'Electrician specializing in solar panels and home energy systems.', bio_ar: 'كهربائي متخصص في الطاقة الشمسية.' },
  { name: 'Sherif Hassan',   name_ar: 'شريف حسن',     phone: '01167890123', cat: 5, exp: 11, rating: 4.6, jobs:  82, hourly: 165, top: false, loc: 4, resp: 17, bio: 'Tiler: large-format tiles, mosaic and bathroom renovations.', bio_ar: 'فني سيراميك: بلاطات كبيرة وموزاييك وتجديد حمامات.' },
  { name: 'Hesham Zaky',     name_ar: 'هشام زكي',     phone: '01178901234', cat: 1, exp: 13, rating: 4.9, jobs: 118, hourly: 155, top: true,  loc: 5, resp:  9, bio: 'Master plumber: water heater installation and central heating systems.', bio_ar: 'سباك متقدم: تركيب سخانات وأنظمة تدفئة مركزية.' },
  { name: 'Badr Gaber',      name_ar: 'بدر جابر',     phone: '01189012345', cat: 6, exp: 16, rating: 4.4, jobs:  54, hourly: 200, top: false, loc: 6, resp: 22, bio: 'Structural welder: construction projects and industrial equipment.', bio_ar: 'حداد هيكلي: مشاريع بناء ومعدات صناعية.' },
  { name: 'Ziad Ashraf',     name_ar: 'زياد أشرف',    phone: '01190123456', cat: 2, exp:  7, rating: 4.5, jobs:  65, hourly: 195, top: false, loc: 7, resp: 18, bio: 'Carpenter: bedrooms, living rooms and custom built-ins.', bio_ar: 'نجار: غرف نوم ومعيشة وتصاميم مدمجة.' },
];

const CUSTOMERS = [
  { name: 'Sara Ibrahim',  name_ar: 'سارة إبراهيم', phone: '01201234567', email: 'sara@example.com' },
  { name: 'Nour Ahmed',    name_ar: 'نور أحمد',      phone: '01212345678', email: 'nour@example.com' },
  { name: 'Mona Khalil',   name_ar: 'منى خليل',      phone: '01223456789', email: 'mona@example.com' },
  { name: 'Dina Hassan',   name_ar: 'دينا حسن',      phone: '01234567890', email: 'dina@example.com' },
  { name: 'Hana Mostafa',  name_ar: 'هنا مصطفى',    phone: '01245678901', email: 'hana@example.com' },
  { name: 'Ahmed Sami',    name_ar: 'أحمد سامي',     phone: '01256789012', email: 'ahmedsami@example.com' },
  { name: 'Rania Omar',    name_ar: 'رانيا عمر',     phone: '01278901234', email: 'rania@example.com' },
  { name: 'Layla Abd',     name_ar: 'ليلى عبد',      phone: '01289012345', email: 'layla@example.com' },
  { name: 'Noha Youssef',  name_ar: 'نهى يوسف',     phone: '01290123456', email: 'noha@example.com' },
  { name: 'Tarek Nour',    name_ar: 'طارق نور',      phone: '01267890123', email: 'tareknour@example.com' },
];

// Services for each category index
const SERVICES = {
  0: [
    { name: 'Electrical installation', name_ar: 'تركيب كهرباء',       price: 150, price_type: 'hourly', estimated_hours: 2 },
    { name: 'Panel upgrade',            name_ar: 'ترقية لوحة كهرباء',  price: 800, price_type: 'fixed' },
    { name: 'Emergency repair',         name_ar: 'إصلاح طارئ',         price: 200, price_type: 'hourly', estimated_hours: 1 },
    { name: 'Lighting installation',    name_ar: 'تركيب إضاءة',        price: 120, price_type: 'hourly', estimated_hours: 1.5 },
  ],
  1: [
    { name: 'Leak detection & repair', name_ar: 'كشف وإصلاح تسريبات', price: 120, price_type: 'hourly', estimated_hours: 1 },
    { name: 'Pipe installation',        name_ar: 'تركيب أنابيب',       price: 140, price_type: 'hourly', estimated_hours: 3 },
    { name: 'Bathroom fitting',         name_ar: 'تركيب حمام',         price: 1200, price_type: 'fixed' },
    { name: 'Water heater install',     name_ar: 'تركيب سخان مياه',    price: 300, price_type: 'fixed' },
  ],
  2: [
    { name: 'Custom furniture',  name_ar: 'أثاث مخصص',     price: 200, price_type: 'hourly', estimated_hours: 4 },
    { name: 'Kitchen cabinets',  name_ar: 'خزائن مطبخ',    price: 250, price_type: 'hourly', estimated_hours: 8 },
    { name: 'Door installation', name_ar: 'تركيب أبواب',   price: 400, price_type: 'fixed' },
    { name: 'Wardrobe fitting',  name_ar: 'تركيب دولاب',   price: 600, price_type: 'fixed' },
  ],
  3: [
    { name: 'Interior painting',      name_ar: 'دهان داخلي',       price: 180, price_type: 'hourly', estimated_hours: 6 },
    { name: 'Exterior painting',      name_ar: 'دهان خارجي',       price: 200, price_type: 'hourly', estimated_hours: 8 },
    { name: 'Wallpaper installation', name_ar: 'تركيب ورق جدران',  price: 150, price_type: 'hourly', estimated_hours: 4 },
    { name: 'Texture finish',         name_ar: 'دهان ديكور',       price: 220, price_type: 'hourly', estimated_hours: 5 },
  ],
  4: [
    { name: 'AC installation', name_ar: 'تركيب تكييف',  price: 500, price_type: 'fixed' },
    { name: 'AC maintenance',  name_ar: 'صيانة تكييف',  price: 300, price_type: 'fixed' },
    { name: 'Gas refill',      name_ar: 'تعبئة غاز',    price: 200, price_type: 'fixed' },
    { name: 'AC repair',       name_ar: 'إصلاح تكييف',  price: 160, price_type: 'hourly', estimated_hours: 2 },
  ],
  5: [{ name: 'Ceramic tiling',    name_ar: 'تركيب سيراميك', price: 170, price_type: 'hourly', estimated_hours: 6 }],
  6: [{ name: 'Welding work',      name_ar: 'أعمال حدادة',   price: 190, price_type: 'hourly', estimated_hours: 3 }],
  7: [{ name: 'Home cleaning',     name_ar: 'تنظيف منزلي',   price: 100, price_type: 'hourly', estimated_hours: 4 }],
  8: [{ name: 'Garden maintenance',name_ar: 'صيانة حديقة',   price: 130, price_type: 'hourly', estimated_hours: 3 }],
  9: [{ name: 'Masonry work',      name_ar: 'أعمال بناء',    price: 220, price_type: 'hourly', estimated_hours: 8 }],
};

const REVIEW_COMMENTS = [
  'Excellent work, very professional and on time. Highly recommend!',
  'Great job! Fixed the issue quickly and the price was fair.',
  'Very skilled and knowledgeable. Will definitely use again.',
  'Arrived on time, clean work, reasonable price. 5 stars!',
  'Professional and efficient. Completed everything as promised.',
  'Good work overall. Slightly late but the quality was great.',
  'Amazing service! Very friendly and explained everything clearly.',
  'Fast response, quality work. Very satisfied with the result.',
];

const BOOKING_STATUSES = [
  'completed', 'completed', 'completed',   // weighted toward completed
  'pending', 'accepted', 'in_progress', 'cancelled',
];

const CHAT_SCRIPTS = [
  { role: 'customer', content: 'Hello! I need help with electrical work in my apartment.' },
  { role: 'worker',   content: 'Hello! I can help you. What exactly do you need?' },
  { role: 'customer', content: 'The kitchen circuit breaker keeps tripping. Can you come tomorrow?' },
  { role: 'worker',   content: 'Sure! I am available tomorrow at 10 AM. What is your address?' },
  { role: 'customer', content: 'Apartment 5B, Tower 3, Nasr City' },
  { role: 'worker',   content: 'Perfect, see you soon! 🔧' },
];

// ─── Helpers ──────────────────────────────────────────────────────

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function jitter(base, range = 0.02) {
  return base + (Math.random() - 0.5) * range;
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

// ─── Main seed function ───────────────────────────────────────────

async function seed() {
  console.log('🌱  Starting 7arefy seed...\n');

  // ------------------------------------------------------------------
  // 1. Verify the connection and that all tables exist before touching data
  // ------------------------------------------------------------------
  try {
    await sequelize.authenticate();
    console.log('✓  Database connection OK');
  } catch (err) {
    console.error('✗  Cannot connect to database:', err.message);
    console.error('   Make sure PostgreSQL is running and .env is correct.\n');
    process.exit(1);
  }

  // Check that migrations have been run
  const tables = ['users', 'categories', 'worker_profiles', 'worker_services',
                  'bookings', 'reviews', 'conversations', 'messages'];
  for (const t of tables) {
    try {
      await sequelize.query(`SELECT 1 FROM "${t}" LIMIT 1`);
    } catch {
      console.error(`✗  Table "${t}" does not exist.`);
      console.error('   Run migrations first:  npm run migrate\n');
      process.exit(1);
    }
  }
  console.log('✓  All tables present\n');

  // ------------------------------------------------------------------
  // 2. Clear existing data in correct FK order (children first)
  // ------------------------------------------------------------------
  console.log('   Clearing old data...');
  // Use TRUNCATE CASCADE so we don't have to worry about order
  await sequelize.query(
    `TRUNCATE TABLE messages, conversations, reviews, bookings,
      worker_services, worker_profiles, categories,
      notifications, users
     RESTART IDENTITY CASCADE;`
  );
  console.log('✓  Old data cleared\n');

  // ------------------------------------------------------------------
  // 3. Admin user
  // ------------------------------------------------------------------
  const adminHash = await bcrypt.hash('Admin@1234', 12);
  const admin = await User.create({
    id: uuidv4(),
    name: 'Super Admin',
    name_ar: 'المشرف العام',
    email: 'admin@7arefy.com',
    password_hash: adminHash,
    role: 'admin',
    is_verified: true,
    city: 'Cairo',
    latitude: 30.0444,
    longitude: 31.2357,
  });
  console.log('✓  Admin created   admin@7arefy.com / Admin@1234');

  // ------------------------------------------------------------------
  // 4. Categories
  // ------------------------------------------------------------------
  const categories = [];
  for (const cat of CATEGORIES) {
    const c = await Category.create({ id: uuidv4(), ...cat });
    categories.push(c);
  }
  console.log(`✓  ${categories.length} categories created`);

  // ------------------------------------------------------------------
  // 5. Customers
  // ------------------------------------------------------------------
  const custHash = await bcrypt.hash('Customer@123', 12);
  const customers = [];
  for (const cd of CUSTOMERS) {
    const u = await User.create({
      id: uuidv4(),
      name: cd.name,
      name_ar: cd.name_ar,
      email: cd.email,
      phone: cd.phone,
      password_hash: custHash,
      role: 'customer',
      is_verified: true,
      city: 'Cairo',
      latitude:  jitter(30.0444, 0.1),
      longitude: jitter(31.2357, 0.1),
    });
    customers.push(u);
  }
  console.log(`✓  ${customers.length} customers created`);

  // ------------------------------------------------------------------
  // 6. Workers → profiles → services
  // ------------------------------------------------------------------
  const workerHash = await bcrypt.hash('Worker@123', 12);
  const workers = [];   // { user, profile, services[] }

  for (const wd of WORKERS) {
    const loc = LOCATIONS[wd.loc];
    const email = `${wd.name.toLowerCase().replace(/\s+/g, '.')}@7arefy.com`;

    const user = await User.create({
      id: uuidv4(),
      name: wd.name,
      name_ar: wd.name_ar,
      email,
      phone: wd.phone,
      password_hash: workerHash,
      role: 'worker',
      is_verified: true,
      city: loc.city,
      latitude:  jitter(loc.lat),
      longitude: jitter(loc.lng),
    });

    const profile = await WorkerProfile.create({
      id: uuidv4(),
      user_id: user.id,
      category_id: categories[wd.cat].id,
      bio: wd.bio,
      bio_ar: wd.bio_ar,
      years_experience: wd.exp,
      hourly_rate: wd.hourly,
      is_available: Math.random() > 0.2,
      is_verified: true,
      avg_rating: wd.rating,
      total_reviews: Math.floor(wd.jobs * 0.8),
      completed_jobs: wd.jobs,
      response_time_minutes: wd.resp,
      is_top_worker: wd.top,
      visibility_score: Math.round(wd.rating * 20 * 10) / 10,
      service_radius_km: 20,
      certifications: wd.cat === 0 ? ['Egyptian Electrical Syndicate']
                    : wd.cat === 4 ? ['Certified HVAC Technician']
                    : [],
      portfolio_images: [],
    });

    const svcDefs = SERVICES[wd.cat] || [];
    const svcs = [];
    for (const sd of svcDefs) {
      const s = await WorkerService.create({
        id: uuidv4(),
        worker_profile_id: profile.id,
        name:             sd.name,
        name_ar:          sd.name_ar,
        price:            sd.price,
        price_type:       sd.price_type,
        estimated_hours:  sd.estimated_hours || null,
        is_active:        true,
      });
      svcs.push(s);
    }

    workers.push({ user, profile, services: svcs });
  }
  console.log(`✓  ${workers.length} workers created (with profiles and services)`);

  // ------------------------------------------------------------------
  // 7. Bookings + Reviews
  // ------------------------------------------------------------------
  let bookingCount = 0;
  let reviewCount  = 0;

  for (const customer of customers) {
    const numBookings = Math.floor(Math.random() * 4) + 1;

    for (let b = 0; b < numBookings; b++) {
      const { user: workerUser, profile, services } = pick(workers);
      const status     = pick(BOOKING_STATUSES);
      const service    = services.length ? services[0] : null;
      const price      = service
        ? parseFloat(service.price) * (service.price_type === 'hourly' ? 2 : 1)
        : 300;

      bookingCount++;
      const bookingNum = `7A-${new Date().getFullYear()}-${String(bookingCount).padStart(5, '0')}`;
      const scheduledAt = daysAgo(Math.floor(Math.random() * 60));

      const booking = await Booking.create({
        id: uuidv4(),
        booking_number: bookingNum,
        customer_id: customer.id,
        worker_id:   workerUser.id,
        worker_service_id: service ? service.id : null,
        status,
        scheduled_at: scheduledAt,
        address:   customer.city || 'Cairo, Egypt',
        latitude:  customer.latitude,
        longitude: customer.longitude,
        estimated_price: price,
        final_price:  status === 'completed' ? price : null,
        platform_fee: 15,
        payment_method: Math.random() > 0.4 ? 'cash' : 'online',
        payment_status: status === 'completed' ? 'paid' : 'pending',
        started_at:   ['in_progress', 'completed'].includes(status) ? scheduledAt : null,
        completed_at: status === 'completed'
          ? new Date(scheduledAt.getTime() + 7_200_000)
          : null,
        is_rated: status === 'completed' && Math.random() > 0.3,
      });

      if (booking.is_rated) {
        const rating = Math.random() > 0.3 ? 5 : 4;
        await Review.create({
          id: uuidv4(),
          booking_id:  booking.id,
          customer_id: customer.id,
          worker_id:   workerUser.id,
          rating,
          comment: pick(REVIEW_COMMENTS),
          is_visible: true,
        });
        reviewCount++;
      }
    }
  }
  console.log(`✓  ${bookingCount} bookings created`);
  console.log(`✓  ${reviewCount} reviews created`);

  // ------------------------------------------------------------------
  // 8. Conversations + Messages (5 sample chats)
  // ------------------------------------------------------------------
  let convCount = 0;
  const convLimit = Math.min(5, customers.length, workers.length);

  for (let i = 0; i < convLimit; i++) {
    const customer = customers[i];
    const { user: workerUser } = workers[i];

    const conv = await Conversation.create({
      id: uuidv4(),
      customer_id:     customer.id,
      worker_id:       workerUser.id,
      booking_id:      null,
      last_message:    'Perfect, see you soon! 🔧',
      last_message_at: new Date(),
      is_active:       true,
    });

    for (const line of CHAT_SCRIPTS) {
      const senderId = line.role === 'customer' ? customer.id : workerUser.id;
      await Message.create({
        id: uuidv4(),
        conversation_id: conv.id,
        sender_id:    senderId,
        content:      line.content,
        message_type: 'text',
        is_read:      true,
        metadata:     {},
      });
    }
    convCount++;
  }
  console.log(`✓  ${convCount} conversations created (${convLimit * CHAT_SCRIPTS.length} messages)\n`);

  // ------------------------------------------------------------------
  // Summary
  // ------------------------------------------------------------------
  console.log('🎉  Seed complete!\n');
  console.log('   ─── Login credentials ───────────────────────────');
  console.log('   Admin    admin@7arefy.com          Admin@1234');
  console.log('   Worker   mohamed.hassan@7arefy.com Worker@123');
  console.log('   Customer sara@example.com          Customer@123');
  console.log('   ─────────────────────────────────────────────────\n');
}

// ─── Run ──────────────────────────────────────────────────────────
seed()
  .then(() => {
    sequelize.close();
    process.exit(0);
  })
  .catch((err) => {
    console.error('\n✗  Seed failed:', err.message);
    if (err.original) console.error('   DB error:', err.original.message);
    sequelize.close();
    process.exit(1);
  });
