import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ENV } from '../config/env.js';
import { Place } from '../modules/places/places.model.js';
import { User } from '../modules/users/users.model.js';

const seedData = async () => {
  try {
    await mongoose.connect(ENV.MONGO_URI);
    console.log(' Connected to MongoDB for seeding...');

    // Clear existing places and demo users
    await Place.deleteMany({});
    await User.deleteMany({ email: { $in: ['admin@tourism.edu', 'tourist@tourism.edu'] } });

    // Seed Admin & Demo Tourist
    const hashedPassword = await bcrypt.hash('admin123', 12);
    await User.create([
      {
        name: 'Tourism Admin Officer',
        email: 'admin@tourism.edu',
        password: hashedPassword,
        role: 'admin',
        phone: '+201000000001',
        latitude: 31.2001,
        longitude: 29.9187,
      },
      {
        name: 'Ahmed Tourist',
        email: 'tourist@tourism.edu',
        password: hashedPassword,
        role: 'user',
        phone: '+201000000002',
        latitude: 31.2156,
        longitude: 29.9553,
      },
    ]);
    console.log(' Admin and Demo Tourist created successfully.');

    // Seed Landmarks (Alexandria landmarks reflecting AASTMT campus & city)
    const places = [
      {
        name: 'قلعة قايتباي (Citadel of Qaitbay)',
        description: 'قلعة دفاعية تاريخية شُيدت في القرن الخامس عشر الميلادي على ساحل البحر المتوسط بموقع منارة الإسكندرية القديمة، وتعد إحدى أهم الوجهات السياحية والتاريخية.',
        category: 'Historical',
        rating: 4.8,
        priceRange: '$$',
        ticketPrice: 60,
        latitude: 31.2141,
        longitude: 29.8856,
        openingHours: '09:00 AM - 06:00 PM',
        images: [
          'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=800&q=80',
        ],
        featured: true,
      },
      {
        name: 'مكتبة الإسكندرية (Bibliotheca Alexandrina)',
        description: 'صرح ثقافي وعلمي عالمي يضم ملايين الكتب، ومتاحف للآثار والمخطوطات النادرة، وقبة سماوية بتصميم معماري فريد مستوحى من شروق الشمس.',
        category: 'Cultural',
        rating: 4.9,
        priceRange: '$$',
        ticketPrice: 70,
        latitude: 31.2089,
        longitude: 29.9092,
        openingHours: '10:00 AM - 07:00 PM',
        images: [
          'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
        ],
        featured: true,
      },
      {
        name: 'قصر وحدائق المنتزه الملكية (Montaza Palace Gardens)',
        description: 'مجمع حدائق ملكية شاسعة تطل على شواطئ البحر الأبيض المتوسط وتضم قصر السلاملك والحرملك، وتوفر تجربة تنزه ساحرة ومساحات خضراء هادئة.',
        category: 'Nature',
        rating: 4.7,
        priceRange: '$',
        ticketPrice: 25,
        latitude: 31.2882,
        longitude: 30.0159,
        openingHours: '08:00 AM - 10:00 PM',
        images: [
          'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80',
        ],
        featured: true,
      },
      {
        name: 'المسرح الروماني (Roman Amphitheatre)',
        description: 'أثر روماني فريد من القرن الرابع الميلادي في كوم الدكة يضم مدرجاً رخامياً نصف دائري وقاعات للمحاضرات والحمامات الرومانية التاريخية.',
        category: 'Historical',
        rating: 4.5,
        priceRange: '$',
        ticketPrice: 40,
        latitude: 31.1951,
        longitude: 29.9048,
        openingHours: '09:00 AM - 05:00 PM',
        images: [
          'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
        ],
        featured: false,
      },
      {
        name: 'كوبري ستانلي والكورنيش (Stanley Bridge)',
        description: 'أشهر معالم الإسكندرية الحديثة، يتميز بتصميمه البديع وأبراجه المستوحاة من الطراز الفيكتوري وإطلالته الساحرة على البحر ليلاً للمشي والتقاط الصور.',
        category: 'Coastal',
        rating: 4.6,
        priceRange: '$',
        ticketPrice: 0,
        latitude: 31.2355,
        longitude: 29.9537,
        openingHours: '24/7 مفتوح دائماً',
        images: [
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
        ],
        featured: true,
      },
      {
        name: 'النادي اليوناني البحري (Greek Club Seafood Dining)',
        description: 'تجربة طعام بحرية فاخرة تطل مباشرة على ميناء الإسكندرية الشرقي وقلعة قايتباي مع أشهى المأكولات المتوسطية والأسماك الطازجة.',
        category: 'Dining',
        rating: 4.8,
        priceRange: '$$$',
        ticketPrice: 200,
        latitude: 31.2132,
        longitude: 29.8865,
        openingHours: '12:00 PM - 12:00 AM',
        images: [
          'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
        ],
        featured: false,
      },
    ];

    await Place.insertMany(places);
    console.log(` Successfully seeded ${places.length} iconic tourist places.`);
    process.exit(0);
  } catch (error) {
    console.error(' Seeding failed:', error);
    process.exit(1);
  }
};

seedData();

