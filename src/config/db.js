import pg from 'pg';
import bcrypt from 'bcryptjs';
import { ENV } from './env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: ENV.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

export const query = (text, params) => pool.query(text, params);

// Default coordinates: Damascus, Syria
export const DEFAULT_SYRIA_LAT = 33.5138;
export const DEFAULT_SYRIA_LON = 36.2765;

export const SYRIA_SEED_PLACES = [
  // === Landmarks (معالم) ===
  {
    nameEn: 'Umayyad Mosque',
    nameAr: 'الجامع الأموي الكبير',
    descriptionEn:
      'One of the largest and oldest mosques in the world, located in the heart of Old Damascus. Built in the early 8th century, it is famed for its golden Byzantine mosaics, grand marble courtyard, and sacred heritage.',
    descriptionAr:
      'أحد أقدم وأعظم المساجد التاريخية في العالم، يقع في قلب دمشق القديمة. بُني في مطلع القرن الثامن الميلادي ويشتهر بفسيفسائه الذهبية الرائعة وصحنه الرخامي الواسع ومآذنه التاريخية.',
    category: 'landmarks',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Old City, Al-Hamidiyah Axis, Damascus, Syria',
    addressAr: 'دمشق القديمة، نهاية سوق الحميدية، دمشق، سوريا',
    rating: 4.9,
    priceRange: '$',
    ticketPrice: 5,
    latitude: 33.5119,
    longitude: 36.3067,
    openingHoursEn: '08:30 AM - 08:00 PM',
    openingHoursAr: '08:30 صباحاً - 08:00 مساءً',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Umayyad_Mosque_Damascus.jpg/800px-Umayyad_Mosque_Damascus.jpg',
      'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Citadel of Aleppo',
    nameAr: 'قلعة حلب التاريخية',
    descriptionEn:
      'A monumental medieval fortified palace standing atop a 50-meter limestone hill in the center of Old Aleppo. Dating back to the 3rd millennium BC, it is one of the oldest and largest castles in the world.',
    descriptionAr:
      'قلعة ومجمع قصور محصّن مهيب يتربع فوق تل أثري وسط مدينة حلب القديمة. يعود تاريخها إلى الألفية الثالثة قبل الميلاد وتعد من أقدم وأكبر القلاع في العالم ومدرجة على قائمة التراث العالمي.',
    category: 'landmarks',
    cityEn: 'Aleppo',
    cityAr: 'حلب',
    addressEn: 'Old City Center, Aleppo, Syria',
    addressAr: 'وسط المدينة القديمة، حلب، سوريا',
    rating: 4.9,
    priceRange: '$',
    ticketPrice: 5,
    latitude: 36.1992,
    longitude: 37.1627,
    openingHoursEn: '09:00 AM - 05:00 PM',
    openingHoursAr: '09:00 صباحاً - 05:00 مساءً',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Citadel_of_Aleppo.jpg/800px-Citadel_of_Aleppo.jpg',
      'https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Krak des Chevaliers',
    nameAr: 'قلعة الحصن',
    descriptionEn:
      'A UNESCO World Heritage medieval fortress overlooking the Homs Gap in western Syria. Celebrated as one of the best-preserved castles in the world with breathtaking panoramic mountain views.',
    descriptionAr:
      'قلعة تاريخية مدرجة على لائحة التراث العالمي لليونسكو تقع في ريف حمص الغربي. تُعد من أكثر القلاع المحفوظة روعة في العالم وتتميز بإطلالات بانورامية خلابة على الجبال والوديان الخضراء.',
    category: 'landmarks',
    cityEn: 'Homs',
    cityAr: 'حمص',
    addressEn: 'Al-Husn, Wadi al-Nasara, Homs Governorate, Syria',
    addressAr: 'الحصن، وادي النصارى، ريف حمص، سوريا',
    rating: 4.9,
    priceRange: '$',
    ticketPrice: 8,
    latitude: 34.7569,
    longitude: 36.2947,
    openingHoursEn: '09:00 AM - 05:00 PM',
    openingHoursAr: '09:00 صباحاً - 05:00 مساءً',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Krak_des_Chevaliers_Syria.jpg/800px-Krak_des_Chevaliers_Syria.jpg',
      'https://images.unsplash.com/photo-1533154683836-84ea7a0bc310?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Ancient City of Palmyra',
    nameAr: 'مدينة تدمر الأثرية',
    descriptionEn:
      'The legendary oasis city of Queen Zenobia in the Syrian Desert, renowned for its Great Colonnade, Roman Theater, and golden desert sunsets.',
    descriptionAr:
      'عروس الصحراء الأسطورية ومملكة الملكة زنوبيا في البادية السورية، تشتهر بشارعها المستقيم المعمّد ومسرحها الروماني وأعمدتها الذهبية الساحرة عند الغروب.',
    category: 'landmarks',
    cityEn: 'Palmyra',
    cityAr: 'تدمر',
    addressEn: 'Tadmur Oasis, Homs Governorate, Syria',
    addressAr: 'واحة تدمر، محافظة حمص، سوريا',
    rating: 4.8,
    priceRange: '$',
    ticketPrice: 6,
    latitude: 34.5504,
    longitude: 38.2686,
    openingHoursEn: '08:00 AM - 06:00 PM',
    openingHoursAr: '08:00 صباحاً - 06:00 مساءً',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Palmyra_03.jpg/800px-Palmyra_03.jpg',
      'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Azem Palace',
    nameAr: 'قصر العظم',
    descriptionEn:
      'An 18th-century Ottoman-era Damascene palace showcasing iconic black-and-white ablaq stonework, tranquil jasmine courtyards, marble fountains, and the Museum of Syrian Arts & Traditions.',
    descriptionAr:
      'تحفة معمارية دمشقية من القرن الثامن عشر يتميز بالحجر الأبلق الأسود والأبيض، الباحات المزدانة بالياسمين والنوافير الرخامية، ويضم متحف التقاليد الشعبية السورية.',
    category: 'landmarks',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Souq Al-Buzuriyah, Old Damascus, Syria',
    addressAr: 'سوق البزورية، دمشق القديمة، سوريا',
    rating: 4.8,
    priceRange: '$',
    ticketPrice: 4,
    latitude: 33.5102,
    longitude: 36.3072,
    openingHoursEn: '09:00 AM - 05:00 PM',
    openingHoursAr: '09:00 صباحاً - 05:00 مساءً',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Azem_Palace_Damascus.jpg/800px-Azem_Palace_Damascus.jpg',
      'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?auto=format&fit=crop&w=800&q=80',
    ],
    featured: false,
  },
  {
    nameEn: 'Norias of Hama',
    nameAr: 'نواعير حماة',
    descriptionEn:
      'Iconic giant wooden waterwheels along the Orontes River, famous for their soothing melodic sound and lush riverside parks in the heart of Hama.',
    descriptionAr:
      'سواقي خشبية عملاقة تاريخية على ضفاف نهر العاصي، تشتهر بصوت دورانها الشجي والحدائق الخضراء المحيطة بها في قلب مدينة حماة.',
    category: 'landmarks',
    cityEn: 'Hama',
    cityAr: 'حماة',
    addressEn: 'Orontes River Corniche, Hama, Syria',
    addressAr: 'كورنيش نهر العاصي، حماة، سوريا',
    rating: 4.7,
    priceRange: '$',
    ticketPrice: 0,
    latitude: 35.1342,
    longitude: 36.7524,
    openingHoursEn: 'Open 24 Hours',
    openingHoursAr: 'مفتوح 24 ساعة',
    images: [
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Norias_of_Hama.jpg/800px-Norias_of_Hama.jpg',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80',
    ],
    featured: false,
  },

  // === Restaurants (مطاعم) ===
  {
    nameEn: 'Naranj Restaurant',
    nameAr: 'مطعم نارنج الدمشقي',
    descriptionEn:
      'An upscale Syrian culinary gem on Straight Street in Old Damascus, serving refined traditional Damascene dishes like kibbeh, fattoush, and cherry kebab inside a restored courtyard house.',
    descriptionAr:
      'أحد أرقى المطاعم الشامية في الشارع المستقيم بدمشق القديمة، يقدم أشهى الأطباق الدمشقية الأصيلة كالكبة والكباب بالكرز والفتوش في بيت عربي تراثي ساحر.',
    category: 'restaurants',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Straight Street (Medhat Pasha), Old Damascus, Syria',
    addressAr: 'الشارع المستقيم (مدحت باشا)، دمشق القديمة، سوريا',
    rating: 4.9,
    priceRange: '$$$',
    ticketPrice: 25,
    latitude: 33.5094,
    longitude: 36.3095,
    openingHoursEn: '12:00 PM - 12:00 AM',
    openingHoursAr: '12:00 ظهراً - 12:00 منتصف الليل',
    images: [
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Beit Jabri',
    nameAr: 'مطعم ومقهى بيت جبري',
    descriptionEn:
      'A beloved 300-year-old Damascene courtyard house offering authentic Syrian mezze, grilled specialties, traditional Arabic coffee, and warm historic ambiance.',
    descriptionAr:
      'بيت دمشقي عريق يعود تاريخه لأكثر من 300 عام، يقدم المقبلات الشامية الأصيلة والمشاوي والقهوة العربية وسط باحة مزينة بالياسمين والبحرة الدمشقية.',
    category: 'restaurants',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Al-Qaymariyya, near Umayyad Mosque, Damascus, Syria',
    addressAr: 'حي القيمرية، قرب الجامع الأموي، دمشق، سوريا',
    rating: 4.7,
    priceRange: '$$',
    ticketPrice: 15,
    latitude: 33.5112,
    longitude: 36.3089,
    openingHoursEn: '09:00 AM - 01:00 AM',
    openingHoursAr: '09:00 صباحاً - 01:00 صباحاً',
    images: [
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    ],
    featured: false,
  },
  {
    nameEn: 'Beit Sissi Aleppian Dining',
    nameAr: 'مطعم بيت سيسي الحلبي',
    descriptionEn:
      'Historic 17th-century courtyard mansion in Al-Jdaydeh quarter of Aleppo, celebrated for authentic Aleppian cuisine including Kebab Karaz, Muhammara, and pistachio-stuffed kibbeh.',
    descriptionAr:
      'دار حلبية تراثية من القرن السابع عشر في حي الجديدة، تشتهر بالمطبخ الحلبي العريق مثل الكباب بالكرز والمحمرة والكبة بالفستق الحلبي.',
    category: 'restaurants',
    cityEn: 'Aleppo',
    cityAr: 'حلب',
    addressEn: 'Al-Jdaydeh Quarter, Old Aleppo, Syria',
    addressAr: 'حي الجديدة، حلب القديمة، سوريا',
    rating: 4.8,
    priceRange: '$$',
    ticketPrice: 18,
    latitude: 36.2063,
    longitude: 37.1558,
    openingHoursEn: '12:00 PM - 11:30 PM',
    openingHoursAr: '12:00 ظهراً - 11:30 مساءً',
    images: [
      'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Bakdash Ice Cream Parlor',
    nameAr: 'بوظة بكداش التراثية',
    descriptionEn:
      'Founded in 1895 inside Al-Hamidiyah Souq, world-famous for hand-pounded Arabic Booza made with mastic and sahlab and generously rolled in crushed Syrian pistachios.',
    descriptionAr:
      'تأسس عام 1895 في قلب سوق الحميدية، ويشتهر عالمياً بالبوظة العربية الدق بالمسكة والسحلب والمغطاة بالفستق الحلبي الفاخر.',
    category: 'restaurants',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Al-Hamidiyah Souq, Old Damascus, Syria',
    addressAr: 'سوق الحميدية، دمشق القديمة، سوريا',
    rating: 4.9,
    priceRange: '$',
    ticketPrice: 3,
    latitude: 33.5114,
    longitude: 36.3034,
    openingHoursEn: '09:00 AM - 11:00 PM',
    openingHoursAr: '09:00 صباحاً - 11:00 مساءً',
    images: [
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
    ],
    featured: false,
  },

  // === Hotels (فنادق) ===
  {
    nameEn: 'Four Seasons Hotel Damascus',
    nameAr: 'فندق فور سيزونز دمشق',
    descriptionEn:
      'Five-star luxury hospitality in the heart of Damascus overlooking the Barada River, featuring refined suites, fine dining restaurants, spa, and outdoor pool.',
    descriptionAr:
      'قمة الضيافة الفاخرة من فئة الخمس نجوم وسط العاصمة دمشق، يضم أجنحة راقية ومطاعم عالمية وسبا ومسبحاً خارجياً بإطلالة مميزة.',
    category: 'hotels',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Shukri Al-Quwatli Street, Damascus, Syria',
    addressAr: 'شارع شكري القوتلي، وسط دمشق، سوريا',
    rating: 4.9,
    priceRange: '$$$',
    ticketPrice: 180,
    latitude: 33.5133,
    longitude: 36.2869,
    openingHoursEn: '24/7 Reception',
    openingHoursAr: 'استقبال 24/7',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Beit Al-Wali Boutique Hotel',
    nameAr: 'فندق بيت الوالي التراثي',
    descriptionEn:
      'An award-winning boutique hotel nestled inside a restored 18th-century Damascene palace in Bab Touma, blending ornate carved wood, marble courtyards, and modern luxury.',
    descriptionAr:
      'فندق بوتيك فاخر داخل قصر دمشقي مرمم من القرن الثامن عشر في باب توما، يمزج بين الزخارف الخشبية الدمشقية والباحات الرخامية والرفاهية العصرية.',
    category: 'hotels',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Bab Touma, Old Damascus, Syria',
    addressAr: 'باب توما، دمشق القديمة، سوريا',
    rating: 4.8,
    priceRange: '$$$',
    ticketPrice: 120,
    latitude: 33.5139,
    longitude: 36.3134,
    openingHoursEn: '24/7 Reception',
    openingHoursAr: 'استقبال 24/7',
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Baron Hotel Aleppo',
    nameAr: 'فندق بارون التاريخي حلب',
    descriptionEn:
      'Syria’s most storied historic hotel, opened in 1911 and known for hosting iconic travelers, writers, and dignitaries including Agatha Christie.',
    descriptionAr:
      'أعرق فندق تاريخي في سوريا، افتُتح عام 1911 واستضاف كبار الشخصيات والرحالة والكتّاب العالميين مثل أجاثا كريستي.',
    category: 'hotels',
    cityEn: 'Aleppo',
    cityAr: 'حلب',
    addressEn: 'Baron Street, Central Aleppo, Syria',
    addressAr: 'شارع بارون، وسط حلب، سوريا',
    rating: 4.6,
    priceRange: '$$',
    ticketPrice: 75,
    latitude: 36.2036,
    longitude: 37.1517,
    openingHoursEn: '24/7 Reception',
    openingHoursAr: 'استقبال 24/7',
    images: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80',
    ],
    featured: false,
  },
  {
    nameEn: 'Cote d’Azur Beach Resort',
    nameAr: 'منتجع الشاطئ الأزرق',
    descriptionEn:
      'A premier Mediterranean coastal resort in Latakia featuring golden sandy beaches, turquoise waters, family chalets, and seaside dining.',
    descriptionAr:
      'منتجع ساحلي فاخر على شاطئ البحر الأبيض المتوسط في اللاذقية، يتميز بشواطئه الرملية الذهبية ومياهه الفيروزية وشاليهاته الراقية.',
    category: 'hotels',
    cityEn: 'Latakia',
    cityAr: 'اللاذقية',
    addressEn: 'Blue Beach Corniche, Latakia, Syria',
    addressAr: 'كورنيش الشاطئ الأزرق، اللاذقية، سوريا',
    rating: 4.7,
    priceRange: '$$$',
    ticketPrice: 110,
    latitude: 35.5889,
    longitude: 35.7442,
    openingHoursEn: '24/7 Reception',
    openingHoursAr: 'استقبال 24/7',
    images: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80',
    ],
    featured: false,
  },

  // === Shops & Souks (محلات) ===
  {
    nameEn: 'Al-Hamidiyah Souq',
    nameAr: 'سوق الحميدية التاريخي',
    descriptionEn:
      'The largest and most famous covered bazaar in Damascus, stretching 600 meters to the Umayyad Mosque. Famous for Damascene brocade, silk, mosaic woodcraft, and traditional souvenirs.',
    descriptionAr:
      'أشهر وأكبر الأسواق المسقوفة في دمشق، يمتد بطول 600 متر وصولاً إلى الجامع الأموي. يشتهر بالبروكار الدمشقي والحرير والموزاييك والهدايا التراثية.',
    category: 'shops',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Al-Hamidiyah Street, Old Damascus, Syria',
    addressAr: 'شارع الحميدية، دمشق القديمة، سوريا',
    rating: 4.9,
    priceRange: '$',
    ticketPrice: 0,
    latitude: 33.5113,
    longitude: 36.3025,
    openingHoursEn: '09:00 AM - 09:00 PM',
    openingHoursAr: '09:00 صباحاً - 09:00 مساءً',
    images: [
      'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Al-Madina Covered Souq',
    nameAr: 'سوق المدينة المسقوف حلب',
    descriptionEn:
      'The world’s largest historic covered market spanning kilometers of vaulted stone alleys in Old Aleppo, famous for authentic Aleppo laurel soap, textiles, and spices.',
    descriptionAr:
      'أكبر سوق مسقوف تاريخي في العالم بأزقته الحجرية المقنطرة في حلب القديمة، يشتهر بصابون الغار الحلبي الأصيل والأقمشة والتوابل الشرقية.',
    category: 'shops',
    cityEn: 'Aleppo',
    cityAr: 'حلب',
    addressEn: 'Old City, west of Aleppo Citadel, Aleppo, Syria',
    addressAr: 'المدينة القديمة، غرب قلعة حلب، حلب، سوريا',
    rating: 4.8,
    priceRange: '$',
    ticketPrice: 0,
    latitude: 36.1990,
    longitude: 37.1586,
    openingHoursEn: '09:00 AM - 08:30 PM',
    openingHoursAr: '09:00 صباحاً - 08:30 مساءً',
    images: [
      'https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=800&q=80',
    ],
    featured: true,
  },
  {
    nameEn: 'Souq Al-Buzuriyah (Spice Souq)',
    nameAr: 'سوق البزورية والعطارين',
    descriptionEn:
      'An aromatic historic bazaar south of the Umayyad Mosque lined with colorful stalls of Damask rose tea, spices, dried fruits, natural perfumes, and traditional sweets.',
    descriptionAr:
      'سوق تراثي عابق برائحة التوابل والورد الجوري الدمشقي جنوب الجامع الأموي، يضم محلات العطارة والفواكه المجففة والعطور الشرقية والحلويات التراثية.',
    category: 'shops',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Al-Buzuriyah, Old Damascus, Syria',
    addressAr: 'البزورية، دمشق القديمة، سوريا',
    rating: 4.8,
    priceRange: '$',
    ticketPrice: 0,
    latitude: 33.5100,
    longitude: 36.3061,
    openingHoursEn: '09:00 AM - 09:00 PM',
    openingHoursAr: '09:00 صباحاً - 09:00 مساءً',
    images: [
      'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=800&q=80',
    ],
    featured: false,
  },
  {
    nameEn: 'Cham City Center Mall',
    nameAr: 'مول شام سيتي سنتر',
    descriptionEn:
      'Damascus’s premier modern shopping and entertainment center in Kafr Sousa, featuring fashion boutiques, cafes, food court, and family entertainment.',
    descriptionAr:
      'أبرز مركز تسوق وترفيه عصري في كفرسوسة بدمشق، يضم أرقى متاجر الأزياء والمقاهي وصالة المطاعم ومرافق الترفيه العائلي.',
    category: 'shops',
    cityEn: 'Damascus',
    cityAr: 'دمشق',
    addressEn: 'Kafr Sousa, Damascus, Syria',
    addressAr: 'كفرسوسة، دمشق، سوريا',
    rating: 4.6,
    priceRange: '$$',
    ticketPrice: 0,
    latitude: 33.5015,
    longitude: 36.2712,
    openingHoursEn: '10:00 AM - 11:00 PM',
    openingHoursAr: '10:00 صباحاً - 11:00 مساءً',
    images: [
      'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=800&q=80',
    ],
    featured: false,
  },
];

