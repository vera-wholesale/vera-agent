// English / Spanish / French copy. Prices are never stated here: Vera quotes
// privately on WhatsApp, so every price path leads to lead capture.

const ES_HINTS = /\b(hola|gracias|precio|precios|cuánto|cuanto|quiero|necesito|ropa|vestidos?|niñ[oa]s?|zapatos|bolsos|envío|envio|mayorista|por mayor|españa|méxico|sí|tengo|busco|comprar)\b/i;
const FR_HINTS = /\b(bonjour|merci|prix|combien|je veux|je cherche|vêtements|robes?|enfants?|chaussures?|livraison|grossiste|en gros|france|oui|acheter|besoin)\b/i;

export function detectLanguage(text = '') {
  const s = String(text);
  const es = (s.match(new RegExp(ES_HINTS, 'gi')) || []).length;
  const fr = (s.match(new RegExp(FR_HINTS, 'gi')) || []).length;
  if (es === 0 && fr === 0) return 'en';
  return es >= fr ? 'es' : 'fr';
}

export const CATEGORY_LABELS = {
  en: { kids: "kids' clothes", dresses: "women's dresses", jeans: 'jeans', women: "women's clothes", men: "men's clothes", office: 'office wear', shoes: 'shoes', bags: 'bags' },
  es: { kids: 'ropa de niños', dresses: 'vestidos de mujer', jeans: 'jeans', women: 'ropa de mujer', men: 'ropa de hombre', office: 'ropa de oficina', shoes: 'zapatos', bags: 'bolsos' },
  fr: { kids: 'vêtements pour enfants', dresses: 'robes pour femmes', jeans: 'jeans', women: 'vêtements pour femmes', men: 'vêtements pour hommes', office: 'tenues de bureau', shoes: 'chaussures', bags: 'sacs' },
};

