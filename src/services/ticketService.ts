import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  buildTicketSubject,
  formatMessagePreview,
  generateTicketNumber,
  TICKET_LIMITS,
  type NewTicketInput,
  type SenderRole,
  type SupportMessage,
  type SupportTicket,
  type TicketStatus,
  type TicketTopic,
} from '../utils/ticketLogic';

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (value && typeof value === 'object' && 'toMillis' in value) {
    const fn = (value as { toMillis: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return Date.now();
}

function mapTicketDoc(id: string, data: Record<string, unknown>): SupportTicket {
  return {
    id,
    ticketNumber: String(data.ticketNumber ?? 'TKT-0000'),
    customerUid: String(data.customerUid ?? ''),
    customerName: String(data.customerName ?? 'Customer'),
    customerEmail: String(data.customerEmail ?? ''),
    topic: (data.topic as TicketTopic) || 'Other',
    orderId: String(data.orderId ?? ''),
    subject: String(data.subject ?? 'Support inquiry'),
    status: (data.status as TicketStatus) || 'Open',
    lastMessagePreview: String(data.lastMessagePreview ?? ''),
    lastSenderRole: data.lastSenderRole === 'representative' ? 'representative' : 'customer',
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

function mapMessageDoc(id: string, data: Record<string, unknown>): SupportMessage {
  return {
    id,
    senderUid: String(data.senderUid ?? ''),
    senderName: String(data.senderName ?? 'User'),
    senderRole: data.senderRole === 'representative' ? 'representative' : 'customer',
    text: String(data.text ?? ''),
    createdAtMs: toMillis(data.createdAt),
  };
}

export function subscribeCustomerTickets(
  customerUid: string,
  onData: (tickets: SupportTicket[]) => void,
  onError: (err: unknown) => void,
): () => void {
  const path = 'tickets';
  const q = query(
    collection(db, path),
    where('customerUid', '==', customerUid),
    limit(40),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const tickets = snapshot.docs
        .map((d) => mapTicketDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onData(tickets);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export function subscribeStaffTickets(
  onData: (tickets: SupportTicket[]) => void,
  onError: (err: unknown) => void,
): () => void {
  const path = 'tickets';
  const q = query(
    collection(db, path),
    orderBy('updatedAt', 'desc'),
    limit(60),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const tickets = snapshot.docs.map((d) =>
        mapTicketDoc(d.id, d.data() as Record<string, unknown>),
      );
      onData(tickets);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export function subscribeTicketMessages(
  ticketId: string,
  onData: (messages: SupportMessage[]) => void,
  onError: (err: unknown) => void,
): () => void {
  const path = `tickets/${ticketId}/messages`;
  const q = query(
    collection(db, 'tickets', ticketId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(150),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const messages = snapshot.docs.map((d) =>
        mapMessageDoc(d.id, d.data() as Record<string, unknown>),
      );
      onData(messages);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export async function createTicketWithMessage(
  customerUid: string,
  input: NewTicketInput,
): Promise<string> {
  const cleanName = input.customerName.trim().slice(0, TICKET_LIMITS.customerNameMax);
  const cleanEmail = input.customerEmail.trim().slice(0, TICKET_LIMITS.customerEmailMax);
  const cleanOrderId = input.orderId.trim().toUpperCase().slice(0, TICKET_LIMITS.orderIdMax);
  const cleanMessage = input.message.trim().slice(0, TICKET_LIMITS.messageMax);

  const ticketRef = doc(collection(db, 'tickets'));
  const messageRef = doc(collection(db, 'tickets', ticketRef.id, 'messages'));
  const path = `tickets/${ticketRef.id}`;

  const batch = writeBatch(db);
  batch.set(ticketRef, {
    ticketNumber: generateTicketNumber(),
    customerUid,
    customerName: cleanName,
    customerEmail: cleanEmail,
    topic: input.topic,
    orderId: cleanOrderId,
    subject: buildTicketSubject(input.topic, cleanOrderId, cleanMessage),
    status: 'Open',
    lastMessagePreview: formatMessagePreview(cleanMessage),
    lastSenderRole: 'customer',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(messageRef, {
    senderUid: customerUid,
    senderName: cleanName,
    senderRole: 'customer',
    text: cleanMessage,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return ticketRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function sendMessageToTicket(params: {
  ticketId: string;
  senderUid: string;
  senderName: string;
  senderRole: SenderRole;
  text: string;
  nextStatus?: TicketStatus;
}): Promise<void> {
  const cleanText = params.text.trim().slice(0, TICKET_LIMITS.messageMax);
  const cleanName =
    params.senderRole === 'representative'
      ? 'Northstar Support'
      : (params.senderName.trim() || 'Customer').slice(0, TICKET_LIMITS.customerNameMax);

  const ticketRef = doc(db, 'tickets', params.ticketId);
  const messageRef = doc(collection(db, 'tickets', params.ticketId, 'messages'));
  const path = `tickets/${params.ticketId}/messages`;

  const ticketPatch: Record<string, unknown> = {
    lastMessagePreview: formatMessagePreview(cleanText),
    lastSenderRole: params.senderRole,
    updatedAt: serverTimestamp(),
  };

  if (params.nextStatus) {
    ticketPatch.status = params.nextStatus;
  }

  const batch = writeBatch(db);
  batch.set(messageRef, {
    senderUid: params.senderUid,
    senderName: cleanName,
    senderRole: params.senderRole,
    text: cleanText,
    createdAt: serverTimestamp(),
  });
  batch.update(ticketRef, ticketPatch);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateTicketStatus(
  ticketId: string,
  status: TicketStatus,
): Promise<void> {
  const path = `tickets/${ticketId}`;
  try {
    await updateDoc(doc(db, 'tickets', ticketId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
