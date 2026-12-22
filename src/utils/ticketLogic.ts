export const TICKET_TOPICS = [
  'Order Status',
  'Product & Specs',
  'Bulk Quote',
  'Return & Warranty',
  'Sell to Us',
  'Other',
] as const;

export type TicketTopic = (typeof TICKET_TOPICS)[number];

export const TICKET_STATUSES = [
  'Open',
  'In Progress',
  'Waiting on Customer',
  'Resolved',
] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];

export type SenderRole = 'customer' | 'representative';

// Synchronized verbatim with firebase-blueprint.json
export const TICKET_LIMITS = {
  ticketNumberMin: 4,
  ticketNumberMax: 20,
  ticketNumberPattern: /^TKT-[0-9]{4,8}$/,
  customerNameMin: 1,
  customerNameMax: 100,
  customerEmailMin: 5,
  customerEmailMax: 160,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  orderIdMax: 40,
  subjectMin: 1,
  subjectMax: 120,
  previewMin: 1,
  previewMax: 200,
  messageMin: 1,
  messageMax: 2000,
} as const;

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  customerUid: string;
  customerName: string;
  customerEmail: string;
  topic: TicketTopic;
  orderId: string;
  subject: string;
  status: TicketStatus;
  lastMessagePreview: string;
  lastSenderRole: SenderRole;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SupportMessage {
  id: string;
  senderUid: string;
  senderName: string;
  senderRole: SenderRole;
  text: string;
  createdAtMs: number;
}

export interface NewTicketInput {
  customerName: string;
  customerEmail: string;
  topic: TicketTopic;
  orderId: string;
  message: string;
}

export interface TicketValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateNewTicket(input: NewTicketInput): TicketValidationResult {
  const errors: Record<string, string> = {};
  const name = input.customerName.trim();
  const email = input.customerEmail.trim();
  const orderId = input.orderId.trim();
  const message = input.message.trim();

  if (!name) {
    errors.customerName = 'Please enter your name.';
  } else if (name.length > TICKET_LIMITS.customerNameMax) {
    errors.customerName = `Name must be ${TICKET_LIMITS.customerNameMax} characters or fewer.`;
  }

  if (!email || email.length < TICKET_LIMITS.customerEmailMin || !TICKET_LIMITS.emailPattern.test(email)) {
    errors.customerEmail = 'Please enter a valid email address.';
  } else if (email.length > TICKET_LIMITS.customerEmailMax) {
    errors.customerEmail = `Email must be ${TICKET_LIMITS.customerEmailMax} characters or fewer.`;
  }

  if (orderId.length > TICKET_LIMITS.orderIdMax) {
    errors.orderId = `Order ID must be ${TICKET_LIMITS.orderIdMax} characters or fewer.`;
  }

  if (!message) {
    errors.message = 'Please describe how our representative can help.';
  } else if (message.length > TICKET_LIMITS.messageMax) {
    errors.message = `Message must be ${TICKET_LIMITS.messageMax} characters or fewer.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateMessageText(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return 'Please type a message before sending.';
  }
  if (trimmed.length > TICKET_LIMITS.messageMax) {
    return `Messages must be ${TICKET_LIMITS.messageMax} characters or fewer.`;
  }
  return null;
}

export function buildTicketSubject(topic: TicketTopic, orderId: string, message: string): string {
  const cleanOrder = orderId.trim().toUpperCase();
  if (cleanOrder) {
    return `${topic} · ${cleanOrder}`.slice(0, TICKET_LIMITS.subjectMax);
  }
  const snippet = message.trim().replace(/\s+/g, ' ');
  const combined = snippet.length > 56 ? `${topic}: ${snippet.slice(0, 56)}...` : `${topic}: ${snippet}`;
  return combined.slice(0, TICKET_LIMITS.subjectMax);
}

export function formatMessagePreview(text: string): string {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return 'New message';
  if (clean.length <= TICKET_LIMITS.previewMax) return clean;
  return `${clean.slice(0, TICKET_LIMITS.previewMax - 3)}...`;
}

export function generateTicketNumber(seed?: number): string {
  const base = typeof seed === 'number' ? seed : Date.now();
  const suffix = String(10000 + (Math.abs(Math.floor(base)) % 90000));
  return `TKT-${suffix}`;
}

export function filterTickets(
  tickets: SupportTicket[],
  statusFilter: 'All' | TicketStatus,
  searchQuery: string,
): SupportTicket[] {
  const q = searchQuery.trim().toLowerCase();
  return tickets.filter((t) => {
    if (statusFilter !== 'All' && t.status !== statusFilter) return false;
    if (!q) return true;
    const haystack = [
      t.ticketNumber,
      t.customerName,
      t.customerEmail,
      t.topic,
      t.orderId,
      t.subject,
      t.lastMessagePreview,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function formatTicketTime(ms: number): string {
  if (!ms || !Number.isFinite(ms)) return 'Just now';
  const date = new Date(ms);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
