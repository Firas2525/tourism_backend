const ARABIC_REGEX = /[\u0600-\u06FF]/;

export const CATEGORY_MAP = {
  landmarks: { en: 'Landmarks', ar: 'معالم' },
  restaurants: { en: 'Restaurants', ar: 'مطاعم' },
  hotels: { en: 'Hotels', ar: 'فنادق' },
  shops: { en: 'Shops', ar: 'محلات' },
};

export const normalizeLang = (rawLang) => {
  if (!rawLang || typeof rawLang !== 'string') return 'en';
  const cleaned = rawLang.trim().toLowerCase();
  if (cleaned.startsWith('ar')) return 'ar';
  return 'en';
};

export const extractLangFromReq = (req) => {
  return normalizeLang(
    req.query?.lang ||
      req.body?.lang ||
      req.headers?.['accept-language'] ||
      'en'
  );
};

export const normalizeCategory = (rawCategory) => {
  if (!rawCategory || typeof rawCategory !== 'string') return 'landmarks';
  const val = rawCategory.trim().toLowerCase();

  if (
    ['landmarks', 'landmark', 'معالم', 'معلم', 'historical', 'cultural', 'nature', 'coastal'].includes(
      val
    )
  ) {
    return 'landmarks';
  }
  if (
    ['restaurants', 'restaurant', 'مطاعم', 'مطعم', 'dining', 'cafe', 'food'].includes(
      val
    )
  ) {
    return 'restaurants';
  }
  if (['hotels', 'hotel', 'فنادق', 'فندق', 'resort', 'stay'].includes(val)) {
    return 'hotels';
  }
  if (
    ['shops', 'shop', 'محلات', 'محل', 'shopping', 'souq', 'souk', 'market', 'mall'].includes(
      val
    )
  ) {
    return 'shops';
  }
  return 'landmarks';
};

/**
 * Extracts English & Arabic values from flexible API payloads:
 * supports camelCase (nameEn/nameAr), snake_case (name_en/name_ar),
 * nested object (name: { en, ar }), or single fallback string (name).
 */
export const extractBilingualField = (body, baseKey, fallbackEn = '', fallbackAr = '') => {
  const camelEn = `${baseKey}En`;
  const camelAr = `${baseKey}Ar`;
  const snakeBase = baseKey.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
  const snakeEn = `${snakeBase}_en`;
  const snakeAr = `${snakeBase}_ar`;

  let enVal = body[camelEn] ?? body[snakeEn];
  let arVal = body[camelAr] ?? body[snakeAr];
  const raw = body[baseKey] ?? body[snakeBase];

  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    enVal = enVal ?? raw.en;
    arVal = arVal ?? raw.ar;
  } else if (typeof raw === 'string' && raw.trim().length > 0) {
    const trimmed = raw.trim();
    if (ARABIC_REGEX.test(trimmed)) {
      arVal = arVal || trimmed;
      enVal = enVal || trimmed;
    } else {
      enVal = enVal || trimmed;
      arVal = arVal || trimmed;
    }
  }

  const finalEn = (typeof enVal === 'string' ? enVal.trim() : '') || (typeof arVal === 'string' ? arVal.trim() : '') || fallbackEn;
  const finalAr = (typeof arVal === 'string' ? arVal.trim() : '') || (typeof enVal === 'string' ? enVal.trim() : '') || fallbackAr;

  return { en: finalEn, ar: finalAr };
};

export const formatPlaceRow = (row, lang = 'en') => {
  if (!row) return null;
  const resolvedLang = normalizeLang(lang);
  const categoryKey = normalizeCategory(row.category);
  const catMeta = CATEGORY_MAP[categoryKey] || CATEGORY_MAP.landmarks;

  const nameEn = row.nameEn || row.name_en || row.name || '';
  const nameAr = row.nameAr || row.name_ar || row.name || '';
  const descriptionEn = row.descriptionEn || row.description_en || row.description || '';
  const descriptionAr = row.descriptionAr || row.description_ar || row.description || '';
  const cityEn = row.cityEn || row.city_en || 'Damascus';
  const cityAr = row.cityAr || row.city_ar || 'دمشق';
  const addressEn = row.addressEn || row.address_en || `${cityEn}, Syria`;
  const addressAr = row.addressAr || row.address_ar || `${cityAr}، سوريا`;
  const openingHoursEn = row.openingHoursEn || row.opening_hours_en || row.openingHours || row.opening_hours || '09:00 AM - 08:00 PM';
  const openingHoursAr = row.openingHoursAr || row.opening_hours_ar || row.openingHours || row.opening_hours || '09:00 صباحاً - 08:00 مساءً';

  return {
    ...row,
    category: categoryKey,
    categoryEn: catMeta.en,
    categoryAr: catMeta.ar,
    name: resolvedLang === 'ar' ? nameAr : nameEn,
    nameEn,
    nameAr,
    description: resolvedLang === 'ar' ? descriptionAr : descriptionEn,
    descriptionEn,
    descriptionAr,
    city: resolvedLang === 'ar' ? cityAr : cityEn,
    cityEn,
    cityAr,
    address: resolvedLang === 'ar' ? addressAr : addressEn,
    addressEn,
    addressAr,
    openingHours: resolvedLang === 'ar' ? openingHoursAr : openingHoursEn,
    openingHoursEn,
    openingHoursAr,
  };
};
