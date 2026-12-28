import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BellRing,
  Check,
  Copy,
  Inbox,
  LogIn,
  LogOut,
  Mail,
  Send,
  ShieldCheck,
  Trash2,
  Volume2,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { SOCIAL_LINKS } from '../data/portfolioData';
import {
  OWNER_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import { PWAInstallButton } from './PWAControls';

const INQUIRY_TOPICS = [
  'Hire / Internship',
  'Open-Source Collab',
  'Code Feedback',
  'Say Hello',
] as const;

type InquiryTopic = (typeof INQUIRY_TOPICS)[number];
type InquiryStatus = 'new' | 'reviewed' | 'archived';

interface HiringInquiryItem {
  id: string;
  senderName: string;
  senderEmail: string;
  companyOrRole: string;
  topic: InquiryTopic;
  message: string;
  status: InquiryStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

interface HiringInboxSectionProps {
  onAskAi: (prompt: string) => void;
  ownerToolsVisible: boolean;
  onEnableOwnerTools: () => void;
  onHideOwnerTools: () => void;
  requestedTab?: 'send' | 'inbox' | null;
  onTabHandled?: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function playNotificationChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.36);
    });
  } catch {
    // Ignore autoplay restriction if user has not interacted yet
  }
}

function formatTimestamp(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') {
    return 'Just now';
  }
  return ts.toDate().toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildMailtoHref(params: {
  to: string;
  subject: string;
  body: string;
}): string {
  const queryStr = new URLSearchParams({
    subject: params.subject,
    body: params.body,
  }).toString();
  return `mailto:${params.to}?${queryStr}`;
}

async function showDesktopNotification(title: string, body: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
    return false;
  }
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: 'krishna-hiring-inbox',
        });
        return true;
      }
    }
  } catch {
    // Fall back to direct Notification constructor
  }
  try {
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
    });
    return true;
  } catch {
    return false;
  }
}

