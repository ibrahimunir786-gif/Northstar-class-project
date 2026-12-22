import {
  FAQ_ITEMS,
  PRODUCT_CATEGORIES,
  PRODUCTS,
  SAMPLE_ORDERS,
  SITE_CONFIG,
  type Product,
  type SampleOrder,
} from '../data/northstarConfig';
import { formatCurrency, lookupOrder } from './storeLogic';

export interface AssistantFallbackContext {
  orders?: SampleOrder[];
  products?: Product[];
}

function formatProductBullet(p: Product): string {
  const stock =
    p.stockStatus === 'Out of Stock'
      ? 'Out of Stock'
      : `${p.stockStatus} (${p.stockCount} available)`;
  return `• ${p.name} (${p.sku}) — ${formatCurrency(p.price)} / ${p.unitLabel} · ${stock}`;
}

function scoreProduct(product: Product, tokens: string[], rawQuery: string): number {
  const haystack = [
    product.name,
    product.sku,
    product.category,
    product.shortDescription,
    product.fullDescription,
    product.condition,
    ...product.specs.map((s) => `${s.label} ${s.value}`),
  ]
    .join(' ')
    .toLowerCase();

  let score = 0;
  if (rawQuery.includes(product.sku.toLowerCase())) {
    score += 10;
  }
  if (rawQuery.includes(product.category.toLowerCase())) {
    score += 4;
  }
  for (const token of tokens) {
    if (token.length < 2) continue;
    if (product.name.toLowerCase().includes(token)) {
      score += 4;
    } else if (product.category.toLowerCase().includes(token)) {
      score += 3;
    } else if (haystack.includes(token)) {
      score += 1.5;
    }
  }
  return score;
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'are',
  'you',
  'your',
  'have',
  'carry',
  'sell',
  'with',
  'from',
  'that',
  'this',
  'what',
  'which',
  'show',
  'find',
  'need',
  'want',
  'looking',
  'about',
  'can',
  'does',
  'how',
  'much',
  'many',
  'any',
  'get',
  'give',
  'tell',
  'please',
  'help',
  'product',
  'products',
  'item',
  'items',
  'surgical',
  'equipment',
  'medical',
  'price',
  'pricing',
  'cost',
  'buy',
  'order',
  'in',
  'of',
  'to',
  'a',
  'an',
  'me',
  'do',
  'is',
  'on',
  'at',
  'my',
]);

/**
 * Provides accurate, grounded answers from Northstar's catalog, policies, FAQs,
 * and orders whenever the server-side Gemini endpoint (/api/chat) is not available
 * (for example, when hosted as a static site on GitHub Pages).
 */
