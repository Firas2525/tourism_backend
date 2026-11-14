import { CohereClient } from 'cohere-ai';
import { query } from '../../config/db.js';
import { calculateDistanceKm } from '../places/places.service.js';
import { ENV } from '../../config/env.js';

let cohere = null;
if (ENV.COHERE_API_KEY && ENV.COHERE_API_KEY !== 'mock_or_actual_cohere_key_here') {
  try {
    cohere = new CohereClient({ token: ENV.COHERE_API_KEY });
  } catch (err) {
    console.warn('⚠️ Could not initialize Cohere client:', err.message);
  }
}

const getTrafficCondition = (distanceKm) => {
  const hour = new Date().getHours();
  const isRushHour = (hour >= 8 && hour <= 10) || (hour >= 16 && hour <= 19);

  let trafficLevel = 'Low';
  let congestionFactor = 1.0;

  if (isRushHour) {
    trafficLevel = 'Heavy';
    congestionFactor = 1.8;
  } else if (hour >= 12 && hour <= 15) {
    trafficLevel = 'Moderate';
    congestionFactor = 1.3;
  }

  const effectiveSpeedKmH = Math.max(15, 45 / congestionFactor);
  const estimatedMinutes = Math.round((distanceKm / effectiveSpeedKmH) * 60);

  return {
    trafficLevel,
    congestionFactor,
    estimatedMinutes: Math.max(5, estimatedMinutes),
  };
};

export const evaluateAndRecommend = async ({ userLat, userLon, placeIds = [], preferences = {} }) => {
  let places = [];

  if (placeIds && placeIds.length > 0) {
    const numericIds = placeIds.map((id) => parseInt(id)).filter((id) => !isNaN(id));
    if (numericIds.length > 0) {
      const { rows } = await query(
        `SELECT id, name, description, category, rating, price_range AS "priceRange", ticket_price AS "ticketPrice", latitude, longitude, opening_hours AS "openingHours", images 
         FROM places WHERE id = ANY($1::int[])`,
        [numericIds]
      );
      places = rows;
    }
  }

  if (places.length === 0) {
    const { rows } = await query(
      `SELECT id, name, description, category, rating, price_range AS "priceRange", ticket_price AS "ticketPrice", latitude, longitude, opening_hours AS "openingHours", images 
       FROM places LIMIT 6`
    );
    places = rows;
  }

  if (places.length === 0) {
    return {
      recommendedPlace: null,
      explanation: 'لا توجد أماكن محددة للتقييم.',
      rankedPlaces: [],
    };
  }

  const evaluatedPlaces = places.map((place) => {
    const distanceKm = calculateDistanceKm(userLat, userLon, place.latitude, place.longitude);
    const traffic = getTrafficCondition(distanceKm);

    const priceScore = place.priceRange === '$' ? 1.0 : place.priceRange === '$$' ? 0.7 : 0.4;
    const trafficScore = traffic.trafficLevel === 'Low' ? 1.0 : traffic.trafficLevel === 'Moderate' ? 0.6 : 0.3;
    const distanceScore = Math.max(0.1, 1 - distanceKm / 50);
    const ratingScore = (place.rating || 4.5) / 5.0;

    const compositeScore = Number(
      (ratingScore * 0.35 + trafficScore * 0.25 + distanceScore * 0.25 + priceScore * 0.15).toFixed(3)
    );

    return {
      ...place,
      distanceKm,
      trafficLevel: traffic.trafficLevel,
      estimatedMinutes: traffic.estimatedMinutes,
      compositeScore,
    };
  });

  evaluatedPlaces.sort((a, b) => b.compositeScore - a.compositeScore);
  const bestPlace = evaluatedPlaces[0];

  let aiExplanation = '';

  if (cohere) {
    try {
      const prompt = `أنت المساعد الذكي لنظام السياحة الذكي (Smart Tourism AI Engine).
لديك قائمة بالوجهات السياحية التي قارنها النظام:
${evaluatedPlaces
  .map(
    (p, idx) =>
      `${idx + 1}. ${p.name} - التقييم: ${p.rating}/5، المسافة: ${p.distanceKm} كم، حالة المرور: ${p.trafficLevel}، زمن الوصول المقدر: ${p.estimatedMinutes} دقيقة، فئة السعر: ${p.priceRange}.`
  )
  .join('\n')}

المستخدم يفضل: ${preferences.budget ? `الميزانية: ${preferences.budget}` : 'أفضل تجربة بأقل ازدحام'}.
الوجهة الأعلى ترشيحاً وخوارزمياً هي: "${bestPlace.name}".
اكتب تقريراً سياحياً ذكياً وموجزاً في فقرتين باللغة العربية يشرح سبب ترشيح هذه الوجهة تحديداً، مع التركيز على انسيابية المرور، القيمة مقابل السعر، والتقييم، واقتراح أفضل توقيت لزيارتها.`;

      const response = await cohere.chat({
        message: prompt,
        temperature: 0.7,
      });

      aiExplanation = response.text?.trim() || '';
    } catch (error) {
      console.warn('⚠️ Cohere API call failed, falling back to heuristic explanation:', error.message);
    }
  }

  if (!aiExplanation) {
    aiExplanation = `بناءً على التحليل المعرفي لحركة السير المباشرة والتقييمات، نرشح لك وجهة "${bestPlace.name}". تتميز هذه الوجهة بمسافة قريبة تبلغ حوالي ${bestPlace.distanceKm} كم مع حالة مرور (${bestPlace.trafficLevel === 'Low' ? 'منخفضة وانسيابية ممتازة' : 'متوسطة'}) بزمن وصول مقدر بـ ${bestPlace.estimatedMinutes} دقيقة، إلى جانب تقييم استثنائي يبلغ ${bestPlace.rating}/5 ومعدل تكلفة (${bestPlace.priceRange}) يناسب جدول رحلتك اليوم.`;
  }

  return {
    recommendedPlace: bestPlace,
    explanation: aiExplanation,
    rankedPlaces: evaluatedPlaces,
    evaluatedAt: new Date(),
  };
};