export function HiringInboxSection({
  onAskAi,
  ownerToolsVisible,
  onEnableOwnerTools,
  onHideOwnerTools,
  requestedTab,
  onTabHandled,
}: HiringInboxSectionProps) {
  const [activeTab, setActiveTab] = useState<'send' | 'inbox'>('send');
  const [copiedProfile, setCopiedProfile] = useState(false);

  // Visitor Inquiry Form state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [companyOrRole, setCompanyOrRole] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('Hire / Internship');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<{
    senderName: string;
    senderEmail: string;
    companyOrRole: string;
    topic: InquiryTopic;
    message: string;
  } | null>(null);

  // Firebase Auth + Owner Live Inbox state
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [inquiries, setInquiries] = useState<HiringInquiryItem[]>([]);
  const [inboxFilter, setInboxFilter] = useState<'all' | InquiryStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [liveAlertBanner, setLiveAlertBanner] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () => {
      if (typeof window === 'undefined' || !('Notification' in window)) {
        return 'unsupported';
      }
      return Notification.permission;
    },
  );
  const [testAlertStatus, setTestAlertStatus] = useState('');
  const [isEmbeddedFrame] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.self !== window.top;
    } catch {
      return true;
    }
  });

  const seenInquiryIdsRef = useRef<Set<string> | null>(null);
  const baseTitleRef = useRef<string>(
    typeof document !== 'undefined' ? document.title : 'Krishna Raykwar · Portfolio',
  );

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (!user) {
        setInquiries([]);
        seenInquiryIdsRef.current = null;
      }
    });
    return () => unsubscribe();
  }, []);

  const isVerifiedOwner =
    Boolean(authReady) &&
    Boolean(currentUser) &&
    currentUser?.email === OWNER_EMAIL &&
    currentUser?.emailVerified === true;

  useEffect(() => {
    if (isVerifiedOwner) {
      onEnableOwnerTools();
    }
  }, [isVerifiedOwner, onEnableOwnerTools]);

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab);
      onTabHandled?.();
    }
  }, [requestedTab, onTabHandled]);

  const showOwnerControls = ownerToolsVisible || isVerifiedOwner;
  const effectiveTab = showOwnerControls ? activeTab : 'send';

  useEffect(() => {
    if (!isVerifiedOwner) {
      return;
    }

    const q = query(
      collection(db, 'hiring_inquiries'),
      orderBy('createdAt', 'desc'),
      limit(50),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: HiringInquiryItem[] = snapshot.docs.map((d) => {
          const data = d.data() as Omit<HiringInquiryItem, 'id'>;
          return {
            id: d.id,
            senderName: data.senderName,
            senderEmail: data.senderEmail,
            companyOrRole: data.companyOrRole || '',
            topic: data.topic,
            message: data.message,
            status: data.status,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });

        setInquiries(docs);

        if (seenInquiryIdsRef.current === null) {
          seenInquiryIdsRef.current = new Set(docs.map((item) => item.id));
        } else {
          const newlyArrived = docs.filter(
            (item) => !seenInquiryIdsRef.current?.has(item.id) && item.status === 'new',
          );
          docs.forEach((item) => seenInquiryIdsRef.current?.add(item.id));

          if (newlyArrived.length > 0) {
            const latest = newlyArrived[0];
            playNotificationChime();
            setLiveAlertBanner(
              `New ${latest.topic} message from ${latest.senderName} (${latest.senderEmail})`,
            );

            void showDesktopNotification(
              `New ${latest.topic} — ${latest.senderName}`,
              latest.message.slice(0, 140),
            );
          }
        }

        const newCount = docs.filter((d) => d.status === 'new').length;
        if (typeof document !== 'undefined') {
          document.title =
            newCount > 0 ? `(${newCount} New) ${baseTitleRef.current}` : baseTitleRef.current;
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'hiring_inquiries');
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      },
    );

    return () => {
      unsubscribe();
      if (typeof document !== 'undefined') {
        document.title = baseTitleRef.current;
      }
    };
  }, [isVerifiedOwner]);

  const unreadCount = useMemo(
    () => inquiries.filter((item) => item.status === 'new').length,
    [inquiries],
  );

  const filteredInquiries = useMemo(() => {
    if (inboxFilter === 'all') return inquiries;
    return inquiries.filter((item) => item.status === inboxFilter);
  }, [inquiries, inboxFilter]);

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = senderName.trim();
    const cleanEmail = senderEmail.trim();
    const cleanCompany = companyOrRole.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 1 || cleanName.length > 80) {
      setFormError('Please enter your name (1 to 80 characters).');
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail) || cleanEmail.length < 5 || cleanEmail.length > 120) {
      setFormError('Please enter a valid email address so Krishna can reply.');
      return;
    }
    if (cleanCompany.length > 100) {
      setFormError('Company or role should stay under 100 characters.');
      return;
    }
    if (cleanMessage.length < 5 || cleanMessage.length > 2000) {
      setFormError('Please write a message of at least 5 characters (max 2,000).');
      return;
    }

    setIsSubmitting(true);
    const inquiryId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      await setDoc(doc(db, 'hiring_inquiries', inquiryId), {
        senderName: cleanName,
        senderEmail: cleanEmail,
        companyOrRole: cleanCompany,
        topic,
        message: cleanMessage,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Best-effort optional webhook relay if owner configured NOTIFY_WEBHOOK_URL on server
      void fetch('/api/notify-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: cleanName,
          senderEmail: cleanEmail,
          topic,
          message: cleanMessage,
        }),
      }).catch(() => undefined);

      setLastSubmitted({
        senderName: cleanName,
        senderEmail: cleanEmail,
        companyOrRole: cleanCompany,
        topic,
        message: cleanMessage,
      });
      setSenderName('');
      setSenderEmail('');
      setCompanyOrRole('');
      setMessage('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `hiring_inquiries/${inquiryId}`);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOwnerSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled or blocked.';
      setAuthError(msg);
    } finally {
      setSigningIn(false);
    }
  };

  const handleOwnerSignOut = async () => {
    setAuthError('');
    await signOut(auth);
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') {
        playNotificationChime();
        const shown = await showDesktopNotification(
          'Krishna Portfolio — Alerts Enabled',
          'You will receive laptop notifications whenever a new hiring message arrives.',
        );
        setTestAlertStatus(
          shown
            ? 'Laptop alerts enabled!'
            : 'Open in a full browser tab to view desktop popups.',
        );
      } else {
        setTestAlertStatus('Browser blocked popups; in-app sound & title alerts remain active.');
      }
    } catch {
      setTestAlertStatus('Open this site in a full browser tab for laptop notifications.');
    }
  };

  const handleTestAlert = async () => {
    playNotificationChime();
    setLiveAlertBanner('Test alert: Chime and laptop notification channel checked.');
    const shown = await showDesktopNotification(
      'Test Alert — Krishna Portfolio',
      'Sample notification: New Hire / Internship inquiry received.',
    );
    if (shown) {
      setTestAlertStatus('Chime + Desktop notification sent.');
      return;
    }
    setTestAlertStatus(
      isEmbeddedFrame
        ? 'Chime played! Open in a full browser tab for Windows/Mac laptop popups.'
        : 'Chime played + live banner triggered.',
    );
  };

  const handleUpdateStatus = async (item: HiringInquiryItem, nextStatus: InquiryStatus) => {
    if (item.status === 'archived') return;
    setUpdatingId(item.id);
    try {
      await updateDoc(doc(db, 'hiring_inquiries', item.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `hiring_inquiries/${item.id}`);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setUpdatingId(id);
    try {
      await deleteDoc(doc(db, 'hiring_inquiries', id));
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `hiring_inquiries/${id}`);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section id="contact" className="border-t border-[#E5E5DF] py-20 lg:py-24 bg-white">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Intro + Direct Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#2563EB] mb-2">
                Hire &amp; Direct Connect
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141517] [text-wrap:balance] mb-3">
                Ready to collaborate, hire, or review my code?
              </h2>
              <p className="text-[15px] leading-relaxed text-[#52565E]">
                Open to Python &amp; OOP collaborations, internships, hackathon teams, and constructive code reviews. Send a message here or connect directly via GitHub, LinkedIn, or email.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#141517] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
              >
                GitHub Profile
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0A66C2] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#004182] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]"
              >
                LinkedIn
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${OWNER_EMAIL}`}
                className="inline-flex items-center gap-2 rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-4 py-2.5 text-sm font-medium text-[#141517] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors whitespace-nowrap"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Email Directly
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      `Krishna Raykwar (16 y/o Python & Systems Developer · codewithkrishna-ml)\n26 Open-Source Projects · 100 Days of Code Completed\nEmail: ${OWNER_EMAIL}\nGitHub: ${SOCIAL_LINKS.github}\nLinkedIn: ${SOCIAL_LINKS.linkedin}`,
                    );
                    setCopiedProfile(true);
                    window.setTimeout(() => setCopiedProfile(false), 1800);
                  } catch {
                    setCopiedProfile(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-3.5 py-2 text-xs font-medium text-[#141517] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors whitespace-nowrap"
              >
                {copiedProfile ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Profile Summary Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Profile Summary
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Visitor Inquiry Form (plus Owner Live Inbox when unlocked for Krishna) */}
          <div className="lg:col-span-7 rounded-xl border border-[#E5E5DF] bg-[#F8F8F5] p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5DF] pb-4 mb-5">
              {showOwnerControls ? (
                <div className="inline-flex rounded-lg bg-[#EAEAE3] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('send')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      effectiveTab === 'send'
                        ? 'bg-white text-[#141517] shadow-sm'
                        : 'text-[#52565E] hover:text-[#141517]'
                    }`}
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Send Hiring / Project Message
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inbox')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      effectiveTab === 'inbox'
                        ? 'bg-white text-[#141517] shadow-sm'
                        : 'text-[#52565E] hover:text-[#141517]'
                    }`}
                  >
                    <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
                    Owner Live Inbox
                    {isVerifiedOwner && unreadCount > 0 && (
                      <span className="ml-1 rounded bg-[#2563EB] px-1.5 py-0.5 font-mono text-[10px] text-white tabular-nums">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#141517]">
                  <Send className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  <span>Send Hiring / Project Message</span>
                </div>
              )}

              {showOwnerControls && (
                <div className="flex items-center gap-3">
                  {isVerifiedOwner && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Owner Connected
                    </span>
                  )}
                  {!isVerifiedOwner && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('send');
                        onHideOwnerTools();
                      }}
                      className="text-xs font-medium text-[#6B707A] hover:text-[#141517] transition-colors"
                    >
                      Hide Owner View
                    </button>
                  )}
                </div>
              )}
            </div>

            {liveAlertBanner && (
              <div
                role="status"
                className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-[#2563EB]/30 bg-[#EFF6FF] px-4 py-3 text-xs text-[#141517]"
              >
                <div className="flex items-center gap-2">
                  <BellRing className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                  <span className="font-medium">{liveAlertBanner}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setLiveAlertBanner(null)}
                  className="text-[#52565E] hover:text-[#141517] font-medium shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {effectiveTab === 'send' ? (
              lastSubmitted ? (
                <div className="rounded-xl border border-emerald-200 bg-white p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                      <Check className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#141517]">
                        Message delivered to Krishna&apos;s Live Inbox
                      </h3>
                      <p className="text-sm text-[#52565E] mt-1">
                        Saved securely for <span className="font-medium text-[#141517]">{lastSubmitted.senderName}</span> ({lastSubmitted.senderEmail}) under <span className="font-medium text-[#141517]">{lastSubmitted.topic}</span>.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <a
                      href={buildMailtoHref({
                        to: OWNER_EMAIL,
                        subject: `[Portfolio · ${lastSubmitted.topic}] Message from ${lastSubmitted.senderName}`,
                        body: `Hi Krishna,\n\nName: ${lastSubmitted.senderName}\nEmail: ${lastSubmitted.senderEmail}${
                          lastSubmitted.companyOrRole ? `\nCompany / Role: ${lastSubmitted.companyOrRole}` : ''
                        }\nTopic: ${lastSubmitted.topic}\n\n${lastSubmitted.message}`,
                      })}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      Also Open in Gmail / Email App
                    </a>
                    <button
                      type="button"
                      onClick={() => setLastSubmitted(null)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-4 py-2.5 text-xs font-medium text-[#141517] hover:border-[#141517] transition-colors whitespace-nowrap"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitInquiry} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="inquiry-name"
                        className="block text-xs font-semibold text-[#52565E] mb-1.5"
                      >
                        Your Name *
                      </label>
                      <input
                        id="inquiry-name"
                        type="text"
                        required
                        maxLength={80}
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full rounded-lg border border-[#DCDCD5] bg-white px-3.5 py-2.5 text-sm text-[#141517] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="block text-xs font-semibold text-[#52565E] mb-1.5"
                      >
                        Your Email *
                      </label>
                      <input
                        id="inquiry-email"
                        type="email"
                        required
                        maxLength={120}
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-lg border border-[#DCDCD5] bg-white px-3.5 py-2.5 text-sm text-[#141517] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-company"
                      className="block text-xs font-semibold text-[#52565E] mb-1.5"
                    >
                      Company, Team, or Role (Optional)
                    </label>
                    <input
                      id="inquiry-company"
                      type="text"
                      maxLength={100}
                      value={companyOrRole}
                      onChange={(e) => setCompanyOrRole(e.target.value)}
                      placeholder="e.g. Startup Founder / Python Mentor / Hackathon Team"
                      className="w-full rounded-lg border border-[#DCDCD5] bg-white px-3.5 py-2.5 text-sm text-[#141517] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#52565E] mb-1.5">
                      Topic
                    </span>
                    <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-[#EAEAE3]">
                      {INQUIRY_TOPICS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTopic(item)}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            topic === item
                              ? 'bg-white text-[#141517] shadow-sm'
                              : 'text-[#52565E] hover:text-[#141517]'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="inquiry-message"
                        className="block text-xs font-semibold text-[#52565E]"
                      >
                        Message or Project Details *
                      </label>
                      <span className="font-mono text-[11px] text-[#6B707A] tabular-nums">
                        {message.length}/2000
                      </span>
                    </div>
                    <textarea
                      id="inquiry-message"
                      rows={4}
                      required
                      maxLength={2000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share details about the internship, freelance work, open-source project, or feedback..."
                      className="w-full resize-none rounded-lg border border-[#DCDCD5] bg-white px-3.5 py-2.5 text-sm text-[#141517] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-red-600">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#141517] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      {isSubmitting ? 'Sending to Inbox...' : 'Send Message'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onAskAi(
                          `Help draft a short, polite outreach message to Krishna Raykwar about "${topic}"${
                            message.trim()
                              ? ` based on this rough note: "${message.trim()}"`
                              : '.'
                          }`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-white px-4 py-2.5 text-xs font-medium text-[#141517] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors whitespace-nowrap"
                    >
                      Draft with AI
                    </button>
                  </div>
                </form>
              )
            ) : (
              <div className="space-y-5">
                {!authReady ? (
                  <div className="rounded-lg border border-[#E5E5DF] bg-white p-6 text-sm text-[#52565E]">
                    Checking owner session...
                  </div>
                ) : !currentUser ? (
                  <div className="rounded-xl border border-[#E5E5DF] bg-white p-6 space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="font-display text-lg font-semibold text-[#141517]">
                        Owner Sign-In Required
                      </h3>
                      <p className="text-sm text-[#52565E]">
                        To protect visitor privacy, only Krishna&apos;s verified Google account (
                        <span className="font-mono text-xs text-[#141517]">{OWNER_EMAIL}</span>) can read incoming hiring messages and receive live laptop alerts.
                      </p>
                    </div>
                    {authError && (
                      <p role="alert" className="text-xs font-medium text-red-600">
                        {authError}
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={handleOwnerSignIn}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 transition-colors whitespace-nowrap"
                    >
                      <LogIn className="h-4 w-4" aria-hidden="true" />
                      {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google (Owner)'}
                    </button>
                  </div>
                ) : !isVerifiedOwner ? (
                  <div className="rounded-xl border border-amber-200 bg-white p-6 space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="font-display text-base font-semibold text-[#141517]">
                        Signed in as {currentUser.email}
                      </h3>
                      <p className="text-sm text-[#52565E]">
                        This inbox is locked exclusively to verified <span className="font-mono text-xs text-[#141517]">{OWNER_EMAIL}</span>. Sign out and sign in with the owner Google account to view inquiries.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleOwnerSignOut}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-4 py-2 text-xs font-medium text-[#141517] hover:border-[#141517]"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      Switch Account
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Owner Controls Bar: Laptop Notifications + Sign Out */}
                    <div className="rounded-xl border border-[#E5E5DF] bg-white p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#141517]">
                            Laptop Notification Controls
                          </p>
                          <p className="text-xs text-[#52565E]">
                            Status:{' '}
                            <span className="font-mono text-[#141517]">
                              {notifPermission === 'granted'
                                ? 'Desktop Alerts Active'
                                : notifPermission === 'denied'
                                  ? 'Blocked in Browser (Sound & Tab Alerts Active)'
                                  : notifPermission === 'unsupported'
                                    ? 'Sound & Tab Alerts Active'
                                    : 'Click Enable to Allow Laptop Popups'}
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <PWAInstallButton />
                          {isEmbeddedFrame && (
                            <a
                              href={typeof window !== 'undefined' ? window.location.href : '#contact'}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2563EB] bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE] transition-colors whitespace-nowrap"
                            >
                              Open Full Tab for Laptop Popups
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                          {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
                            <button
                              type="button"
                              onClick={() => void handleRequestNotifications()}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
                            >
                              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                              Enable Laptop Alerts
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleTestAlert()}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-3 py-1.5 text-xs font-medium text-[#141517] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors whitespace-nowrap"
                          >
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Test Alert
                          </button>
                          <button
                            type="button"
                            onClick={handleOwnerSignOut}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-white px-3 py-1.5 text-xs font-medium text-[#52565E] hover:text-[#141517] transition-colors whitespace-nowrap"
                          >
                            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                            Sign Out
                          </button>
                        </div>
                      </div>

                      {isEmbeddedFrame && (
                        <p className="text-xs text-[#52565E]">
                          Preview mode restricts OS desktop popups. Open in a full browser tab above to install as a laptop app and receive Windows/Mac notifications.
                        </p>
                      )}

                      {!isEmbeddedFrame && notifPermission === 'denied' && (
                        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                          Browser notifications are blocked for this site. Click the <strong>Settings / Lock icon</strong> on the left side of the URL bar, change <strong>Notifications</strong> to <strong>Allow</strong>, and refresh the page.
                        </p>
                      )}

                      {testAlertStatus && (
                        <p className="text-xs text-[#2563EB] font-medium">{testAlertStatus}</p>
                      )}
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex rounded-lg bg-[#EAEAE3] p-1">
                        {(['all', 'new', 'reviewed', 'archived'] as const).map((statusTab) => (
                          <button
                            key={statusTab}
                            type="button"
                            onClick={() => setInboxFilter(statusTab)}
                            className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                              inboxFilter === statusTab
                                ? 'bg-white text-[#141517] shadow-sm'
                                : 'text-[#52565E] hover:text-[#141517]'
                            }`}
                          >
                            {statusTab}
                          </button>
                        ))}
                      </div>
                      <span className="font-mono text-xs text-[#6B707A] tabular-nums">
                        {filteredInquiries.length} message{filteredInquiries.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    {/* Inquiry List */}
                    {filteredInquiries.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#DCDCD5] bg-white p-8 text-center text-sm text-[#52565E]">
                        No messages in this view yet. When someone submits the form, it appears here immediately.
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                        {filteredInquiries.map((item) => (
                          <article
                            key={item.id}
                            className="rounded-xl border border-[#E5E5DF] bg-white p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="font-display text-sm font-semibold text-[#141517]">
                                    {item.senderName}
                                  </h4>
                                  <span className="font-mono text-[11px] text-[#2563EB]">
                                    {item.topic}
                                  </span>
                                  <span
                                    className={`font-mono text-[11px] uppercase ${
                                      item.status === 'new'
                                        ? 'text-emerald-700 font-semibold'
                                        : 'text-[#6B707A]'
                                    }`}
                                  >
                                    · {item.status}
                                  </span>
                                </div>
                                <p className="text-xs text-[#52565E] mt-0.5">
                                  {item.senderEmail}
                                  {item.companyOrRole ? ` · ${item.companyOrRole}` : ''}
                                </p>
                              </div>
                              <span className="font-mono text-[11px] text-[#6B707A] tabular-nums">
                                {formatTimestamp(item.createdAt)}
                              </span>
                            </div>

                            <p className="text-sm leading-relaxed text-[#141517] whitespace-pre-wrap">
                              {item.message}
                            </p>

                            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#F0F0EA]">
                              <a
                                href={buildMailtoHref({
                                  to: item.senderEmail,
                                  subject: `Re: ${item.topic} — Krishna Raykwar`,
                                  body: `Hi ${item.senderName},\n\nThanks for reaching out via my portfolio regarding "${item.topic}".\n\nBest regards,\nKrishna Raykwar`,
                                })}
                                className="inline-flex items-center gap-1 rounded-md bg-[#141517] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap"
                              >
                                <Mail className="h-3 w-3" aria-hidden="true" />
                                Reply via Email
                              </a>

                              {item.status === 'new' && (
                                <button
                                  type="button"
                                  disabled={updatingId === item.id}
                                  onClick={() => handleUpdateStatus(item, 'reviewed')}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#DCDCD5] bg-[#F8F8F5] px-2.5 py-1.5 text-xs font-medium text-[#141517] hover:border-[#2563EB] disabled:opacity-40 transition-colors whitespace-nowrap"
                                >
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                  Mark Reviewed
                                </button>
                              )}

                              {item.status !== 'archived' && (
                                <button
                                  type="button"
                                  disabled={updatingId === item.id}
                                  onClick={() => handleUpdateStatus(item, 'archived')}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#DCDCD5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#52565E] hover:text-[#141517] disabled:opacity-40 transition-colors whitespace-nowrap"
                                >
                                  Archive
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={updatingId === item.id}
                                onClick={() => handleDeleteInquiry(item.id)}
                                aria-label={`Delete inquiry from ${item.senderName}`}
                                className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-[#6B707A] hover:text-red-600 disabled:opacity-40 transition-colors whitespace-nowrap"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
