// src/utils/i18n.js
import { I18n } from 'i18n-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const translations = {
  ar: {
    // Auth
    welcome: 'أهلاً في حرفي',
    tagline: 'ابحث عن عمال موثوقين بالقرب منك',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    name: 'الاسم الكامل',
    phone: 'رقم الهاتف',
    loginWithGoogle: 'تسجيل الدخول بجوجل',
    noAccount: 'ليس لديك حساب؟',
    haveAccount: 'لديك حساب؟',
    signupAs: 'سجل كـ',
    customer: 'عميل',
    worker: 'حرفي',
    forgotPassword: 'نسيت كلمة المرور؟',

    // Home
    goodMorning: 'صباح الخير،',
    goodAfternoon: 'مساء الخير،',
    goodEvening: 'مساء النور،',
    searchPlaceholder: 'ابحث عن كهربائي، سباك...',
    nearbyWorkers: 'عمال بالقرب منك',
    categories: 'الفئات',
    aiRecommended: 'موصى به بالذكاء الاصطناعي',
    seeAll: 'عرض الكل',

    // Categories
    electrician: 'كهربائي',
    plumber: 'سباك',
    carpenter: 'نجار',
    painter: 'نقاش',
    acTech: 'فني تكييف',
    tiler: 'فني سيراميك',
    welder: 'حداد',
    cleaner: 'عامل نظافة',

    // Search
    findWorkers: 'ابحث عن عمال',
    filter: 'تصفية',
    sortBy: 'ترتيب حسب',
    distance: 'المسافة',
    rating: 'التقييم',
    price: 'السعر',
    results: 'نتيجة',
    available: 'متاح الآن',
    busy: 'مشغول',
    km: 'كم',
    fromPrice: 'من',
    perHour: 'جنيه/ساعة',

    // Worker Profile
    about: 'نبذة عنه',
    services: 'الخدمات',
    reviews: 'التقييمات',
    yearsExp: 'سنوات خبرة',
    jobsDone: 'وظيفة مكتملة',
    responseTime: 'وقت الاستجابة',
    minutes: 'دقيقة',
    bookNow: 'احجز الآن',
    sendMessage: 'أرسل رسالة',
    topWorker: 'حرفي مميز',
    verified: 'موثق',
    noReviews: 'لا توجد تقييمات بعد',

    // Booking
    booking: 'الحجز',
    selectService: 'اختر الخدمة',
    dateTime: 'التاريخ والوقت',
    location: 'الموقع',
    enterAddress: 'أدخل عنوانك',
    paymentMethod: 'طريقة الدفع',
    cash: 'كاش',
    online: 'أونلاين',
    orderSummary: 'ملخص الطلب',
    estimatedTime: 'الوقت المتوقع',
    serviceFee: 'تكلفة الخدمة',
    platformFee: 'رسوم المنصة',
    total: 'الإجمالي',
    confirmBooking: 'تأكيد الحجز',
    bookingConfirmed: 'تم تأكيد الحجز!',
    workerOnWay: 'العامل في الطريق إليك',

    // Status
    pending: 'قيد الانتظار',
    accepted: 'مقبول',
    inProgress: 'جارٍ التنفيذ',
    completed: 'مكتمل',
    cancelled: 'ملغي',
    rejected: 'مرفوض',

    // Chat
    messages: 'الرسائل',
    typeMessage: 'اكتب رسالة...',
    chatOnline: 'متصل',
    offline: 'غير متصل',
    lastSeen: 'آخر ظهور',

    // Reviews
    rateWorker: 'قيّم الحرفي',
    writeReview: 'اكتب تقييمك',
    submitReview: 'إرسال التقييم',
    excellent: 'ممتاز',
    good: 'جيد',
    fair: 'مقبول',

    // Common
    loading: 'جارٍ التحميل...',
    error: 'حدث خطأ',
    retry: 'إعادة المحاولة',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    save: 'حفظ',
    edit: 'تعديل',
    delete: 'حذف',
    back: 'رجوع',
    next: 'التالي',
    done: 'تم',
    egp: 'جنيه',
    myBookings: 'حجوزاتي',
    profile: 'الملف الشخصي',
    home: 'الرئيسية',
    search: 'بحث',
    notifications: 'الإشعارات',
    settings: 'الإعدادات',
    logout: 'تسجيل الخروج',
    language: 'اللغة',
    noData: 'لا توجد بيانات',
  },

  en: {
    welcome: 'Welcome to 7arefy',
    tagline: 'Find trusted workers near you',
    login: 'Login',
    register: 'Register',
    email: 'Email Address',
    password: 'Password',
    name: 'Full Name',
    phone: 'Phone Number',
    loginWithGoogle: 'Sign in with Google',
    noAccount: "Don't have an account?",
    haveAccount: 'Already have an account?',
    signupAs: 'Sign up as',
    customer: 'Customer',
    worker: 'Worker',
    forgotPassword: 'Forgot password?',

    goodMorning: 'Good morning,',
    goodAfternoon: 'Good afternoon,',
    goodEvening: 'Good evening,',
    searchPlaceholder: 'Search electrician, plumber...',
    nearbyWorkers: 'Workers nearby',
    categories: 'Categories',
    aiRecommended: 'AI Recommended',
    seeAll: 'See all',

    electrician: 'Electrician',
    plumber: 'Plumber',
    carpenter: 'Carpenter',
    painter: 'Painter',
    acTech: 'AC Technician',
    tiler: 'Tiler',
    welder: 'Welder',
    cleaner: 'Cleaner',

    findWorkers: 'Find Workers',
    filter: 'Filter',
    sortBy: 'Sort by',
    distance: 'Distance',
    rating: 'Rating',
    price: 'Price',
    results: 'results',
    available: 'Available now',
    busy: 'Busy',
    km: 'km',
    fromPrice: 'From',
    perHour: 'EGP/hr',

    about: 'About',
    services: 'Services',
    reviews: 'Reviews',
    yearsExp: 'yrs experience',
    jobsDone: 'jobs done',
    responseTime: 'Response time',
    minutes: 'min',
    bookNow: 'Book Now',
    sendMessage: 'Send Message',
    topWorker: 'Top Worker',
    verified: 'Verified',
    noReviews: 'No reviews yet',

    booking: 'Booking',
    selectService: 'Select Service',
    dateTime: 'Date & Time',
    location: 'Location',
    enterAddress: 'Enter your address',
    paymentMethod: 'Payment Method',
    cash: 'Cash',
    online: 'Online',
    orderSummary: 'Order Summary',
    estimatedTime: 'Estimated time',
    serviceFee: 'Service fee',
    platformFee: 'Platform fee',
    total: 'Total',
    confirmBooking: 'Confirm Booking',
    bookingConfirmed: 'Booking Confirmed!',
    workerOnWay: 'Worker is on the way',

    pending: 'Pending',
    accepted: 'Accepted',
    inProgress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    rejected: 'Rejected',

    messages: 'Messages',
    typeMessage: 'Type a message...',
    chatOnline: 'Online',
    offline: 'Offline',
    lastSeen: 'Last seen',

    rateWorker: 'Rate Worker',
    writeReview: 'Write your review',
    submitReview: 'Submit Review',
    excellent: 'Excellent',
    good: 'Good',
    fair: 'Fair',

    loading: 'Loading...',
    error: 'An error occurred',
    retry: 'Retry',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    back: 'Back',
    next: 'Next',
    done: 'Done',
    egp: 'EGP',
    myBookings: 'My Bookings',
    profile: 'Profile',
    home: 'Home',
    search: 'Search',
    notifications: 'Notifications',
    settings: 'Settings',
    logout: 'Logout',
    language: 'Language',
    noData: 'No data available',
  },
};

const i18n = new I18n(translations);
i18n.defaultLocale = 'ar';
i18n.locale = 'ar';
i18n.enableFallback = true;

export const setLocale = async (locale) => {
  i18n.locale = locale;
  await AsyncStorage.setItem('app_language', locale);
};

export const getLocale = async () => {
  const saved = await AsyncStorage.getItem('app_language');
  if (saved) i18n.locale = saved;
  return i18n.locale;
};

export const t = (key, options) => i18n.t(key, options);
export const isRTL = () => i18n.locale === 'ar';

export default i18n;
