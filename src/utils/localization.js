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
 * Extracts English & Arabic values strictly from provided input without fabricating defaults.
 */
export const extractBilingualField = (body, baseKey, fallbackEn = null, fallbackAr = null) => {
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
    } else {
      enVal = enVal || trimmed;
    }
  }

  const cleanEn = typeof enVal === 'string' && enVal.trim().length > 0 ? enVal.trim() : null;
  const cleanAr = typeof arVal === 'string' && arVal.trim().length > 0 ? arVal.trim() : null;

  return {
    en: cleanEn ?? fallbackEn,
    ar: cleanAr ?? fallbackAr,
  };
};

export const formatPlaceRow = (row, lang = 'en') => {
  if (!row) return null;
  const resolvedLang = normalizeLang(lang);
  const categoryKey = normalizeCategory(row.category);
  const catMeta = CATEGORY_MAP[categoryKey] || CATEGORY_MAP.landmarks;

  const nameEn = row.nameEn ?? row.name_en ?? null;
  const nameAr = row.nameAr ?? row.name_ar ?? null;
  const descriptionEn = row.descriptionEn ?? row.description_en ?? null;
  const descriptionAr = row.descriptionAr ?? row.description_ar ?? null;
  const cityEn = row.cityEn ?? row.city_en ?? null;
  const cityAr = row.cityAr ?? row.city_ar ?? null;
  const addressEn = row.addressEn ?? row.address_en ?? null;
  const addressAr = row.addressAr ?? row.address_ar ?? null;
  const openingHoursEn = row.openingHoursEn ?? row.opening_hours_en ?? null;
  const openingHoursAr = row.openingHoursAr ?? row.opening_hours_ar ?? null;

  return {
    ...row,
    category: categoryKey,
    categoryEn: catMeta.en,
    categoryAr: catMeta.ar,
    name: resolvedLang === 'ar' ? (nameAr || nameEn || '') : (nameEn || nameAr || ''),
    nameEn,
    nameAr,
    description:
      resolvedLang === 'ar'
        ? (descriptionAr || descriptionEn || '')
        : (descriptionEn || descriptionAr || ''),
    descriptionEn,
    descriptionAr,
    city: resolvedLang === 'ar' ? cityAr : cityEn,
    cityEn,
    cityAr,
    address: resolvedLang === 'ar' ? addressAr : addressEn,
    addressEn,
    addressAr,
    rating: row.rating !== null && row.rating !== undefined ? Number(row.rating) : null,
    priceRange: row.priceRange ?? row.price_range ?? null,
    ticketPrice:
      row.ticketPrice !== null && row.ticketPrice !== undefined ? Number(row.ticketPrice) : null,
    openingHours: resolvedLang === 'ar' ? openingHoursAr : openingHoursEn,
    openingHoursEn,
    openingHoursAr,
    images: Array.isArray(row.images) ? row.images.filter(Boolean) : [],
  };
};
