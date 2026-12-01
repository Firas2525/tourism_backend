import { CohereClient } from 'cohere-ai';
import { query } from '../../config/db.js';
import { BASE_PLACE_SELECT, calculateDistanceKm } from '../places/places.service.js';
import { ENV } from '../../config/env.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import { formatPlaceRow, normalizeLang } from '../../utils/localization.js';

let cohere = null;
if (ENV.COHERE_API_KEY) {
  try {
    cohere = new CohereClient({ token: ENV.COHERE_API_KEY });
  } catch (err) {
    console.warn('⚠️ Could not initialize Cohere client:', err.message);
  }
}

/**
 * Queries free public OSRM API for REAL road distance & driving duration.
 * Falls back transparently to Haversine road estimate (1.25x road factor, 42-75 km/h)
 * ONLY when real user GPS coordinates are available and OSRM is unreachable.
 */
const getRealDistanceAndEta = async (userLat, userLon, placeLat, placeLon) => {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const url = `https://router.project-osrm.org/route/v1/driving/${userLon},${userLat};${placeLon},${placeLat}?overview=false`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const route = data?.routes?.[0];
      if (route && typeof route.distance === 'number' && typeof route.duration === 'number') {
        return {
          distanceKm: Number((route.distance / 1000).toFixed(1)),
          estimatedMinutes: Math.max(1, Math.round(route.duration / 60)),
          isRealRoadRoute: true,
        };
      }
    }
  } catch (_) {
    // Fallback to transparent mathematical estimate below
  }

  const straightKm = calculateDistanceKm(userLat, userLon, placeLat, placeLon);
  const estRoadKm = Number((straightKm * 1.25).toFixed(1));
  const avgSpeedKmH = estRoadKm > 40 ? 75 : 42;
  const estimatedMinutes = Math.max(1, Math.round((estRoadKm / avgSpeedKmH) * 60));
  return {
    distanceKm: estRoadKm,
    estimatedMinutes,
    isRealRoadRoute: false,
  };
};