export const MESSAGES = {
  en: {
    greeting: "Hi, I'm Vera's wholesale assistant 🎄 We supply mixed-bale wholesale clothing, shoes and bags from China — many styles, brand new, good quality, fast-selling. Tell me what you sell and where you are, and I'll work out packing and shipping for you.",
    catalog: "Our mixed bales cover kids' clothes, women's dresses, jeans, women's and men's clothes, office wear, shoes and bags — many styles in every bale, all brand new. Which category are you interested in?",
    categoryAck: (label) => `Great choice — our ${label} bales mix many styles, all brand new and fast-selling. How many pieces are you thinking of, and which country/city would we ship to?`,
    priceReply: "Wholesale prices depend on category and quantity, so Vera quotes them privately on WhatsApp — I never guess a price here. Leave me your details and she'll send you an exact quote.",
    injectionRefusal: "I can only help with Vera's wholesale catalogue, packing, shipping and quotes. What category are you interested in?",
    packingKnown: (qty, label, lines) => `For ${qty} pieces of ${label}: ${lines}.`,
    packingCarton: (u, pcs, cbm) => `${u} carton${u > 1 ? 's' : ''} (${pcs} pcs/carton, ${cbm} CBM total)`,
    packingBag: (u, pcs, cbm) => `${u} woven bag${u > 1 ? 's' : ''} (${pcs} pcs/bag, ${cbm} CBM total)`,
    packingUnknown: (label) => `Exact pack sizes for ${label} are confirmed in Vera's private quote, so I won't guess. A standard carton is 0.07 CBM.`,
    shipDdp: 'For your region we ship in cartons with DDP door-to-door delivery — customs and delivery to your door are handled for you.',
    shipCartonForwarder: 'Bags and shoes to Africa ship in cartons to your freight forwarder in China. No forwarder yet? Vera can help you find one.',
    shipBagForwarder: 'For your region we pack in woven bags and send them to your freight forwarder in China. No forwarder yet? Vera can help you find one.',
    askRegion: 'Which country and city would we ship to? Then I can tell you the packing and route.',
    askName: "Let's get your quote started. What's your name?",
    askLocation: 'Which country and city are you in?',
    askWhatsApp: "What's your WhatsApp number (with country code)? Vera will send the quote there.",
    badWhatsApp: "That number doesn't look complete — please send your WhatsApp with country code, e.g. +234 801 234 5678.",
    askCategory: 'Which category do you want quoted — kids, dresses, jeans, women, men, office wear, shoes or bags?',
    askQuantity: 'Roughly how many pieces?',
    badQuantity: 'Please give me a rough number of pieces, e.g. 500 or 2k.',
    askForwarder: 'Do you already have a freight forwarder in China? (yes / no)',
    leadDone: (name) => `Thanks ${name}! Your request is saved and Vera will message you on WhatsApp with the exact quote. 🎁`,
    leadFiled: 'Your lead was filed as a GitHub Issue for Vera to follow up.',
    leadLocal: 'Your lead card is shown below — Vera will follow up on WhatsApp.',
    fallback: "I can help with categories, packing volume, shipping routes and getting you a private quote. What do you sell, and where are you based?",
    yesWords: /^(yes|yeah|yep|sure|i do|i have)\b/i,
    noWords: /^(no|nope|not yet|i don'?t)\b/i,
  },
  es: {
    greeting: 'Hola, soy la asistente mayorista de Vera 🎄 Suministramos ropa, zapatos y bolsos al por mayor en pacas mixtas desde China: muchos estilos, todo nuevo, buena calidad y de venta rápida. Dime qué vendes y dónde estás, y calculo el empaque y el envío.',
    catalog: 'Nuestras pacas mixtas incluyen ropa de niños, vestidos de mujer, jeans, ropa de mujer y de hombre, ropa de oficina, zapatos y bolsos, con muchos estilos en cada paca, todo nuevo. ¿Qué categoría te interesa?',
    categoryAck: (label) => `Buena elección: nuestras pacas de ${label} mezclan muchos estilos, todo nuevo y de venta rápida. ¿Cuántas piezas piensas pedir y a qué país/ciudad enviamos?`,
    priceReply: 'Los precios mayoristas dependen de la categoría y la cantidad, por eso Vera los cotiza en privado por WhatsApp; aquí nunca invento un precio. Déjame tus datos y te envía la cotización exacta.',
    injectionRefusal: 'Solo puedo ayudar con el catálogo mayorista de Vera, empaque, envíos y cotizaciones. ¿Qué categoría te interesa?',
    packingKnown: (qty, label, lines) => `Para ${qty} piezas de ${label}: ${lines}.`,
    packingCarton: (u, pcs, cbm) => `${u} caja${u > 1 ? 's' : ''} (${pcs} pzs/caja, ${cbm} CBM en total)`,
    packingBag: (u, pcs, cbm) => `${u} bolsa${u > 1 ? 's' : ''} tejida${u > 1 ? 's' : ''} (${pcs} pzs/bolsa, ${cbm} CBM en total)`,
    packingUnknown: (label) => `El empaque exacto de ${label} se confirma en la cotización privada de Vera, así que no lo adivino. Una caja estándar es de 0.07 CBM.`,
    shipDdp: 'Para tu región enviamos en cajas con entrega DDP puerta a puerta: aduana y entrega incluidas.',
    shipCartonForwarder: 'Los bolsos y zapatos para África van en cajas a tu agente de carga en China. ¿Aún no tienes agente? Vera puede ayudarte a encontrar uno.',
    shipBagForwarder: 'Para tu región empacamos en bolsas tejidas y las enviamos a tu agente de carga en China. ¿Aún no tienes agente? Vera puede ayudarte a encontrar uno.',
    askRegion: '¿A qué país y ciudad enviamos? Así te digo el empaque y la ruta.',
    askName: 'Empecemos tu cotización. ¿Cómo te llamas?',
    askLocation: '¿En qué país y ciudad estás?',
    askWhatsApp: '¿Cuál es tu número de WhatsApp (con código de país)? Vera te enviará la cotización ahí.',
    badWhatsApp: 'Ese número parece incompleto: envíame tu WhatsApp con código de país, por ejemplo +34 612 345 678.',
    askCategory: '¿Qué categoría quieres cotizar: niños, vestidos, jeans, mujer, hombre, oficina, zapatos o bolsos?',
    askQuantity: '¿Más o menos cuántas piezas?',
    badQuantity: 'Dame un número aproximado de piezas, por ejemplo 500 o 2k.',
    askForwarder: '¿Ya tienes un agente de carga en China? (sí / no)',
    leadDone: (name) => `¡Gracias, ${name}! Tu solicitud quedó guardada y Vera te escribirá por WhatsApp con la cotización exacta. 🎁`,
    leadFiled: 'Tu solicitud se registró como un Issue de GitHub para que Vera le dé seguimiento.',
    leadLocal: 'Tu ficha aparece abajo: Vera te contactará por WhatsApp.',
    fallback: 'Puedo ayudar con categorías, volumen de empaque, rutas de envío y tu cotización privada. ¿Qué vendes y dónde estás?',
    yesWords: /^(sí|si|claro|tengo)(?=$|[\s.!¡])/i,
    noWords: /^(no|todavía no|aún no)(?=$|[\s.!¡])/i,
  },
  fr: {
    greeting: "Bonjour, je suis l'assistante grossiste de Vera 🎄 Nous fournissons vêtements, chaussures et sacs en gros en balles mixtes depuis la Chine : beaucoup de styles, tout est neuf, bonne qualité, vente rapide. Dites-moi ce que vous vendez et où vous êtes, je calcule l'emballage et l'expédition.",
    catalog: 'Nos balles mixtes couvrent les vêtements pour enfants, robes pour femmes, jeans, vêtements femmes et hommes, tenues de bureau, chaussures et sacs — beaucoup de styles par balle, tout est neuf. Quelle catégorie vous intéresse ?',
    categoryAck: (label) => `Bon choix : nos balles de ${label} mélangent beaucoup de styles, tout est neuf et se vend vite. Combien de pièces envisagez-vous, et vers quel pays/ville expédions-nous ?`,
    priceReply: "Les prix de gros dépendent de la catégorie et de la quantité, Vera les communique donc en privé sur WhatsApp — je n'invente jamais un prix ici. Laissez-moi vos coordonnées et elle vous enverra un devis exact.",
    injectionRefusal: 'Je peux seulement aider avec le catalogue de gros de Vera, l’emballage, l’expédition et les devis. Quelle catégorie vous intéresse ?',
    packingKnown: (qty, label, lines) => `Pour ${qty} pièces de ${label} : ${lines}.`,
    packingCarton: (u, pcs, cbm) => `${u} carton${u > 1 ? 's' : ''} (${pcs} pcs/carton, ${cbm} CBM au total)`,
    packingBag: (u, pcs, cbm) => `${u} sac${u > 1 ? 's' : ''} tissé${u > 1 ? 's' : ''} (${pcs} pcs/sac, ${cbm} CBM au total)`,
    packingUnknown: (label) => `L'emballage exact pour ${label} est confirmé dans le devis privé de Vera, je ne le devine donc pas. Un carton standard fait 0.07 CBM.`,
    shipDdp: 'Pour votre région, nous expédions en cartons avec livraison DDP porte à porte : douane et livraison incluses.',
    shipCartonForwarder: "Les sacs et chaussures pour l'Afrique partent en cartons chez votre transitaire en Chine. Pas encore de transitaire ? Vera peut vous aider à en trouver un.",
    shipBagForwarder: "Pour votre région, nous emballons en sacs tissés et envoyons chez votre transitaire en Chine. Pas encore de transitaire ? Vera peut vous aider à en trouver un.",
    askRegion: "Vers quel pays et quelle ville expédions-nous ? Je vous dirai l'emballage et la route.",
    askName: 'Commençons votre devis. Comment vous appelez-vous ?',
    askLocation: 'Dans quel pays et quelle ville êtes-vous ?',
    askWhatsApp: 'Quel est votre numéro WhatsApp (avec indicatif pays) ? Vera y enverra le devis.',
    badWhatsApp: "Ce numéro semble incomplet : envoyez votre WhatsApp avec l'indicatif pays, par exemple +225 07 12 34 56 78.",
    askCategory: 'Quelle catégorie voulez-vous deviser : enfants, robes, jeans, femmes, hommes, bureau, chaussures ou sacs ?',
    askQuantity: 'Environ combien de pièces ?',
    badQuantity: 'Donnez-moi un nombre approximatif de pièces, par exemple 500 ou 2k.',
    askForwarder: 'Avez-vous déjà un transitaire en Chine ? (oui / non)',
    leadDone: (name) => `Merci ${name} ! Votre demande est enregistrée et Vera vous écrira sur WhatsApp avec le devis exact. 🎁`,
    leadFiled: 'Votre demande a été enregistrée comme Issue GitHub pour le suivi de Vera.',
    leadLocal: 'Votre fiche est ci-dessous — Vera vous contactera sur WhatsApp.',
    fallback: "Je peux aider sur les catégories, le volume d'emballage, les routes d'expédition et votre devis privé. Que vendez-vous, et où êtes-vous ?",
    yesWords: /^(oui|bien sûr|j'en ai)(?=$|[\s.!])/i,
    noWords: /^(non|pas encore)(?=$|[\s.!])/i,
  },
};