export const initDB = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Connected to Neon PostgreSQL successfully!');

    // Create Tables
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(50) DEFAULT '',
        role VARCHAR(50) DEFAULT 'user',
        latitude DOUBLE PRECISION DEFAULT ${DEFAULT_SYRIA_LAT},
        longitude DOUBLE PRECISION DEFAULT ${DEFAULT_SYRIA_LON},
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS places (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        name_en VARCHAR(255),
        name_ar VARCHAR(255),
        description TEXT NOT NULL,
        description_en TEXT,
        description_ar TEXT,
        category VARCHAR(100) NOT NULL DEFAULT 'landmarks',
        city_en VARCHAR(120) DEFAULT 'Damascus',
        city_ar VARCHAR(120) DEFAULT 'دمشق',
        address_en VARCHAR(255) DEFAULT 'Syria',
        address_ar VARCHAR(255) DEFAULT 'سوريا',
        rating DOUBLE PRECISION DEFAULT 4.5,
        price_range VARCHAR(20) DEFAULT '$$',
        ticket_price DOUBLE PRECISION DEFAULT 5.0,
        latitude DOUBLE PRECISION NOT NULL,
        longitude DOUBLE PRECISION NOT NULL,
        opening_hours VARCHAR(120) DEFAULT '09:00 AM - 08:00 PM',
        opening_hours_en VARCHAR(120) DEFAULT '09:00 AM - 08:00 PM',
        opening_hours_ar VARCHAR(120) DEFAULT '09:00 صباحاً - 08:00 مساءً',
        images TEXT[] DEFAULT '{}',
        featured BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        place_id INT REFERENCES places(id) ON DELETE CASCADE,
        booking_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        visit_date TIMESTAMP WITH TIME ZONE NOT NULL,
        number_of_persons INT DEFAULT 1,
        total_amount DOUBLE PRECISION NOT NULL,
        status VARCHAR(50) DEFAULT 'confirmed',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        booking_id INT REFERENCES bookings(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        amount DOUBLE PRECISION NOT NULL,
        payment_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        payment_method VARCHAR(100) DEFAULT 'credit_card',
        status VARCHAR(50) DEFAULT 'completed',
        transaction_id VARCHAR(100) NOT NULL
      );

      CREATE TABLE IF NOT EXISTS tickets (
        id SERIAL PRIMARY KEY,
        booking_id INT UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        place_id INT REFERENCES places(id) ON DELETE CASCADE,
        ticket_number VARCHAR(100) UNIQUE NOT NULL,
        issue_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        visit_date TIMESTAMP WITH TIME ZONE NOT NULL,
        number_of_persons INT DEFAULT 1,
        status VARCHAR(50) DEFAULT 'valid',
        used_at TIMESTAMP WITH TIME ZONE,
        validated_by INT REFERENCES users(id),
        qr_code_data TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        place_id INT REFERENCES places(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id, place_id)
      );

      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        place_id INT REFERENCES places(id) ON DELETE CASCADE,
        rating INT NOT NULL CHECK(rating >= 1 AND rating <= 5),
        comment TEXT NOT NULL,
        comment_en TEXT,
        comment_ar TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    // Ensure bilingual columns exist on existing databases (safe idempotent migration)
    await client.query(`
      ALTER TABLE places ADD COLUMN IF NOT EXISTS name_en VARCHAR(255);
      ALTER TABLE places ADD COLUMN IF NOT EXISTS name_ar VARCHAR(255);
      ALTER TABLE places ADD COLUMN IF NOT EXISTS description_en TEXT;
      ALTER TABLE places ADD COLUMN IF NOT EXISTS description_ar TEXT;
      ALTER TABLE places ADD COLUMN IF NOT EXISTS city_en VARCHAR(120) DEFAULT 'Damascus';
      ALTER TABLE places ADD COLUMN IF NOT EXISTS city_ar VARCHAR(120) DEFAULT 'دمشق';
      ALTER TABLE places ADD COLUMN IF NOT EXISTS address_en VARCHAR(255) DEFAULT 'Syria';
      ALTER TABLE places ADD COLUMN IF NOT EXISTS address_ar VARCHAR(255) DEFAULT 'سوريا';
      ALTER TABLE places ADD COLUMN IF NOT EXISTS opening_hours_en VARCHAR(120) DEFAULT '09:00 AM - 08:00 PM';
      ALTER TABLE places ADD COLUMN IF NOT EXISTS opening_hours_ar VARCHAR(120) DEFAULT '09:00 صباحاً - 08:00 مساءً';
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS comment_en TEXT;
      ALTER TABLE reviews ADD COLUMN IF NOT EXISTS comment_ar TEXT;
      ALTER TABLE users ALTER COLUMN latitude SET DEFAULT ${DEFAULT_SYRIA_LAT};
      ALTER TABLE users ALTER COLUMN longitude SET DEFAULT ${DEFAULT_SYRIA_LON};
    `);

    // Backfill bilingual columns for any legacy rows
    await client.query(`
      UPDATE places
      SET
        name_en = COALESCE(NULLIF(name_en, ''), name),
        name_ar = COALESCE(NULLIF(name_ar, ''), name),
        description_en = COALESCE(NULLIF(description_en, ''), description),
        description_ar = COALESCE(NULLIF(description_ar, ''), description),
        opening_hours_en = COALESCE(NULLIF(opening_hours_en, ''), opening_hours),
        opening_hours_ar = COALESCE(NULLIF(opening_hours_ar, ''), opening_hours)
      WHERE name_en IS NULL OR name_ar IS NULL OR description_en IS NULL OR description_ar IS NULL;
    `);

    // Auto-seed admin & demo tourist in Damascus, Syria if empty
    const { rows: usersCount } = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(usersCount[0].count) === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 12);
      await client.query(
        `INSERT INTO users (name, email, password, role, phone, latitude, longitude)
         VALUES 
          ('Tourism Admin Officer', 'admin@tourism.edu', $1, 'admin', '+963944000001', $2, $3),
          ('Syria Tourist', 'tourist@tourism.edu', $1, 'user', '+963944000002', $2, $3)`,
        [hashedPassword, DEFAULT_SYRIA_LAT, DEFAULT_SYRIA_LON]
      );
      console.log('✅ Auto-seeded Admin & Demo Tourist (Damascus, Syria)');
    } else {
      // Update legacy Alexandria user coordinates to Damascus if still on old default
      await client.query(
        `UPDATE users SET latitude = $1, longitude = $2 WHERE latitude BETWEEN 31.1 AND 31.3 AND longitude BETWEEN 29.8 AND 30.1`,
        [DEFAULT_SYRIA_LAT, DEFAULT_SYRIA_LON]
      );
    }

    const { rows: placesCount } = await client.query('SELECT COUNT(*) FROM places');
    if (parseInt(placesCount[0].count) === 0) {
      for (const p of SYRIA_SEED_PLACES) {
        await client.query(
          `INSERT INTO places (
            name, name_en, name_ar,
            description, description_en, description_ar,
            category, city_en, city_ar, address_en, address_ar,
            rating, price_range, ticket_price, latitude, longitude,
            opening_hours, opening_hours_en, opening_hours_ar,
            images, featured
          ) VALUES (
            $1, $1, $2,
            $3, $3, $4,
            $5, $6, $7, $8, $9,
            $10, $11, $12, $13, $14,
            $15, $15, $16,
            $17, $18
          )`,
          [
            p.nameEn,
            p.nameAr,
            p.descriptionEn,
            p.descriptionAr,
            p.category,
            p.cityEn,
            p.cityAr,
            p.addressEn,
            p.addressAr,
            p.rating,
            p.priceRange,
            p.ticketPrice,
            p.latitude,
            p.longitude,
            p.openingHoursEn,
            p.openingHoursAr,
            p.images,
            p.featured,
          ]
        );
      }
      console.log(`✅ Auto-seeded ${SYRIA_SEED_PLACES.length} iconic Syrian tourist places!`);
    }

    client.release();
  } catch (err) {
    console.error('❌ Neon PostgreSQL initialization failed:', err.message);
  }
};