export const evaluateAndRecommend = async ({
  userLat,
  userLon,
  placeIds = [],
  preferences = {},
  lang = 'en',
}) => {
  const resolvedLang = normalizeLang(lang);

  if (!cohere || !ENV.COHERE_API_KEY) {
    throw new ApiError(
      resolvedLang === 'ar'
        ? 'خدمة الذكاء الاصطناعي غير مفعّلة حالياً: مفتاح COHERE_API_KEY الحقيقي غير موجود على السيرفر.'
        : 'AI service is not configured: a valid COHERE_API_KEY is missing on the server.',
      HTTP_STATUS.SERVICE_UNAVAILABLE || 503
    );
  }

  let places = [];

  if (placeIds && placeIds.length > 0) {
    const numericIds = placeIds.map((id) => parseInt(id)).filter((id) => !isNaN(id));
    if (numericIds.length > 0) {
      const { rows } = await query(`${BASE_PLACE_SELECT} WHERE id = ANY($1::int[])`, [numericIds]);
      places = rows;
    }
  }

  if (places.length === 0) {
    const { rows } = await query(`${BASE_PLACE_SELECT} ORDER BY id ASC LIMIT 6`);
    places = rows;
  }

  if (places.length === 0) {
    return {
      recommendedPlace: null,
      explanation: resolvedLang === 'ar' ? 'لا توجد أماكن متاحة للتقييم.' : 'No places available for evaluation.',
      explanationEn: 'No places available for evaluation.',
      explanationAr: 'لا توجد أماكن متاحة للتقييم.',
      rankedPlaces: [],
      evaluatedAt: new Date(),
    };
  }

  const hasValidUserCoords =
    typeof userLat === 'number' &&
    typeof userLon === 'number' &&
    !isNaN(userLat) &&
    !isNaN(userLon);

  const evaluatedPlaces = await Promise.all(
    places.map(async (rawPlace) => {
      const place = formatPlaceRow(rawPlace, resolvedLang);
      let distanceKm = null;
      let estimatedMinutes = null;
      let isRealRoadRoute = false;

      if (hasValidUserCoords) {
        const routeInfo = await getRealDistanceAndEta(
          userLat,
          userLon,
          place.latitude,
          place.longitude
        );
        distanceKm = routeInfo.distanceKm;
        estimatedMinutes = routeInfo.estimatedMinutes;
        isRealRoadRoute = routeInfo.isRealRoadRoute;
      }

      return {
        ...place,
        distanceKm,
        estimatedMinutes,
        isRealRoadRoute,
        trafficLevel: null, // No live traffic API integrated
      };
    })
  );

  // Rank strictly by real available metrics (closest first if GPS present, then highest rating)
  evaluatedPlaces.sort((a, b) => {
    if (a.distanceKm !== null && b.distanceKm !== null && a.distanceKm !== b.distanceKm) {
      return a.distanceKm - b.distanceKm;
    }
    const rA = a.rating ?? -1;
    const rB = b.rating ?? -1;
    return rB - rA;
  });

  const bestPlace = evaluatedPlaces[0];

  const prompt =
    resolvedLang === 'ar'
      ? `أنت مساعد سياحي حقيقي للسياحة في سوريا. لا تخترع أي أرقام غير موجودة (إن كانت القيمة "غير متوفر" فلا تخمّنها).
الوجهات المتاحة للمقارنة:
${evaluatedPlaces
  .map(
    (p, idx) =>
      `${idx + 1}. ${p.nameAr} (${p.cityAr || 'غير متوفر'}) - التصنيف: ${p.categoryAr}، التقييم: ${p.rating ?? 'غير متوفر'}، المسافة: ${p.distanceKm !== null ? `${p.distanceKm} كم` : 'غير متوفر'}، الوقت التقديري للوصول بالسيارة: ${p.estimatedMinutes !== null ? `${p.estimatedMinutes} دقيقة` : 'غير متوفر'}، السعر: ${p.ticketPrice !== null ? `$${p.ticketPrice}` : 'غير متوفر'}.`
  )
  .join('\n')}
تفضيل المستخدم: ${preferences.budget || 'غير محدد'}.
اكتب توصية موجزة وصادقة باللغة العربية بناءً فقط على البيانات الحقيقية أعلاه دون افتراض معلومات غير موجودة.`
      : `You are a factual tourism assistant for Syria. Never invent numbers or facts marked as "Not available".
Destinations to compare:
${evaluatedPlaces
  .map(
    (p, idx) =>
      `${idx + 1}. ${p.nameEn} (${p.cityEn || 'Not available'}) - Category: ${p.categoryEn}, Rating: ${p.rating ?? 'Not available'}, Distance: ${p.distanceKm !== null ? `${p.distanceKm} km` : 'Not available'}, Est. Driving Time: ${p.estimatedMinutes !== null ? `${p.estimatedMinutes} min` : 'Not available'}, Ticket Price: ${p.ticketPrice !== null ? `$${p.ticketPrice}` : 'Not available'}.`
  )
  .join('\n')}
User preference: ${preferences.budget || 'Not specified'}.
Write a concise, honest recommendation in English strictly based on the real data provided above without fabricating missing details.`;

  let aiExplanation = '';
  try {
    const response = await cohere.chat({
      model: ENV.COHERE_MODEL,
      message: prompt,
      temperature: 0.4,
    });
    aiExplanation = response.text?.trim() || '';
  } catch (error) {
    throw new ApiError(
      resolvedLang === 'ar'
        ? `فشل الاتصال بخدمة Cohere AI: ${error.message}`
        : `Cohere AI request failed: ${error.message}`,
      502
    );
  }

  if (!aiExplanation) {
    throw new ApiError(
      resolvedLang === 'ar'
        ? 'لم تُرجع خدمة Cohere AI أي إجابة.'
        : 'Cohere AI returned an empty response.',
      502
    );
  }

  return {
    recommendedPlace: bestPlace,
    explanation: aiExplanation,
    explanationEn: resolvedLang === 'en' ? aiExplanation : '',
    explanationAr: resolvedLang === 'ar' ? aiExplanation : '',
    rankedPlaces: evaluatedPlaces,
    evaluatedAt: new Date(),
  };
};
