import { query, pool } from '../config/db.js';

const seedFullData = async () => {
  try {
    console.log('Seeding comprehensive tourism categories in Neon PostgreSQL...');

    // Clear existing places
    await query('DELETE FROM places');

    // 1. Landmarks (معالم)
    // 2. Restaurants (مطاعم)
    // 3. Hotels (فنادق)
    // 4. Shops (محلات)
    const places = [
      // === معالم (Landmarks) ===
      {
        name: 'قلعة قايتباي (Citadel of Qaitbay)',
        description: 'قلعة دفاعية مهيبة شُيدت في القرن الخامس عشر على ساحل البحر المتوسط بموقع منارة الإسكندرية الأسطورية القديمة، وتعد درة معالم المدينة وتاريخها.',
        category: 'معالم',
        rating: 4.9,
        priceRange: '$$',
        ticketPrice: 60,
        latitude: 31.2141,
        longitude: 29.8856,
        openingHours: '09:00 AM - 06:00 PM',
        images: ['https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80'],
        featured: true,
      },
      {
        name: 'مكتبة الإسكندرية (Bibliotheca Alexandrina)',
        description: 'صرح ثقافي وعلمي عالمي بتصميم معماري أسطوري مستوحى من قرص الشمس، يضم ملايين الكتب والمتاحف النادرة والقبة السماوية.',
        category: 'معالم',
        rating: 4.9,
        priceRange: '$$',
        ticketPrice: 70,
        latitude: 31.2089,
        longitude: 29.9092,
        openingHours: '10:00 AM - 07:00 PM',
        images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'],
        featured: true,
      },
      {
        name: 'كوبري ستانلي والكورنيش (Stanley Bridge)',
        description: 'أشهر معالم الإسكندرية الساحلية الحديثة، يتميز بأبراجه الفيكتورية الساحرة وإطلالته الخلابة على أمواج البحر المتوسط والتنزه الليلي.',
        category: 'معالم',
        rating: 4.7,
        priceRange: '$',
        ticketPrice: 0,
        latitude: 31.2355,
        longitude: 29.9537,
        openingHours: '24/7 مفتوح دائماً',
        images: ['https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'],
        featured: true,
      },
      {
        name: 'المسرح الروماني الأثري (Roman Amphitheatre)',
        description: 'المدرج الروماني الوحيد في مصر بكوم الدكة، يضم مدرجات رخامية تاريخية وقاعات للمحاضرات وحمامات فسيفسائية نادرة.',
        category: 'معالم',
        rating: 4.6,
        priceRange: '$',
        ticketPrice: 40,
        latitude: 31.1951,
        longitude: 29.9048,
        openingHours: '09:00 AM - 05:00 PM',
        images: ['https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },

      // === مطاعم (Restaurants) ===
      {
        name: 'مطعم النادي اليوناني البحري (The Greek Club)',
        description: 'مطعم بحري فاخر بإطلالة مباشرة بانورامية على ميناء الإسكندرية الشرقي وقلعة قايتباي، يقدم أرقى المأكولات البحرية المتوسطية الطازجة.',
        category: 'مطاعم',
        rating: 4.8,
        priceRange: '$$$',
        ticketPrice: 250,
        latitude: 31.2132,
        longitude: 29.8865,
        openingHours: '12:00 PM - 01:00 AM',
        images: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'],
        featured: true,
      },
      {
        name: 'أسماك قدورة الشهير (Kaddoura Seafood)',
        description: 'أعرق وأشهر مطاعم الأسماك في بحري الإسكندرية منذ عقود، حيث تختار صيدك الطازج ويتم طهيه على الطريقة الإسكندرانية الأصيلة.',
        category: 'مطاعم',
        rating: 4.7,
        priceRange: '$$',
        ticketPrice: 180,
        latitude: 31.2052,
        longitude: 29.8872,
        openingHours: '11:00 AM - 02:00 AM',
        images: ['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },
      {
        name: 'تريانون كافيه ومطعم تاريخي (Trianon Cafe & Dining)',
        description: 'أيقونة محطة الرمل التاريخية من العصر الكلاسيكي، يقدم وجبات إيطالية ومخبوزات وحلويات فرنسية وأجواء سياحية أوروبية راقية.',
        category: 'مطاعم',
        rating: 4.6,
        priceRange: '$$',
        ticketPrice: 120,
        latitude: 31.1994,
        longitude: 29.8997,
        openingHours: '08:00 AM - 12:00 AM',
        images: ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },
      {
        name: 'مطعم وبيتزا ديليس الفاخر (Delices Gourmet)',
        description: 'تأسس عام 1922، يقدم مزيجاً من المأكولات الفرنسية واليونانية والحلويات الملكية الفاخرة مع جلسات خارجية مشمسة أمام البحر.',
        category: 'مطاعم',
        rating: 4.8,
        priceRange: '$$',
        ticketPrice: 150,
        latitude: 31.2005,
        longitude: 29.9011,
        openingHours: '09:00 AM - 12:00 AM',
        images: ['https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },

      // === فنادق (Hotels) ===
      {
        name: 'فندق فور سيزونز سان ستيفانو (Four Seasons Alexandria)',
        description: 'قمة الفخامة والضيافة العالمية على البحر الأبيض المتوسط، يضم شاطئاً خاصاً، سبا راقي، مسابح لامتناهية ومطاعم حائزة على جوائز.',
        category: 'فنادق',
        rating: 5.0,
        priceRange: '$$$',
        ticketPrice: 1200,
        latitude: 31.2447,
        longitude: 29.9658,
        openingHours: 'استقبال 24/7',
        images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'],
        featured: true,
      },
      {
        name: 'فندق سيسل التاريخي (Steigenberger Cecil Hotel)',
        description: 'فندق تاريخي أسطوري بميدان سعد زغلول استضاف ملوك ومشاهير العالم من ونستون تشرشل إلى أجاثا كريستي، بتصميم كلاسيكي ساحر.',
        category: 'فنادق',
        rating: 4.7,
        priceRange: '$$$',
        ticketPrice: 850,
        latitude: 31.2012,
        longitude: 29.8988,
        openingHours: 'استقبال 24/7',
        images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },
      {
        name: 'فندق هيلتون كورنيش الإسكندرية (Hilton Alexandria Corniche)',
        description: 'إطلالة بحرية بانورامية ساحرة على الكورنيش وشاطئ خاص ومطاعم متنوعة وموقع قريب من كافة المعالم والأسواق.',
        category: 'فنادق',
        rating: 4.6,
        priceRange: '$$$',
        ticketPrice: 700,
        latitude: 31.2589,
        longitude: 29.9832,
        openingHours: 'استقبال 24/7',
        images: ['https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },
      {
        name: 'فندق قصر توليب الملكي (Tolip Hotel Alexandria)',
        description: 'منتجع فندقي راقي على البحر مباشرة مع مركز تسوق متصل ومسابح ومطاعم ومساحات خضراء هادئة مناسبة للعائلات والسياح.',
        category: 'فنادق',
        rating: 4.5,
        priceRange: '$$',
        ticketPrice: 550,
        latitude: 31.2312,
        longitude: 29.9489,
        openingHours: 'استقبال 24/7',
        images: ['https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },

      // === محلات (Shops) ===
      {
        name: 'سان ستيفانو جراند بلازا مول (San Stefano Mall)',
        description: 'أفخم مركز تجاري في الإسكندرية، يضم أشهر الماركات العالمية والمطاعم ومجمع سينمات وإطلالة راقية للتسوق والترفيه.',
        category: 'محلات',
        rating: 4.8,
        priceRange: '$$$',
        ticketPrice: 0,
        latitude: 31.2441,
        longitude: 29.9669,
        openingHours: '10:00 AM - 12:00 AM',
        images: ['https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=800&q=80'],
        featured: true,
      },
      {
        name: 'سوق العطارين التاريخي (Al Attarine Heritage Bazaar)',
        description: 'متاهة ساحرة من الأزقة العتيقة المليئة بالتحف النادرة، الأنتيكات، البهارات الشرقية، والأعمال الحرفية اليدوية التراثية.',
        category: 'محلات',
        rating: 4.7,
        priceRange: '$',
        ticketPrice: 0,
        latitude: 31.1963,
        longitude: 29.9015,
        openingHours: '09:00 AM - 11:00 PM',
        images: ['https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },
      {
        name: 'زنقة الستات وسوق فرنسا (Zanket El Settat Market)',
        description: 'أشهر الأسواق الشعبية التاريخية في بحري، تشتهر بالأقمشة التراثية، المشغولات الفضية، الإكسسوارات والهدايا التذكارية السياحية.',
        category: 'محلات',
        rating: 4.5,
        priceRange: '$',
        ticketPrice: 0,
        latitude: 31.1942,
        longitude: 29.8912,
        openingHours: '10:00 AM - 11:30 PM',
        images: ['https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },
      {
        name: 'سيتي سنتر الإسكندرية (City Centre Alexandria)',
        description: 'مجمع تجاري ضخم يضم كارفور وأكبر تجمع للمتاجر والملابس والترفيه والمطاعم ومواقف سيارات شاسعة.',
        category: 'محلات',
        rating: 4.6,
        priceRange: '$$',
        ticketPrice: 0,
        latitude: 31.1712,
        longitude: 29.9412,
        openingHours: '10:00 AM - 12:00 AM',
        images: ['https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=800&q=80'],
        featured: false,
      },
    ];

    for (const p of places) {
      await query(
        `INSERT INTO places (name, description, category, rating, price_range, ticket_price, latitude, longitude, opening_hours, images, featured)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          p.name,
          p.description,
          p.category,
          p.rating,
          p.priceRange,
          p.ticketPrice,
          p.latitude,
          p.longitude,
          p.openingHours,
          p.images,
          p.featured,
        ]
      );
    }

    console.log(`✅ Successfully seeded ${places.length} places across categories (معالم, مطاعم, فنادق, محلات)!`);
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
};

seedFullData();
