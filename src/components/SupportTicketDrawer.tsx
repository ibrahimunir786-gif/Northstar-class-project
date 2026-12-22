import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Headset,
  Inbox,
  LogOut,
  MessageSquarePlus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { formatReadableFirestoreError } from '../firebase';
import {
  createTicketWithMessage,
  sendMessageToTicket,
  subscribeCustomerTickets,
  subscribeStaffTickets,
  subscribeTicketMessages,
  updateTicketStatus,
} from '../services/ticketService';
import {
  filterTickets,
  formatTicketTime,
  TICKET_LIMITS,
  TICKET_STATUSES,
  TICKET_TOPICS,
  validateMessageText,
  validateNewTicket,
  type NewTicketInput,
  type SupportMessage,
  type SupportTicket,
  type TicketStatus,
  type TicketTopic,
} from '../utils/ticketLogic';
import { NorthstarLogoMark } from './Navbar';

export type SupportDrawerTab = 'my-tickets' | 'new-ticket' | 'staff-inbox';

export interface SupportDrawerPrefill {
  topic?: TicketTopic;
  orderId?: string;
  initialTab?: SupportDrawerTab;
}

interface SupportTicketDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  prefill?: SupportDrawerPrefill | null;
  onClearPrefill?: () => void;
  onOpenOrderLookup: () => void;
  onOpenAiChat: () => void;
}

function TicketStatusBadge({ status }: { status: TicketStatus }) {
  switch (status) {
    case 'Open':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md whitespace-nowrap">
          <MessageSquarePlus className="w-3 h-3" aria-hidden="true" />
          Open
        </span>
      );
    case 'In Progress':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F2942] bg-blue-50 px-2 py-0.5 rounded-md whitespace-nowrap">
          <Clock className="w-3 h-3" aria-hidden="true" />
          In Progress
        </span>
      );
    case 'Waiting on Customer':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md whitespace-nowrap">
          <AlertCircle className="w-3 h-3" aria-hidden="true" />
          Waiting on Customer
        </span>
      );
    case 'Resolved':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md whitespace-nowrap">
          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
          Resolved
        </span>
      );
  }
}