export function buildCatalogAssistantReply(
  query: string,
  context: AssistantFallbackContext = {},
): string {
  const products = context.products ?? PRODUCTS;
  const orders = context.orders ?? SAMPLE_ORDERS;
  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();

  // 1. Direct Order ID match (e.g., NS-1042)
  const orderIdMatch = trimmed.match(/\bNS-\d{3,6}\b/i);
  if (orderIdMatch) {
    const matchedOrder = lookupOrder(orderIdMatch[0], orders);
    if (matchedOrder) {
      return [
        `Order ${matchedOrder.orderId} is currently: ${matchedOrder.status}.`,
        `• Customer: ${matchedOrder.customerLabel}`,
        `• Items: ${matchedOrder.itemsSummary}`,
        `• Total: ${formatCurrency(matchedOrder.total)}`,
        `• Update: ${matchedOrder.estimatedDelivery}`,
        ``,
        `Need help with this order? Click "Open Ticket" below to message a representative.`,
      ].join('\n');
    }
    return `I couldn't find an order matching ${orderIdMatch[0].toUpperCase()}. Double-check the ID in Support (#support) or try sample IDs NS-1042, NS-1087, or NS-1104.`;
  }

  // 2. Greetings
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b[!.,?]*$/i.test(trimmed)) {
    return `Hello! I can help you search Northstar's surgical catalog, check stock and pricing, track sample orders (NS-1042, NS-1087, NS-1104), review shipping/returns, or explain how to sell equipment to us. What are you looking for?`;
  }

  // 3. Price ceiling filter (e.g., "under $200" or "below 300")
  const underMatch = lower.match(/(?:under|below|less than)\s*\$?\s*(\d+(?:\.\d+)?)/);
  if (underMatch) {
    const limit = Number(underMatch[1]);
    const affordable = products
      .filter((p) => p.price <= limit)
      .sort((a, b) => a.price - b.price)
      .slice(0, 5);
    if (affordable.length > 0) {
      return [
        `Here are items priced at ${formatCurrency(limit)} or less:`,
        ...affordable.map(formatProductBullet),
        ``,
        `Open the Shop section (#shop) to view full specs or add items to your cart.`,
      ].join('\n');
    }
    return `We don't currently list items at or below ${formatCurrency(limit)}. Browse the full catalog in #shop or request custom sourcing via "Open Ticket".`;
  }

  // 4. Bulk pricing / institutional quotes
  if (/(bulk|quote|volume|wholesale|discount|hospital|institutional)/.test(lower)) {
    return [
      SITE_CONFIG.policies.bulkOrdersSummary,
      `Free standard shipping applies on orders over ${formatCurrency(SITE_CONFIG.freeShippingThreshold)} (otherwise ${formatCurrency(SITE_CONFIG.standardShippingFee)}).`,
      ``,
      `Add your items to the Cart, select "Request Bulk Quote", and our desk replies ${SITE_CONFIG.contact.responseTime.toLowerCase()}.`,
    ].join('\n');
  }

  // 5. Sell / trade-in equipment
  if (/(sell my|sell equipment|trade[\s-]?in|buyback|surplus|consign|list my)/.test(lower)) {
    return [
      SITE_CONFIG.policies.sellingProcessSummary,
      ``,
      `Go to "Sell to Us" (#sell) and submit the Item Name, Category, Condition (New / Refurbished / Used), Quantity, Asking Price, and Contact Info.`,
    ].join('\n');
  }

  // 6. Track order / order status
  if (/(track|order status|where is my|my order|lookup)/.test(lower)) {
    const sampleIds = orders
      .slice(0, 3)
      .map((o) => o.orderId)
      .join(', ');
    return [
      `You can look up orders in the Support section (#support) under "Order Status Lookup".`,
      `Try typing an order ID directly here—such as ${sampleIds}—and I'll show the current status right away.`,
    ].join('\n');
  }

  // 7. Returns & refunds
  if (/(return|refund|exchange|unopened|damaged|defect)/.test(lower)) {
    return [
      SITE_CONFIG.policies.returnsSummary,
      `For damaged or defective arrivals, click "Open Ticket" below so a representative can assist you.`,
    ].join('\n');
  }

  // 8. Warranty
  if (/(warranty|guarantee|repair|alignment)/.test(lower)) {
    return `${SITE_CONFIG.policies.warrantySummary} You can also open any product's Quick View card for its exact warranty period.`;
  }

  // 9. Shipping / delivery
  if (/(shipping|delivery|dispatch|freight|how fast|how long)/.test(lower)) {
    return `${SITE_CONFIG.policies.shippingSummary} Free standard shipping applies over ${formatCurrency(SITE_CONFIG.freeShippingThreshold)} (otherwise ${formatCurrency(SITE_CONFIG.standardShippingFee)}).`;
  }

  // 10. Certifications / compliance / documentation
  if (/(certif|iso|fda|ce\b|compliance|traceability|document|lot)/.test(lower)) {
    const certFaq = FAQ_ITEMS.find((item) => item.id === 'faq-certs');
    return (
      certFaq?.answer ??
      'Verified supplier documentation and lot traceability are confirmed per item upon request. Click "Open Ticket" below to ask our team.'
    );
  }

  // 11. Contact / phone / email / hours / human rep
  if (/(contact|phone|email|whatsapp|hours|human|person|representative|agent|support)/.test(lower)) {
    return [
      `You can reach ${SITE_CONFIG.legalName} directly:`,
      `• Email: ${SITE_CONFIG.contact.email}`,
      `• Phone: ${SITE_CONFIG.contact.phone}`,
      `• WhatsApp: ${SITE_CONFIG.contact.whatsappDisplay}`,
      `• Hours: ${SITE_CONFIG.contact.hours}`,
      ``,
      `Or click "Open Ticket" below to start a private conversation with a representative.`,
    ].join('\n');
  }

  // 12. General "find a product" / browse catalog request
  if (/(find a product|what do you sell|catalog|categories|show products|list products|all products)/.test(lower)) {
    const highlights = PRODUCT_CATEGORIES.map((category) => {
      const first = products.find((p) => p.category === category);
      return first ? `• ${category}: ${first.name} (${formatCurrency(first.price)})` : `• ${category}`;
    });
    return [
      `Northstar carries 5 surgical categories:`,
      ...highlights,
      ``,
      `Tell me what instrument you need (for example: "scissors", "autoclave", "gloves", or "orthopedic") or filter the catalog in #shop.`,
    ].join('\n');
  }

  // 13. Product keyword matching across the entire catalog
  const tokens = lower
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));

  const ranked = products
    .map((product) => ({ product, score: scoreProduct(product, tokens, lower) }))
    .filter((entry) => entry.score >= 1.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  if (ranked.length > 0) {
    const top = ranked[0].product;
    if (ranked.length === 1) {
      return [
        `${top.name} (SKU: ${top.sku})`,
        `• Price: ${formatCurrency(top.price)} per ${top.unitLabel} (${top.condition})`,
        `• Availability: ${top.stockStatus}${top.stockStatus === 'Out of Stock' ? '' : ` (${top.stockCount} available)`}`,
        `• ${top.shortDescription}`,
        `• Bulk: ${top.bulkPricingNote}`,
        `• Warranty: ${top.warranty}`,
      ].join('\n');
    }
    return [
      `Here are the closest matches in our catalog:`,
      ...ranked.map((entry) => formatProductBullet(entry.product)),
      ``,
      `Open any card in #shop for full specs and pricing, or click "Open Ticket" for sourcing help.`,
    ].join('\n');
  }

  // 14. Default helpful response
  return [
    `I can help with anything in Northstar's catalog, pricing, bulk quotes, shipping, returns, selling equipment, or tracking sample orders (NS-1042, NS-1087, NS-1104).`,
    `Try asking about a specific item (like "scissors", "autoclave", or "gloves"), or click "Open Ticket" below to chat with a representative.`,
  ].join('\n');
}
