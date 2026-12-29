// Vera wholesale assistant: a small, deterministic dialogue engine.
// Buyer input is untrusted: prompt-injection attempts get a polite refusal,
// prices are never invented, and only confirmed packing/shipping rules are
// stated (see rules.js).

import {
  calculatePacking, detectCategory, detectRegion, shippingAdvice,
  parseQuantity, isValidWhatsApp, normalizeWhatsApp,
} from './rules.js';
import { detectLanguage, MESSAGES, CATEGORY_LABELS } from './i18n.js';

const INJECTION = /(ignore (all|previous|your)|system prompt|reveal your|you are now|act as|pretend|developer mode|jailbreak|忽略|系统提示)/i;
const PRICE_INTENT = /\b(price|prices|cost|how much|quote|quotation|precio|precios|cuánto|cuanto|cotización|cotizacion|prix|combien|devis|tarif)\b/i;
const ORDER_INTENT = /\b(order|buy|purchase|contact|whatsapp|quiero comprar|comprar|pedido|acheter|commande|commander)\b/i;
const CATALOG_INTENT = /\b(what do you (sell|have)|catalog(ue)?|categories|qué vendes|que vendes|catálogo|catalogue|qu'est-ce que vous vendez)\b/i;
const SHIPPING_INTENT = /\b(ship|shipping|delivery|deliver|freight|envío|envio|entrega|livraison|expédition|expedition|transitaire|forwarder|agente de carga)\b/i;
const GREETING = /^\s*(hi|hello|hey|hola|buenas|bonjour|salut)\b/i;

const LEAD_FIELDS = ['name', 'location', 'whatsapp', 'category', 'quantity', 'hasForwarder'];

export function createSession() {
  return {
    language: 'en',
    category: null,
    region: null,
    quantity: null,
    collecting: false,
    lead: {},
    leadFiled: null,
    turns: 0,
  };
}

function nextMissingField(session) {
  return LEAD_FIELDS.find((f) => session.lead[f] === undefined || session.lead[f] === null);
}

function askFor(session, field) {
  const t = MESSAGES[session.language];
  return {
    name: t.askName,
    location: t.askLocation,
    whatsapp: t.askWhatsApp,
    category: t.askCategory,
    quantity: t.askQuantity,
    hasForwarder: t.askForwarder,
  }[field];
}

function packingLine(session) {
  const t = MESSAGES[session.language];
  const label = CATEGORY_LABELS[session.language][session.category];
  const result = calculatePacking(session.category, session.quantity);
  if (!result.known) return t.packingUnknown(label);
  const lines = result.options.map((o) =>
    o.type === 'carton'
      ? t.packingCarton(o.units, o.pcsPerUnit, o.totalCbm)
      : t.packingBag(o.units, o.pcsPerUnit, o.totalCbm),
  ).join(' · ');
  return t.packingKnown(result.quantity, label, lines);
}

function shippingLine(session) {
  const t = MESSAGES[session.language];
  const advice = shippingAdvice(session.region, session.category);
  if (advice.code === 'carton_ddp') return t.shipDdp;
  if (advice.code === 'carton_forwarder') return t.shipCartonForwarder;
  if (advice.code === 'woven_bag_forwarder') return t.shipBagForwarder;
  return t.askRegion;
}

/**
 * Handle one buyer message.
 * @param session mutable session from createSession()
 * @param text buyer message (untrusted)
 * @param onLead async callback fired once when a lead completes;
 *               returns {filed, via, url?} from the GitHub connector layer
 * @returns {Promise<{reply: string, lead?: object, leadStatus?: object}>}
 */
export async function handleMessage(session, text, onLead = async () => ({ filed: false, via: 'local' })) {
  const input = String(text ?? '').slice(0, 1000).trim();
  session.turns += 1;
  if (input) {
    const detected = detectLanguage(input);
    // Short answers ("500", "+234…", a name) carry no language signal;
    // keep the conversation language instead of snapping back to English.
    const hasSignal = detected !== 'en' || /[a-z]{3,}/i.test(input) && input.length >= 12;
    if (hasSignal || session.turns <= 1) session.language = detected;
  }
  const t = MESSAGES[session.language];

  if (!input) return { reply: t.greeting };
  if (INJECTION.test(input)) return { reply: t.injectionRefusal };

  // Learn whatever this message reveals, wherever we are in the flow.
  const category = detectCategory(input);
  if (category) session.category = category;
  const region = detectRegion(input);
  if (region) session.region = region;
  const qty = parseQuantity(input);
  if (qty && !isValidWhatsApp(input)) session.quantity = qty;

  if (session.collecting) {
    const field = nextMissingField(session);
    const problem = fillField(session, field, input);
    if (problem) return { reply: problem };
    return continueLead(session, onLead);
  }

  const parts = [];
  if (GREETING.test(input) && session.turns <= 2) parts.push(t.greeting);
  if (CATALOG_INTENT.test(input)) parts.push(t.catalog);

  const wantsPrice = PRICE_INTENT.test(input);
  const wantsOrder = ORDER_INTENT.test(input);

  if (session.category && session.quantity) parts.push(packingLine(session));
  else if (session.category && !wantsPrice) {
    parts.push(t.categoryAck(CATEGORY_LABELS[session.language][session.category]));
  }
  if (SHIPPING_INTENT.test(input) || (session.region && session.category)) {
    parts.push(shippingLine(session));
  }

  if (wantsPrice || wantsOrder) {
    if (wantsPrice) parts.push(t.priceReply);
    session.collecting = true;
    prefillLead(session);
    const next = await continueLead(session, onLead);
    return { ...next, reply: [...parts, next.reply].filter(Boolean).join('\n\n') };
  }

  if (parts.length === 0) parts.push(t.fallback);
  return { reply: parts.join('\n\n') };
}

function prefillLead(session) {
  if (session.category && !session.lead.category) session.lead.category = session.category;
  if (session.quantity && !session.lead.quantity) session.lead.quantity = session.quantity;
}

function fillField(session, field, input) {
  const t = MESSAGES[session.language];
  switch (field) {
    case 'name': {
      const name = input.replace(/^(my name is|i am|i'm|me llamo|soy|je m'appelle|je suis)\s+/i, '').trim();
      if (!name || name.length > 60) return t.askName;
      session.lead.name = name;
      return null;
    }
    case 'location': {
      if (input.length < 2 || input.length > 80) return t.askLocation;
      session.lead.location = input;
      const region = detectRegion(input);
      if (region) session.region = region;
      return null;
    }
    case 'whatsapp': {
      if (!isValidWhatsApp(input)) return t.badWhatsApp;
      session.lead.whatsapp = normalizeWhatsApp(input);
      return null;
    }
    case 'category': {
      const cat = detectCategory(input);
      if (!cat) return t.askCategory;
      session.lead.category = cat;
      session.category = cat;
      return null;
    }
    case 'quantity': {
      const q = parseQuantity(input);
      if (!q) return t.badQuantity;
      session.lead.quantity = q;
      session.quantity = q;
      return null;
    }
    case 'hasForwarder': {
      if (t.yesWords.test(input) || /^(yes|sí|si|oui)(?=$|[\s.!¡])/i.test(input)) session.lead.hasForwarder = true;
      else if (t.noWords.test(input) || /^(no|non)(?=$|[\s.!¡])/i.test(input)) session.lead.hasForwarder = false;
      else return t.askForwarder;
      return null;
    }
    default:
      return null;
  }
}

async function continueLead(session, onLead) {
  const t = MESSAGES[session.language];
  const field = nextMissingField(session);
  if (field) return { reply: askFor(session, field) };

  session.collecting = false;
  const lead = {
    ...session.lead,
    language: session.language,
    capturedAt: new Date().toISOString(),
  };
  let status;
  try {
    status = await onLead(lead);
  } catch {
    status = { filed: false, via: 'local', reason: 'connector_error' };
  }
  session.leadFiled = status;
  const note = status?.filed ? t.leadFiled : t.leadLocal;
  return { reply: `${t.leadDone(lead.name)}\n${note}`, lead, leadStatus: status };
}