export function SupportTicketDrawer({
  isOpen,
  onClose,
  prefill,
  onClearPrefill,
  onOpenOrderLookup,
  onOpenAiChat,
}: SupportTicketDrawerProps) {
  const { user, authReady, isStaff, authError, signInWithGoogle, signOutUser, clearAuthError } =
    useAuth();

  const [activeTab, setActiveTab] = useState<SupportDrawerTab>('my-tickets');
  const [customerTickets, setCustomerTickets] = useState<SupportTicket[]>([]);
  const [staffTickets, setStaffTickets] = useState<SupportTicket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [staffLoading, setStaffLoading] = useState(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);

  // Staff inbox filters
  const [staffStatusFilter, setStaffStatusFilter] = useState<'All' | TicketStatus>('All');
  const [staffSearch, setStaffSearch] = useState('');

  // New ticket form state
  const [form, setForm] = useState<NewTicketInput>({
    customerName: '',
    customerEmail: '',
    topic: 'Order Status',
    orderId: '',
    message: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Message composer state
  const [composerText, setComposerText] = useState('');
  const [composerError, setComposerError] = useState<string | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Sync Escape key to close drawer
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Prefill user identity and optional topic/orderId when opening drawer
  useEffect(() => {
    if (!isOpen) return;
    setActionError(null);
    setComposerError(null);

    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.displayName || '',
        customerEmail: prev.customerEmail || user.email || '',
      }));
    }

    if (prefill) {
      if (prefill.initialTab) {
        setActiveTab(prefill.initialTab);
      } else if (prefill.orderId || prefill.topic) {
        setActiveTab('new-ticket');
      }
      if (prefill.topic || prefill.orderId) {
        setSelectedTicketId(null);
        setForm((prev) => ({
          ...prev,
          topic: prefill.topic ?? prev.topic,
          orderId: prefill.orderId ?? prev.orderId,
        }));
      }
      onClearPrefill?.();
    }
  }, [isOpen, user, prefill, onClearPrefill]);

  // Subscribe to customer tickets when signed in and drawer open
  const uid = user?.uid;
  const emailVerified = Boolean(user?.emailVerified);

  useEffect(() => {
    if (!isOpen || !authReady || !uid || !emailVerified) {
      setCustomerTickets([]);
      setTicketsLoading(false);
      return;
    }

    setTicketsLoading(true);
    setTicketsError(null);
    const unsubscribe = subscribeCustomerTickets(
      uid,
      (list) => {
        setCustomerTickets(list);
        setTicketsLoading(false);
      },
      (err) => {
        setTicketsError(formatReadableFirestoreError(err));
        setTicketsLoading(false);
      },
    );

    return unsubscribe;
  }, [isOpen, authReady, uid, emailVerified]);

  // Subscribe to all tickets for staff inbox
  useEffect(() => {
    if (!isOpen || !authReady || !uid || !emailVerified || !isStaff) {
      setStaffTickets([]);
      setStaffLoading(false);
      return;
    }

    setStaffLoading(true);
    const unsubscribe = subscribeStaffTickets(
      (list) => {
        setStaffTickets(list);
        setStaffLoading(false);
      },
      (err) => {
        setTicketsError(formatReadableFirestoreError(err));
        setStaffLoading(false);
      },
    );

    return unsubscribe;
  }, [isOpen, authReady, uid, emailVerified, isStaff]);

  // Reset tab if staff access revoked
  useEffect(() => {
    if (activeTab === 'staff-inbox' && !isStaff) {
      setActiveTab('my-tickets');
    }
  }, [activeTab, isStaff]);

  // Subscribe to selected ticket messages
  useEffect(() => {
    if (!isOpen || !authReady || !uid || !emailVerified || !selectedTicketId) {
      setMessages([]);
      setMessagesLoading(false);
      setMessagesError(null);
      return;
    }

    setMessagesLoading(true);
    setMessagesError(null);
    const unsubscribe = subscribeTicketMessages(
      selectedTicketId,
      (list) => {
        setMessages(list);
        setMessagesLoading(false);
      },
      (err) => {
        setMessagesError(formatReadableFirestoreError(err));
        setMessagesLoading(false);
      },
    );

    return unsubscribe;
  }, [isOpen, authReady, uid, emailVerified, selectedTicketId]);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  const filteredStaffTickets = useMemo(
    () => filterTickets(staffTickets, staffStatusFilter, staffSearch),
    [staffTickets, staffStatusFilter, staffSearch],
  );

  const activeTicket = useMemo(() => {
    if (!selectedTicketId) return null;
    if (activeTab === 'staff-inbox') {
      return staffTickets.find((t) => t.id === selectedTicketId) ?? null;
    }
    return (
      customerTickets.find((t) => t.id === selectedTicketId) ??
      staffTickets.find((t) => t.id === selectedTicketId) ??
      null
    );
  }, [selectedTicketId, activeTab, customerTickets, staffTickets]);

  const openStaffCount = useMemo(
    () => staffTickets.filter((t) => t.status !== 'Resolved').length,
    [staffTickets],
  );

  if (!isOpen) return null;

  const isStaffMode = activeTab === 'staff-inbox' && isStaff;

  const handleFieldChange = (field: keyof NewTicketInput, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setActionError(null);

    const validation = validateNewTicket(form);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setSubmittingTicket(true);
    try {
      const ticketId = await createTicketWithMessage(user.uid, form);
      setForm((prev) => ({
        ...prev,
        orderId: '',
        message: '',
      }));
      setFormErrors({});
      setActiveTab('my-tickets');
      setSelectedTicketId(ticketId);
    } catch (err) {
      setActionError(formatReadableFirestoreError(err));
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeTicket) return;

    const validationError = validateMessageText(composerText);
    if (validationError) {
      setComposerError(validationError);
      return;
    }

    setComposerError(null);
    setActionError(null);
    setSendingMessage(true);

    try {
      const senderRole = isStaffMode ? 'representative' : 'customer';
      const nextStatus =
        isStaffMode && activeTicket.status === 'Open' ? 'In Progress' : undefined;

      await sendMessageToTicket({
        ticketId: activeTicket.id,
        senderUid: user.uid,
        senderName:
          senderRole === 'representative'
            ? 'Northstar Support'
            : activeTicket.customerName || user.displayName || 'Customer',
        senderRole,
        text: composerText,
        nextStatus,
      });

      setComposerText('');
    } catch (err) {
      setActionError(formatReadableFirestoreError(err));
    } finally {
      setSendingMessage(false);
    }
  };

  const handleStatusChange = async (ticketId: string, nextStatus: TicketStatus) => {
    setActionError(null);
    setUpdatingStatus(true);
    try {
      await updateTicketStatus(ticketId, nextStatus);
    } catch (err) {
      setActionError(formatReadableFirestoreError(err));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const renderMessageThread = (ticket: SupportTicket, staffView: boolean) => {
    const isResolvedForCustomer = !staffView && ticket.status === 'Resolved';

    return (
      <div className="flex flex-col h-full min-h-0">
        {/* Thread Header */}
        <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0 flex items-start gap-2.5">
            {!staffView && (
              <button
                type="button"
                onClick={() => {
                  setSelectedTicketId(null);
                  setComposerText('');
                  setComposerError(null);
                }}
                aria-label="Back to ticket list"
                className="inline-flex items-center justify-center w-8 h-8 -ml-1 rounded-lg text-slate-500 hover:text-[#0F2942] hover:bg-[#F8FAFC] transition-colors shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span className="font-mono text-xs font-semibold text-[#0F2942] tabular-nums">
                  {ticket.ticketNumber}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs text-slate-600">{ticket.topic}</span>
                {ticket.orderId && (
                  <>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-xs text-slate-600">
                      {ticket.orderId}
                    </span>
                  </>
                )}
              </div>
              <h3 className="text-sm font-semibold text-[#0F2942] truncate">
                {staffView ? ticket.customerName : ticket.subject}
              </h3>
              {staffView && (
                <p className="text-xs text-slate-500 truncate">{ticket.customerEmail}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {staffView ? (
              <select
                aria-label="Update ticket status"
                value={ticket.status}
                disabled={updatingStatus}
                onChange={(e) =>
                  void handleStatusChange(ticket.id, e.target.value as TicketStatus)
                }
                className="px-2.5 py-1.5 text-xs font-medium bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F2942] focus:border-[#0D9488] cursor-pointer disabled:opacity-60"
              >
                {TICKET_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            ) : ticket.status === 'Resolved' ? (
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => void handleStatusChange(ticket.id, 'Open')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F2942] bg-[#F8FAFC] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reopen
              </button>
            ) : (
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => void handleStatusChange(ticket.id, 'Resolved')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F2942] bg-[#F8FAFC] hover:bg-teal-50 hover:text-teal-800 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Mark Resolved
              </button>
            )}
          </div>
        </div>

        {/* Status Bar for Customer */}
        {!staffView && (
          <div className="px-5 py-2 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-600 shrink-0">
            <TicketStatusBadge status={ticket.status} />
            <span className="tabular-nums">Updated {formatTicketTime(ticket.updatedAtMs)}</span>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-[#F8FAFC]">
          {messagesLoading ? (
            <div className="space-y-3">
              <div className="h-14 w-3/4 rounded-xl bg-slate-200/70 animate-pulse" />
              <div className="h-12 w-2/3 ml-auto rounded-xl bg-slate-200/70 animate-pulse" />
            </div>
          ) : messagesError ? (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{messagesError}</span>
            </div>
          ) : messages.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              No messages in this ticket yet.
            </p>
          ) : (
            messages.map((msg) => {
              const isMine = staffView
                ? msg.senderRole === 'representative'
                : msg.senderRole === 'customer';
              const displaySender = staffView
                ? msg.senderRole === 'representative'
                  ? 'Northstar Support (You)'
                  : msg.senderName
                : msg.senderRole === 'customer'
                  ? 'You'
                  : 'Northstar Support';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[11px] text-slate-500 mb-1 px-1 tabular-nums">
                    {displaySender} · {formatTicketTime(msg.createdAtMs)}
                  </span>
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      isMine
                        ? staffView
                          ? 'bg-[#0F2942] text-white'
                          : 'bg-[#0D9488] text-white'
                        : 'bg-white border border-slate-200 text-[#0F2942]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Action Errors */}
        {actionError && (
          <div
            role="alert"
            className="mx-5 mt-3 flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 shrink-0"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Composer */}
        {isResolvedForCustomer ? (
          <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
            <p className="text-xs text-slate-600">
              This ticket is marked Resolved. Reopen it to send a follow-up message.
            </p>
            <button
              type="button"
              disabled={updatingStatus}
              onClick={() => void handleStatusChange(ticket.id, 'Open')}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reopen Ticket
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => void handleSendMessage(e)}
            className="p-4 bg-white border-t border-slate-200 shrink-0"
          >
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label htmlFor="ticket-message-input" className="sr-only">
                  {staffView ? 'Reply as Northstar Support' : 'Message representative'}
                </label>
                <textarea
                  id="ticket-message-input"
                  rows={2}
                  value={composerText}
                  maxLength={TICKET_LIMITS.messageMax}
                  onChange={(e) => {
                    setComposerText(e.target.value);
                    if (composerError) setComposerError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSendMessage(e);
                    }
                  }}
                  placeholder={
                    staffView
                      ? 'Reply as Northstar Support... (Enter to send)'
                      : 'Write a message to your representative... (Enter to send)'
                  }
                  disabled={sendingMessage}
                  className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:bg-white focus:border-[#0D9488] resize-none disabled:opacity-60"
                />
              </div>
              <button
                type="submit"
                disabled={sendingMessage || !composerText.trim()}
                aria-label={staffView ? 'Send representative reply' : 'Send message'}
                className={`inline-flex items-center justify-center w-10 h-10 rounded-lg text-white transition-colors shrink-0 cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed ${
                  staffView
                    ? 'bg-[#0F2942] hover:bg-[#1A3B5C]'
                    : 'bg-[#0D9488] hover:bg-[#0F766E]'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            {composerError && (
              <p className="text-xs text-red-600 mt-1.5">{composerError}</p>
            )}
          </form>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F2942]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Support Tickets and Live Representative Chat"
      onClick={onClose}
    >
      <div
        className={`w-full h-full bg-white flex flex-col border-l border-slate-200 shadow-2xl animate-ns-slide-right transition-[max-width] duration-200 ${
          isStaffMode ? 'max-w-5xl' : 'max-w-xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#0F2942] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <NorthstarLogoMark className="w-7 h-7 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-white leading-tight truncate">
                Northstar Support Desk
              </h2>
              <p className="text-xs text-slate-300 leading-tight truncate">
                {user
                  ? `${user.email ?? 'Signed in'}${isStaff ? ' · Staff Representative' : ''}`
                  : 'Support tickets & live representative chat'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {user && (
              <button
                type="button"
                onClick={() => void signOutUser()}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close support tickets drawer"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs (Signed In) */}
        {user && emailVerified && (
          <div
            className="px-5 py-2.5 bg-white border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0"
            role="tablist"
            aria-label="Support ticket views"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'my-tickets'}
              onClick={() => {
                setActiveTab('my-tickets');
                setActionError(null);
              }}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'my-tickets'
                  ? 'bg-[#0F2942] text-white'
                  : 'text-slate-600 hover:bg-[#F8FAFC] hover:text-[#0F2942]'
              }`}
            >
              My Tickets
              {customerTickets.length > 0 && (
                <span className="ml-1.5 font-mono text-[11px] tabular-nums opacity-80">
                  {customerTickets.length}
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'new-ticket'}
              onClick={() => {
                setActiveTab('new-ticket');
                setSelectedTicketId(null);
                setActionError(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'new-ticket'
                  ? 'bg-[#0D9488] text-white'
                  : 'text-slate-600 hover:bg-[#F8FAFC] hover:text-[#0F2942]'
              }`}
            >
              <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
              New Ticket
            </button>

            {isStaff && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'staff-inbox'}
                onClick={() => {
                  setActiveTab('staff-inbox');
                  setSelectedTicketId((prev) => prev || staffTickets[0]?.id || null);
                  setActionError(null);
                }}
                className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'staff-inbox'
                    ? 'bg-[#0F2942] text-white'
                    : 'text-[#0F2942] bg-[#F8FAFC] border border-slate-200 hover:bg-slate-200/70'
                }`}
              >
                <Inbox className="w-3.5 h-3.5" aria-hidden="true" />
                Staff Inbox
                {openStaffCount > 0 && (
                  <span className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded bg-teal-600 text-white">
                    {openStaffCount}
                  </span>
                )}
              </button>
            )}
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 min-h-0 flex flex-col">
          {!authReady ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
              Connecting to Northstar Support...
            </div>
          ) : !user ? (
            /* Signed-out Gate */
            <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between gap-6">
              <div className="space-y-6">
                <div>
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-teal-50 text-[#0D9488] mb-4">
                    <Headset className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#0F2942] mb-2">
                    Open a support ticket
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Sign in with Google to start a private conversation with a
                    Northstar representative, attach an order ID, and return to
                    your full ticket history anytime.
                  </p>
                </div>

                <ul className="space-y-3 text-sm text-slate-600 border-y border-slate-200 py-5">
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>Private ticket threads linked strictly to your verified account.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>Real-time updates when a representative replies or updates status.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MessageSquarePlus className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>Direct support for bulk quotes, order tracking, returns, and trade-ins.</span>
                  </li>
                </ul>

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start justify-between gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900"
                  >
                    <span>{authError}</span>
                    <button
                      type="button"
                      onClick={clearAuthError}
                      aria-label="Dismiss error"
                      className="text-amber-700 hover:text-amber-900 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  Continue with Google to Open Ticket
                </button>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <p className="text-xs text-slate-500">
                  Prefer quick self-service instead?
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenOrderLookup();
                    }}
                    className="px-3 py-2 text-xs font-semibold text-[#0F2942] bg-[#F8FAFC] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Order Lookup &amp; FAQs
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAiChat();
                    }}
                    className="px-3 py-2 text-xs font-semibold text-[#0F2942] bg-[#F8FAFC] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Ask Northstar AI
                  </button>
                </div>
              </div>
            </div>
          ) : !emailVerified ? (
            <div className="p-6 text-center space-y-3 my-auto">
              <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
              <h3 className="font-display text-lg font-bold text-[#0F2942]">
                Verified email required
              </h3>
              <p className="text-sm text-slate-600">
                Please sign in with a verified Google account to open or reply to
                support tickets.
              </p>
            </div>
          ) : activeTab === 'new-ticket' ? (
            /* New Ticket Form */
            <form
              onSubmit={(e) => void handleCreateTicket(e)}
              className="flex-1 overflow-y-auto p-6 space-y-4"
              noValidate
            >
              <div>
                <h3 className="font-display text-xl font-bold text-[#0F2942]">
                  Start a conversation with support
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Share a few details below and a Northstar representative will reply
                  directly inside this thread.
                </p>
              </div>

              {actionError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{actionError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ticket-name"
                    className="block text-xs font-medium text-[#0F2942] mb-1"
                  >
                    Full Name *
                  </label>
                  <input
                    id="ticket-name"
                    type="text"
                    value={form.customerName}
                    maxLength={TICKET_LIMITS.customerNameMax}
                    onChange={(e) => handleFieldChange('customerName', e.target.value)}
                    placeholder="Dr. Maya Lin"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                  />
                  {formErrors.customerName && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.customerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ticket-email"
                    className="block text-xs font-medium text-[#0F2942] mb-1"
                  >
                    Email *
                  </label>
                  <input
                    id="ticket-email"
                    type="email"
                    value={form.customerEmail}
                    maxLength={TICKET_LIMITS.customerEmailMax}
                    onChange={(e) => handleFieldChange('customerEmail', e.target.value)}
                    placeholder="name@clinic.org"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                  />
                  {formErrors.customerEmail && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.customerEmail}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ticket-topic"
                    className="block text-xs font-medium text-[#0F2942] mb-1"
                  >
                    Topic *
                  </label>
                  <select
                    id="ticket-topic"
                    value={form.topic}
                    onChange={(e) =>
                      handleFieldChange('topic', e.target.value as TicketTopic)
                    }
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] focus:border-[#0D9488]"
                  >
                    {TICKET_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ticket-order-id"
                    className="block text-xs font-medium text-[#0F2942] mb-1"
                  >
                    Order ID (Optional)
                  </label>
                  <input
                    id="ticket-order-id"
                    type="text"
                    value={form.orderId}
                    maxLength={TICKET_LIMITS.orderIdMax}
                    onChange={(e) => handleFieldChange('orderId', e.target.value)}
                    placeholder="e.g., NS-1042"
                    className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488]"
                  />
                  {formErrors.orderId && (
                    <p className="text-xs text-red-600 mt-1">{formErrors.orderId}</p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="ticket-initial-message"
                    className="block text-xs font-medium text-[#0F2942]"
                  >
                    How can we help? *
                  </label>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {form.message.length}/{TICKET_LIMITS.messageMax}
                  </span>
                </div>
                <textarea
                  id="ticket-initial-message"
                  rows={5}
                  value={form.message}
                  maxLength={TICKET_LIMITS.messageMax}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  placeholder="Share product SKUs, order questions, shipping needs, or equipment details..."
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:border-[#0D9488] resize-none"
                />
                {formErrors.message && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.message}</p>
                )}
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="flex-1 py-3 px-4 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {submittingTicket ? 'Opening Ticket...' : 'Open Support Ticket'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('my-tickets')}
                  className="px-4 py-3 text-sm font-medium text-slate-700 hover:text-[#0F2942] border border-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : isStaffMode ? (
            /* Staff Inbox Split-Pane View */
            <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
              {/* Queue Pane */}
              <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col min-h-0 bg-white">
                <div className="p-3.5 border-b border-slate-200 space-y-2.5 shrink-0">
                  <div className="relative">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={staffSearch}
                      onChange={(e) => setStaffSearch(e.target.value)}
                      placeholder="Search ticket, name, or order ID..."
                      aria-label="Search staff ticket queue"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg text-[#0F2942] placeholder:text-slate-400 focus:bg-white focus:border-[#0D9488]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(['All', ...TICKET_STATUSES] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStaffStatusFilter(status)}
                        className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                          staffStatusFilter === status
                            ? 'bg-[#0F2942] text-white'
                            : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                  {ticketsError && (
                    <div className="p-3 text-xs text-amber-900 bg-amber-50 border-b border-amber-200">
                      {ticketsError}
                    </div>
                  )}
                  {staffLoading ? (
                    <div className="p-4 space-y-3">
                      <div className="h-14 rounded-lg bg-slate-100 animate-pulse" />
                      <div className="h-14 rounded-lg bg-slate-100 animate-pulse" />
                    </div>
                  ) : filteredStaffTickets.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                      No tickets match your current filter.
                    </div>
                  ) : (
                    filteredStaffTickets.map((ticket) => {
                      const active = selectedTicketId === ticket.id;
                      return (
                        <button
                          key={ticket.id}
                          type="button"
                          onClick={() => setSelectedTicketId(ticket.id)}
                          className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                            active ? 'bg-teal-50/70' : 'hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono text-xs font-semibold text-[#0F2942] tabular-nums">
                              {ticket.ticketNumber}
                            </span>
                            <TicketStatusBadge status={ticket.status} />
                          </div>
                          <p className="text-sm font-semibold text-[#0F2942] truncate">
                            {ticket.customerName}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {ticket.topic}
                            {ticket.orderId ? ` · ${ticket.orderId}` : ''}
                          </p>
                          <p className="text-xs text-slate-600 truncate mt-1">
                            {ticket.lastSenderRole === 'representative' ? 'You: ' : ''}
                            {ticket.lastMessagePreview}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Active Thread Pane */}
              <div className="md:col-span-7 flex flex-col min-h-0">
                {activeTicket ? (
                  renderMessageThread(activeTicket, true)
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
                    <Inbox className="w-8 h-8 text-slate-300 mb-2" />
                    <p className="text-sm font-medium text-[#0F2942]">
                      Select a ticket to reply
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs">
                      Messages you send here appear live to the customer as Northstar Support.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : activeTicket ? (
            /* Customer Active Thread */
            renderMessageThread(activeTicket, false)
          ) : (
            /* Customer My Tickets List */
            <div className="flex-1 overflow-y-auto p-5">
              {ticketsError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{ticketsError}</span>
                </div>
              )}

              {ticketsLoading ? (
                <div className="space-y-3">
                  <div className="h-20 rounded-xl bg-slate-100 animate-pulse" />
                  <div className="h-20 rounded-xl bg-slate-100 animate-pulse" />
                </div>
              ) : customerTickets.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <Headset className="w-10 h-10 text-slate-300 mb-3" strokeWidth={1.5} />
                  <h3 className="text-base font-semibold text-[#0F2942] mb-1">
                    No support tickets yet
                  </h3>
                  <p className="text-sm text-slate-500 max-w-xs mb-5">
                    Open a ticket whenever you need help from a Northstar representative
                    with an order, quote, return, or trade-in.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('new-ticket')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg transition-colors cursor-pointer"
                  >
                    <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                    Create Your First Ticket
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {customerTickets.map((ticket) => (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() => setSelectedTicketId(ticket.id)}
                      className="w-full text-left p-4 bg-white hover:bg-[#F8FAFC] border border-slate-200 hover:border-[#0D9488]/50 rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-xs font-semibold text-[#0F2942] tabular-nums">
                          {ticket.ticketNumber}
                        </span>
                        <TicketStatusBadge status={ticket.status} />
                      </div>
                      <h3 className="text-sm font-semibold text-[#0F2942] truncate">
                        {ticket.subject}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                        {ticket.lastSenderRole === 'representative'
                          ? 'Northstar Support: '
                          : 'You: '}
                        {ticket.lastMessagePreview}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-2 tabular-nums">
                        Updated {formatTicketTime(ticket.updatedAtMs)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
