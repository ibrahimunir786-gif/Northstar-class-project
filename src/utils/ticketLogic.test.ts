import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTicketSubject,
  filterTickets,
  formatMessagePreview,
  generateTicketNumber,
  TICKET_LIMITS,
  validateMessageText,
  validateNewTicket,
  type SupportTicket,
} from './ticketLogic';

const SAMPLE_TICKETS: SupportTicket[] = [
  {
    id: 't1',
    ticketNumber: 'TKT-10421',
    customerUid: 'u1',
    customerName: 'Dr. Elena Rostova',
    customerEmail: 'elena@ridgeclinic.org',
    topic: 'Order Status',
    orderId: 'NS-1042',
    subject: 'Order Status · NS-1042',
    status: 'Open',
    lastMessagePreview: 'Checking delivery date for autoclave set.',
    lastSenderRole: 'customer',
    createdAtMs: 1700000000000,
    updatedAtMs: 1700000500000,
  },
  {
    id: 't2',
    ticketNumber: 'TKT-10422',
    customerUid: 'u2',
    customerName: 'Marcus Vance',
    customerEmail: 'marcus@harbor.org',
    topic: 'Bulk Quote',
    orderId: '',
    subject: 'Bulk Quote: Need 25 suture packs',
    status: 'Resolved',
    lastMessagePreview: 'Quote sent, thank you!',
    lastSenderRole: 'representative',
    createdAtMs: 1700000100000,
    updatedAtMs: 1700000900000,
  },
];

test('validateNewTicket checks required fields, email format, and limits', () => {
  const invalid = validateNewTicket({
    customerName: '',
    customerEmail: 'bad-email',
    topic: 'Order Status',
    orderId: 'X'.repeat(50),
    message: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.customerEmail);
  assert.ok(invalid.errors.orderId);
  assert.ok(invalid.errors.message);

  const valid = validateNewTicket({
    customerName: 'Jordan Ellis',
    customerEmail: 'jordan@clinic.org',
    topic: 'Bulk Quote',
    orderId: 'NS-1042',
    message: 'Requesting volume pricing for 12 sterilization cassettes.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateMessageText enforces non-empty and maxLength constraint', () => {
  assert.ok(validateMessageText('   '));
  assert.ok(validateMessageText('a'.repeat(TICKET_LIMITS.messageMax + 1)));
  assert.equal(validateMessageText('Hello, can you confirm voltage?'), null);
});

test('buildTicketSubject and formatMessagePreview stay within blueprint bounds', () => {
  assert.equal(
    buildTicketSubject('Order Status', 'ns-1042', 'Where is my shipment?'),
    'Order Status · NS-1042',
  );
  const longText = 'word '.repeat(80);
  const preview = formatMessagePreview(longText);
  assert.ok(preview.length <= TICKET_LIMITS.previewMax);
  assert.ok(preview.endsWith('...'));
});

test('generateTicketNumber matches blueprint regex pattern', () => {
  const ticketNo = generateTicketNumber(123456);
  assert.match(ticketNo, TICKET_LIMITS.ticketNumberPattern);
});

test('filterTickets filters by status and search query across ticket metadata', () => {
  const openOnly = filterTickets(SAMPLE_TICKETS, 'Open', '');
  assert.equal(openOnly.length, 1);
  assert.equal(openOnly[0].id, 't1');

  const byOrder = filterTickets(SAMPLE_TICKETS, 'All', 'ns-1042');
  assert.equal(byOrder.length, 1);
  assert.equal(byOrder[0].ticketNumber, 'TKT-10421');

  const byName = filterTickets(SAMPLE_TICKETS, 'Resolved', 'marcus');
  assert.equal(byName.length, 1);
  assert.equal(byName[0].id, 't2');
});
