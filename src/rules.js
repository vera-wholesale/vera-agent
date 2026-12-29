// Vera's real operating rules. Only figures confirmed by the business live
// here — anything not listed is confirmed privately in the quote, never
// invented by the agent.

export const CARTON_CBM = 0.07;

const PACKING = {
  kids: [
    { type: 'carton', pcsPerUnit: 100, cbmPerUnit: CARTON_CBM },
    { type: 'woven_bag', pcsPerUnit: 250, cbmPerUnit: 0.18 },
  ],
  dresses: [{ type: 'woven_bag', pcsPerUnit: 200, cbmPerUnit: 0.22 }],
};

export const CATEGORIES = [
  'kids', 'dresses', 'jeans', 'women', 'men', 'office', 'shoes', 'bags',
];

const CATEGORY_PATTERNS = [
  ['kids', /\b(kids?|children|child|baby|babies|niñ[oa]s?|bebés?|enfants?|bébés?)\b/i],
  ['dresses', /\b(dress(es)?|vestidos?|robes?)\b/i],
  ['jeans', /\b(jeans|denim|vaqueros|tejanos)\b/i],
  ['shoes', /\b(shoes?|sneakers?|footwear|zapatos|calzado|chaussures?)\b/i],
  ['bags', /\b(handbags?|purses?|bolsos|carteras|sacs? à main|bags?)\b/i],
  ['office', /\b(office wear|oficina|bureau)\b/i],
  ['women', /\b(women|woman|ladies|mujer(es)?|damas?|femmes?)\b/i],
  ['men', /\b(men|man|hombres?|hommes?)\b/i],
];

export function detectCategory(text = '') {
  // "woven bag" describes packaging, not the bags category.
  const cleaned = String(text).replace(/woven bags?|bolsas tejidas|sacs tissés?/gi, ' ');
  for (const [category, pattern] of CATEGORY_PATTERNS) {
    if (pattern.test(cleaned)) return category;
  }
  return null;
}

const REGION_PATTERNS = [
  ['north_america', /\b(usa|u\.s\.a?|united states|canada|mexico|méxico|estados unidos|états-unis|new york|los angeles|miami|houston|toronto|vancouver)\b/i],
  ['europe', /\b(spain|españa|france|francia|paris|madrid|barcelona|germany|alemania|italy|italia|portugal|uk|united kingdom|england|london|netherlands|holanda|belgium|poland|polonia|romania|greece|grecia|europe|europa)\b/i],
  ['australia', /\b(australia|sydney|melbourne|brisbane|perth)\b/i],
  ['africa', /\b(nigeria|ghana|kenya|south africa|sudáfrica|afrique du sud|cameroon|camerún|cameroun|senegal|sénégal|ivory coast|côte d.?ivoire|costa de marfil|congo|angola|mozambique|tanzania|uganda|ethiopia|etiopía|zambia|zimbabwe|mali|burkina|guinea|togo|benin|bénin|lagos|accra|nairobi|abidjan|dakar|douala|kinshasa|africa|áfrica|afrique)\b/i],
  ['south_america', /\b(brazil|brasil|peru|perú|colombia|chile|argentina|venezuela|ecuador|bolivia|paraguay|uruguay|guyana|são paulo|lima|bogotá|santiago|caracas|south america|sudamérica|amérique du sud)\b/i],
];

export function detectRegion(text = '') {
  for (const [region, pattern] of REGION_PATTERNS) {
    if (pattern.test(String(text))) return region;
  }
  return null;
}

/** Packing options for a category + quantity; unknown combos stay unknown. */
export function calculatePacking(category, quantity) {
  const qty = Number(quantity);
  if (!category || !Number.isFinite(qty) || qty <= 0 || !PACKING[category]) {
    return { known: false, category: category ?? null, quantity: qty || null, options: [] };
  }
  const options = PACKING[category].map(({ type, pcsPerUnit, cbmPerUnit }) => {
    const units = Math.ceil(qty / pcsPerUnit);
    return {
      type,
      pcsPerUnit,
      cbmPerUnit,
      units,
      totalCbm: Math.round(units * cbmPerUnit * 1000) / 1000,
    };
  });
  return { known: true, category, quantity: qty, options };
}

/**
 * Shipping route by region:
 *  - North America / Europe / Australia: cartons, DDP door-to-door.
 *  - Africa / South America: woven bags to the buyer's forwarder in China
 *    (Vera can help find one); bags & shoes to Africa ship in cartons.
 */
export function shippingAdvice(region, category = null) {
  if (!region) return { code: 'ask_region', region: null };
  if (['north_america', 'europe', 'australia'].includes(region)) {
    return { code: 'carton_ddp', region, packaging: 'carton', ddp: true };
  }
  if (region === 'africa' && (category === 'bags' || category === 'shoes')) {
    return { code: 'carton_forwarder', region, packaging: 'carton', ddp: false };
  }
  return { code: 'woven_bag_forwarder', region, packaging: 'woven_bag', ddp: false };
}

export function parseQuantity(text = '') {
  const s = String(text).replace(/,/g, '');
  const k = s.match(/(\d+(?:\.\d+)?)\s*k\b/i);
  if (k) return Math.round(parseFloat(k[1]) * 1000);
  const m = s.match(/\d+(?:\.\d+)?/);
  if (!m) return null;
  const n = parseFloat(m[0]);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

/** WhatsApp numbers: optional +, 7–15 digits, spaces/dashes allowed. */
export function isValidWhatsApp(text = '') {
  const s = String(text).trim();
  if (!/^\+?[0-9][0-9\s\-()]*$/.test(s)) return false;
  const digits = s.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function normalizeWhatsApp(text = '') {
  const s = String(text).trim();
  const digits = s.replace(/\D/g, '');
  return s.startsWith('+') ? `+${digits}` : digits;
}
