import { CohereClient } from 'cohere-ai';
import { query, DEFAULT_SYRIA_LAT, DEFAULT_SYRIA_LON } from '../../config/db.js';
import { BASE_PLACE_SELECT, calculateDistanceKm } from '../places/places.service.js';
import { ENV } from '../../config/env.js';
import { formatPlaceRow, normalizeLang } from '../../utils/localization.js';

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

  const effectiveSpeedKmH = Math.max(15, 55 / congestionFactor);
  const estimatedMinutes = Math.round((distanceKm / effectiveSpeedKmH) * 60);

  return {
    trafficLevel,
    congestionFactor,
    estimatedMinutes: Math.max(5, estimatedMinutes),
  };
};

export const evaluateAndRecommend = async ({
  userLat = DEFAULT_SYRIA_LAT,
  userLon = DEFAULT_SYRIA_LON,
  placeIds = [],
  preferences = {},
  lang = 'en',
}) => {
  const resolvedLang = normalizeLang(lang);
  let places = [];

  if (placeIds && placeIds.length > 0) {
    const numericIds = placeIds.map((id) => parseInt(id)).filter((id) => !isNaN(id));
    if (numericIds.length > 0) {
      const { rows } = await query(`${BASE_PLACE_SELECT} WHERE id = ANY($1::int[])`, [numericIds]);
      places = rows;
    }
  }

  if (places.length === 0) {
    const { rows } = await query(`${BASE_PLACE_SELECT} ORDER BY featured DESC, rating DESC LIMIT 6`);
    places = rows;
  }

  if (places.length === 0) {
    const msgEn = 'No places available for evaluation.';
    const msgAr = 'لا توجد أماكن محددة للتقييم.';
    return {
      recommendedPlace: null,
      explanation: resolvedLang === 'ar' ? msgAr : msgEn,
      explanationEn: msgEn,
      explanationAr: msgAr,
      rankedPlaces: [],
      evaluatedAt: new Date(),
    };
  }

  const evaluatedPlaces = places.map((rawPlace) => {
    const place = formatPlaceRow(rawPlace, resolvedLang);
    const distanceKm = calculateDistanceKm(userLat, userLon, place.latitude, place.longitude);
    const traffic = getTrafficCondition(distanceKm);

    const priceScore = place.priceRange === '$' ? 1.0 : place.priceRange === '$$' ? 0.7 : 0.4;
    const trafficScore =
      traffic.trafficLevel === 'Low' ? 1.0 : traffic.trafficLevel === 'Moderate' ? 0.6 : 0.3;
    const distanceScore = Math.max(0.1, 1 - distanceKm / 200);
    const ratingScore = (place.rating || 4.5) / 5.0;

    const compositeScore = Number(
      (ratingScore * 0.35 + trafficScore * 0.25 + distanceScore * 0.25 + priceScore * 0.15).toFixed(
        3
      )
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

  const fallbackEn = `Based on real-time traffic, distance, and visitor ratings across Syria, we recommend "${bestPlace.nameEn}" in ${bestPlace.cityEn}. It is approximately ${bestPlace.distanceKm} km away with ${bestPlace.trafficLevel.toLowerCase()} traffic (~${bestPlace.estimatedMinutes} min drive), boasting an exceptional ${bestPlace.rating}/5 rating and a (${bestPlace.priceRange}) price tier that fits your trip perfectly.`;

  const fallbackAr = `بناءً على التحليل الذكي لحركة المرور والمسافات والتقييمات في سوريا، نرشح لك وجهة "${bestPlace.nameAr}" في ${bestPlace.cityAr}. تبعد الوجهة حوالي ${bestPlace.distanceKm} كم مع حالة مرور (${bestPlace.trafficLevel === 'Low' ? 'منخفضة وانسيابية ممتازة' : bestPlace.trafficLevel === 'Moderate' ? 'متوسطة' : 'مزدحمة'}) بزمن وصول مقدر بـ ${bestPlace.estimatedMinutes} دقيقة، وتتميز بتقييم رائع يبلغ ${bestPlace.rating}/5 وفئة سعرية (${bestPlace.priceRange}) مناسبة لرحلتك اليوم.`;

  let aiExplanation = '';

  if (cohere) {
    try {
      const prompt =
        resolvedLang === 'ar'
          ? `أنت المساعد الذكي لنظام السياحة الذكي في سوريا (Smart Tourism Syria AI Engine).
لديك قائمة بالوجهات السياحية السورية التي قارنها النظام:
${evaluatedPlaces
  .map(
    (p, idx) =>
      `${idx + 1}. ${p.nameAr} (${p.cityAr}) - التقييم: ${p.rating}/5، المسافة: ${p.distanceKm} كم، حالة المرور: ${p.trafficLevel}، زمن الوصول: ${p.estimatedMinutes} دقيقة، فئة السعر: ${p.priceRange}.`
  )
  .join('\n')}
تفضيل المستخدم: ${preferences.budget || 'أفضل تجربة بأقل ازدحام'}.
الوجهة الأعلى ترشيحاً هي: "${bestPlace.nameAr}" في ${bestPlace.cityAr}.
اكتب تقريراً سياحياً ذكياً وموجزاً في فقرتين باللغة العربية يشرح سبب ترشيح هذه الوجهة السورية تحديداً، مع التركيز على المرور والقيمة والتقييم وأفضل وقت للزيارة.`
          : `You are the Smart Tourism Syria AI Assistant.
Here are the Syrian destinations compared by the system:
${evaluatedPlaces
  .map(
    (p, idx) =>
      `${idx + 1}. ${p.nameEn} (${p.cityEn}) - Rating: ${p.rating}/5, Distance: ${p.distanceKm} km, Traffic: ${p.trafficLevel}, ETA: ${p.estimatedMinutes} min, Price Tier: ${p.priceRange}.`
  )
  .join('\n')}
User preference: ${preferences.budget || 'Best experience with smooth traffic'}.
Top ranked destination: "${bestPlace.nameEn}" in ${bestPlace.cityEn}.
Write a concise, engaging 2-paragraph recommendation in English explaining why this Syrian destination is the #1 choice based on traffic flow, rating, value, and best visiting time.`;

      const response = await cohere.chat({
        message: prompt,
        temperature: 0.7,
      });

      aiExplanation = response.text?.trim() || '';
    } catch (error) {
      console.warn('⚠️ Cohere API call failed, falling back to heuristic explanation:', error.message);
    }
  }

  const finalExplanation = aiExplanation || (resolvedLang === 'ar' ? fallbackAr : fallbackEn);

  return {
    recommendedPlace: bestPlace,
    explanation: finalExplanation,
    explanationEn: resolvedLang === 'en' ? finalExplanation : fallbackEn,
    explanationAr: resolvedLang === 'ar' ? finalExplanation : fallbackAr,
    rankedPlaces: evaluatedPlaces,
    evaluatedAt: new Date(),
  };
};
