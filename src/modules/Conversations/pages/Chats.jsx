import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChatText as MessageSquare,
  MagnifyingGlass as Search,
  Warning as AlertTriangle,
  Lightning as Sparkles,
  Phone,
  ArrowLeft,
  PaperPlaneRight as Send,
  CheckCircle as CheckCircle2,
  Checks,
  Check,
  Clock,
  ArrowClockwise,
  X,
} from '@phosphor-icons/react';
import { PiSpeakerSimpleSlash, PiSpeakerSimpleHigh, PiTrash, PiReceipt, PiImageSquare } from 'react-icons/pi';
import { SiWhatsapp, SiTelegram, SiInstagram, SiFacebook } from 'react-icons/si';
import { conversationAPI } from '../../../api/conversations';
import api from '../../../api/axios';
import DeleteConfirmModal from '../../../components/ui/DeleteConfirmModal';
import { useToast } from '../../../context/ToastContext';

const normalizePhoneDigits = (val) => (val || '').toString().replace(/\D/g, '');

const canonicalCustomerGroupKey = (conv) => {
  const plat = (conv.platform || 'whatsapp').toLowerCase();
  const rawPhone = (conv.customer_phone || '').toString().trim();
  if (rawPhone) {
    if (plat === 'whatsapp' || plat === 'whatsapp_meta') {
      let digits = normalizePhoneDigits(rawPhone);
      if (digits.length === 11 && digits.startsWith('0')) {
        digits = '234' + digits.slice(1);
      }
      return `wa:${digits || rawPhone}`;
    }
    return `${plat}:${rawPhone}`;
  }
  if (conv.customer_name) {
    return `${plat}:name:${conv.customer_name.toLowerCase().trim()}`;
  }
  return `id:${conv.id}`;
};

const getLastMessageInfo = (conv) => {
  const structured = Array.isArray(conv?.messages) ? conv.messages : [];
  if (structured.length > 0) {
    const last = structured[structured.length - 1];
    const isCustomer = last.sender_type === 'customer' || last.role === 'user';
    const hasMedia = Array.isArray(last.media_urls) && last.media_urls.length > 0;
    const rawContent = (last.content || '').trim();
    let snippet = rawContent;
    if (!snippet && hasMedia) {
      snippet = last.media_urls[0]?.caption ? `📷 ${last.media_urls[0].caption}` : '📷 Photo';
    } else if (hasMedia && !snippet.startsWith('📷')) {
      // Strip raw URL lines from sidebar snippet when media_urls is present
      const withoutUrls = snippet.replace(/https?:\/\/[^\s]+/g, '').trim();
      snippet = withoutUrls ? `📷 ${withoutUrls}` : '📷 Photo';
    }
    if (!isCustomer && last.sender_type === 'merchant' && snippet) {
      snippet = `You: ${snippet}`;
    }
    return {
      snippet: snippet || conv?.customer_phone || 'No messages yet',
      isCustomer,
      deliveryStatus: !isCustomer ? last.delivery_status : null,
    };
  }

  const summary = conv?.ai_summary;
  const phone = conv?.customer_phone;
  if (!summary) return { snippet: phone || 'No messages yet', isCustomer: false, deliveryStatus: null };
  const lines = summary.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return { snippet: phone || 'No messages yet', isCustomer: false, deliveryStatus: null };
  const lastLine = lines[lines.length - 1];
  const isCustomer = /^\[Customer\]:/i.test(lastLine);
  const isMerchantDirect = /^\[Merchant\]:/i.test(lastLine);
  const clean = lastLine.replace(/^\[(Merchant|Customer|Kasi|Kasi AI|Agent)\]:\s*/i, '');
  return {
    snippet: isMerchantDirect ? `You: ${clean}` : clean,
    isCustomer,
    deliveryStatus: null,
  };
};

export const formatTwoSentenceSummary = (rawText) => {
  if (!rawText || !rawText.trim()) return '';
  let clean = rawText
    .replace(/(?:\[(?:Customer|Kasi|Kasi AI|Merchant|Agent)\]:[\s\S]*$)/i, '')
    .replace(/[⚠️🚨]/g, '')
    .trim();

  if (!clean) {
    clean = rawText
      .replace(/\[(?:Customer|Kasi|Kasi AI|Merchant|Agent)\]:\s*/gi, ' ')
      .replace(/[⚠️🚨]/g, '')
      .trim();
  }

  clean = clean.replace(/\[.*?\]/g, '').replace(/\s+/g, ' ').trim();

  const sentences = clean.match(/[^.!?]+[.!?]+/g) || [clean];
  const twoSentences = sentences.slice(0, 2).map((s) => s.trim()).join(' ');
  return (twoSentences || clean).trim();
};

const compressImage = (file, maxWidth = 1280, maxHeight = 1280, quality = 0.8) => {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob && blob.size < file.size) {
              const cleanName = (file.name || 'image').replace(/\.[^/.]+$/, '') + '.jpg';
              const compressedFile = new File([blob], cleanName, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            } else {
              resolve(file);
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => resolve(file);
    };
    reader.onerror = () => resolve(file);
  });
};

const cleanTrailingUrlPunctuation = (rawUrl) => {
  if (!rawUrl) return { url: '', trailing: '' };
  const match = rawUrl.match(/^(https?:\/\/[^\s]+?)([.,!?;:)\]]*)$/);
  if (!match) return { url: rawUrl, trailing: '' };
  return { url: match[1], trailing: match[2] || '' };
};

const isImageUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const cleanUrl = url.toLowerCase().split('?')[0].split('#')[0];
  return (
    cleanUrl.endsWith('.png') ||
    cleanUrl.endsWith('.jpg') ||
    cleanUrl.endsWith('.jpeg') ||
    cleanUrl.endsWith('.webp') ||
    cleanUrl.endsWith('.gif') ||
    cleanUrl.endsWith('.avif') ||
    cleanUrl.includes('cloudinary.com') ||
    cleanUrl.includes('kasi_receipts') ||
    cleanUrl.includes('kasi_whatsapp') ||
    cleanUrl.includes('kasi_chat_media') ||
    cleanUrl.includes('fbcdn.net') ||
    cleanUrl.includes('cdninstagram.com') ||
    cleanUrl.includes('lookaside.fbsbx.com')
  );
};

const inferMediaLabel = (url, caption) => {
  if (caption && caption.trim()) return caption.trim();
  const lower = (url || '').toLowerCase();
  if (lower.includes('receipt')) return 'Payment Receipt';
  if (lower.includes('invoice')) return 'Invoice';
  return 'Photo';
};

const formatMessageTime = (isoString) => {
  if (!isoString) return '';
  const cleanIso =
    isoString.endsWith('Z') || isoString.includes('+') || (isoString.lastIndexOf('-') > 7)
      ? isoString
      : `${isoString}Z`;
  const d = new Date(cleanIso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  const timePart = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (sameDay) return timePart;
  const datePart = d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${datePart}, ${timePart}`;
};

const parseLegacyMessages = (summaryText, defaultCustomerName) => {
  if (!summaryText || !summaryText.trim()) return [];
  const regex = /\[(Merchant|Customer|Kasi|Kasi AI|Agent)\]:\s*([\s\S]*?)(?=(?:\[(?:Merchant|Customer|Kasi|Kasi AI|Agent)\]:|$))/gi;
  const messages = [];
  let match;

  while ((match = regex.exec(summaryText)) !== null) {
    const rawTag = (match[1] || '').trim();
    const content = (match[2] || '').trim();
    if (!content) continue;

    const isDirectMerchant = /^merchant$/i.test(rawTag);
    const isAi = /^(kasi|kasi ai|agent)$/i.test(rawTag);
    const isOutgoing = isDirectMerchant || isAi;

    const invoiceSplitRegex = /(?=\n(?:🧾|\*Invoice Generated!|\*Order Confirmed!|💳 \*Pay Securely Online:\*))/i;
    if (!isOutgoing && invoiceSplitRegex.test(content)) {
      const parts = content.split(invoiceSplitRegex);
      const custPart = parts[0]?.trim();
      const aiPart = parts.slice(1).join('\n').trim();

      if (custPart) {
        messages.push({
          senderType: 'customer',
          sender: defaultCustomerName || 'Customer',
          content: custPart,
          isMerchant: false,
          mediaItems: [],
        });
      }
      if (aiPart) {
        messages.push({
          senderType: 'ai',
          sender: 'Kasi AI',
          content: aiPart,
          isMerchant: true,
          mediaItems: [],
        });
      }
      continue;
    }

    messages.push({
      senderType: isDirectMerchant ? 'merchant' : isAi ? 'ai' : 'customer',
      sender: isDirectMerchant ? 'You' : isAi ? 'Kasi AI' : (defaultCustomerName || 'Customer'),
      content,
      isMerchant: isOutgoing,
      mediaItems: [],
    });
  }

  if (messages.length === 0 && summaryText.trim()) {
    const isInvoice =
      summaryText.includes('Invoice') ||
      summaryText.includes('Pay Online') ||
      summaryText.includes('paystack') ||
      summaryText.includes('🧾');
    messages.push({
      senderType: isInvoice ? 'ai' : 'customer',
      sender: isInvoice ? 'Kasi AI' : (defaultCustomerName || 'Customer'),
      content: summaryText.trim(),
      isMerchant: isInvoice,
      mediaItems: [],
    });
  }

  return messages;
};

const resolveConversationMessages = (conv, optimisticList = []) => {
  if (!conv) return [];
  const custName = conv.customer_name || 'Customer';
  let baseMessages = [];

  if (Array.isArray(conv.messages) && conv.messages.length > 0) {
    baseMessages = conv.messages.map((m, idx) => {
      const sType = m.sender_type || (m.role === 'user' ? 'customer' : 'ai');
      const isOutgoing = sType === 'merchant' || sType === 'ai';
      const mediaItems = Array.isArray(m.media_urls)
        ? m.media_urls
            .map((it) => (typeof it === 'string' ? { url: it, type: 'image' } : it))
            .filter((it) => it && it.url)
        : [];

      // Avoid rendering the exact same image URL twice if it's already in mediaItems
      let cleanText = (m.content || '').trim();
      if (mediaItems.length > 0 && cleanText) {
        mediaItems.forEach((mi) => {
          if (mi.url && cleanText.includes(mi.url)) {
            cleanText = cleanText.split(mi.url).join('').trim();
          }
        });
        if (cleanText === '📷 [Photo Sent]' || cleanText === '[Image Attached]' || cleanText === 'Photo') {
          cleanText = '';
        } else if (cleanText.startsWith('📷 [Photo Sent]:')) {
          cleanText = cleanText.replace(/^📷 \[Photo Sent\]:\s*/, '').trim();
        }
      }

      return {
        key: m.id ? `msg-${m.id}` : `legacy-${idx}`,
        id: m.id,
        senderType: sType,
        sender: sType === 'merchant' ? 'You' : sType === 'ai' ? 'Kasi AI' : custName,
        content: cleanText,
        isMerchant: isOutgoing,
        mediaItems,
        deliveryStatus: m.delivery_status || null,
        deliveryError: m.delivery_error || null,
        createdAt: m.created_at || null,
      };
    });
  } else {
    baseMessages = parseLegacyMessages(conv.ai_summary || '', custName).map((m, idx) => ({
      ...m,
      key: `parsed-${idx}`,
    }));
  }

  return [...baseMessages, ...optimisticList];
};

// Dynamic Color Mapping for Avatars
const getAvatarTheme = (name) => {
  if (!name) return { bg: 'bg-[#1A7A4A]', text: 'text-white' };
  const initial = name.trim().charAt(0).toUpperCase();
  if (initial === 'B') return { bg: 'bg-[#1A7A4A]', text: 'text-white' };
  if (initial === 'T') return { bg: 'bg-[#EC4899]', text: 'text-white' };
  if (initial === 'O') return { bg: 'bg-[#7A5AF8]', text: 'text-white' };

  const themes = [
    { bg: 'bg-[#1A7A4A]', text: 'text-white' },
    { bg: 'bg-[#EC4899]', text: 'text-white' },
    { bg: 'bg-[#7A5AF8]', text: 'text-white' },
    { bg: 'bg-[#175CD3]', text: 'text-white' },
    { bg: 'bg-[#F97316]', text: 'text-white' },
  ];
  return themes[name.charCodeAt(0) % themes.length];
};

const getInitials = (name) => {
  if (!name) return '??';
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const timeAgo = (dateString) => {
  if (!dateString) return '';
  const cleanDateString =
    dateString.endsWith('Z') || dateString.includes('+') || (dateString.lastIndexOf('-') > 7)
      ? dateString
      : `${dateString}Z`;
  const diff = Date.now() - new Date(cleanDateString).getTime();
  if (Number.isNaN(diff)) return '';
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

const statusConfig = {
  'In Progress': { bg: 'bg-[#EFF8FF]', text: 'text-[#175CD3]', dot: 'bg-[#2E90FA]', label: 'In Progress' },
  'Paid': { bg: 'bg-[#ECFDF3]', text: 'text-[#027A48]', dot: 'bg-[#12B76A]', label: 'Paid' },
  'Requires Attention': { bg: 'bg-[#FFFAEB]', text: 'text-[#B54708]', dot: 'bg-[#F79009]', label: 'Needs Attention' },
  'Delivered': { bg: 'bg-[#ECFDF3]', text: 'text-[#027A48]', dot: 'bg-[#12B76A]', label: 'Delivered' },
  'In Transit': { bg: 'bg-[#F0F9FF]', text: 'text-[#026AA2]', dot: 'bg-[#0284C7]', label: 'In Transit' },
  'Muted': { bg: 'bg-[#F2F4F7]', text: 'text-[#475467]', dot: 'bg-[#667085]', label: 'Direct DM (Muted)' },
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || {
    bg: 'bg-[#EFF8FF]',
    text: 'text-[#175CD3]',
    dot: 'bg-[#2E90FA]',
    label: status,
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} mr-1.5`} />
      {config.label || status}
    </span>
  );
};

const getPlatformBadge = (platform) => {
  const cleanPlatform = (platform || '').toLowerCase();
  if (cleanPlatform === 'whatsapp' || cleanPlatform === 'whatsapp_meta') {
    return {
      bg: 'bg-emerald-50 border border-emerald-200/60 dark:bg-emerald-950/30 dark:border-emerald-800/40',
      color: 'text-emerald-700 dark:text-emerald-400',
      label: 'WhatsApp',
      icon: <SiWhatsapp size={12} className="text-[#25D366] shrink-0" />,
    };
  }
  if (cleanPlatform === 'telegram') {
    return {
      bg: 'bg-sky-50 border border-sky-200/60 dark:bg-sky-950/30 dark:border-sky-800/40',
      color: 'text-sky-700 dark:text-sky-400',
      label: 'Telegram',
      icon: <SiTelegram size={12} className="text-[#229ED9] shrink-0" />,
    };
  }
  if (cleanPlatform === 'instagram') {
    return {
      bg: 'bg-pink-50 border border-pink-200/60 dark:bg-pink-950/30 dark:border-pink-800/40',
      color: 'text-pink-700 dark:text-pink-400',
      label: 'Instagram',
      icon: <SiInstagram size={12} className="text-[#E1306C] shrink-0" />,
    };
  }
  if (cleanPlatform === 'facebook') {
    return {
      bg: 'bg-blue-50 border border-blue-200/60 dark:bg-blue-950/30 dark:border-blue-800/40',
      color: 'text-blue-700 dark:text-blue-400',
      label: 'Messenger',
      icon: <SiFacebook size={12} className="text-[#1877F2] shrink-0" />,
    };
  }
  return {
    bg: 'bg-gray-50 border border-gray-200/60 dark:bg-gray-800 dark:border-gray-700',
    color: 'text-gray-700 dark:text-gray-300',
    label: platform || 'Web',
    icon: null,
  };
};

const DeliveryStatusIndicator = ({ status, error }) => {
  if (!status) return null;
  if (status === 'sending') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] opacity-80" title="Sending message...">
        <Clock size={11} weight="bold" className="animate-pulse" />
        <span>Sending...</span>
      </span>
    );
  }
  if (status === 'read') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] text-sky-200 font-semibold" title="Read by customer">
        <Checks size={13} weight="bold" className="text-sky-300" />
        <span>Read</span>
      </span>
    );
  }
  if (status === 'delivered') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] opacity-90" title="Delivered to customer's device">
        <Checks size={13} weight="bold" />
        <span>Delivered</span>
      </span>
    );
  }
  if (status === 'sent') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] opacity-85" title="Sent via messaging channel">
        <Check size={12} weight="bold" />
        <span>Sent</span>
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span
        className="inline-flex items-center gap-1 text-[10px] text-amber-200 font-bold"
        title={error || 'Message failed to deliver'}
      >
        <AlertTriangle size={12} weight="fill" className="text-amber-300" />
        <span>Failed</span>
      </span>
    );
  }
  return null;
};

const Chats = () => {
  const [searchParams] = useSearchParams();
  const { addToast } = useToast();
  const [conversations, setConversations] = useState([]);
  const [pipeline, setPipeline] = useState({});
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [instructionModalOpen, setInstructionModalOpen] = useState(false);
  const [detailedSummary, setDetailedSummary] = useState('');
  const [instructions, setInstructions] = useState('');
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [savingInstructions, setSavingInstructions] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingChat, setDeletingChat] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  // Direct chat messaging states
  const [directMessageText, setDirectMessageText] = useState('');
  const [sendingDirectMessage, setSendingDirectMessage] = useState(false);
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [selectedImagePreview, setSelectedImagePreview] = useState(null);
  const [optimisticByConv, setOptimisticByConv] = useState({});
  const fileInputRef = useRef(null);
  const handledUrlQueryRef = useRef('');
  const lastScrollStateRef = useRef({ convId: null, msgCount: 0 });

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        addToast('Please select a valid image file (PNG, JPG, WebP, GIF).', 'error');
        return;
      }
      try {
        const compressed = await compressImage(file);
        setSelectedImageFile(compressed);
        const previewUrl = URL.createObjectURL(compressed);
        setSelectedImagePreview(previewUrl);
      } catch {
        setSelectedImageFile(file);
        const previewUrl = URL.createObjectURL(file);
        setSelectedImagePreview(previewUrl);
      }
    }
  };

  const handleClearImage = () => {
    if (selectedImagePreview) {
      URL.revokeObjectURL(selectedImagePreview);
    }
    setSelectedImageFile(null);
    setSelectedImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const fetchData = async (showLoading = true) => {
    try {
      const [convRes, pipeRes, invoicesRes] = await Promise.all([
        conversationAPI.getConversations(),
        conversationAPI.getPipeline(),
        api.get('/api/invoices/').catch(() => ({ data: [] })),
      ]);
      const newConvs = convRes.data || [];
      setConversations(newConvs);
      setPipeline(pipeRes.data || {});
      setInvoices(invoicesRes.data || []);

      // Keep selected conversation synced in real time (even if canonical phone merged to a newer row)
      setSelectedConversation((prev) => {
        if (!prev) return null;
        const exact = newConvs.find((c) => c.id === prev.id);
        if (exact) return exact;
        const prevGroupKey = canonicalCustomerGroupKey(prev);
        const groupMatch = newConvs.find((c) => canonicalCustomerGroupKey(c) === prevGroupKey);
        return groupMatch || prev;
      });
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchData(false);
      }
    }, 2500);
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchData(false);
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, []);

  const consolidatedList = React.useMemo(() => {
    const groups = {};
    conversations.forEach((c) => {
      const key = canonicalCustomerGroupKey(c);
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(c);
    });

    return Object.values(groups)
      .map((group) => {
        group.sort((a, b) => {
          const timeA = new Date(a.last_message_at || a.created_at || 0).getTime();
          const timeB = new Date(b.last_message_at || b.created_at || 0).getTime();
          return timeB - timeA;
        });
        const latest = { ...group[0] };
        latest.groupConversations = group;
        return latest;
      })
      .sort((a, b) => {
        const timeA = new Date(a.last_message_at || a.created_at || 0).getTime();
        const timeB = new Date(b.last_message_at || b.created_at || 0).getTime();
        return timeB - timeA;
      });
  }, [conversations]);

  // URL Query Param pre-selection (?id=123 or ?customer=... or ?phone=...) — run once per distinct query
  useEffect(() => {
    const targetId = searchParams.get('id');
    const targetCust = searchParams.get('customer') || searchParams.get('phone');
    const querySig = `${targetId || ''}|${targetCust || ''}`;
    if ((!targetId && !targetCust) || consolidatedList.length === 0) return;
    if (handledUrlQueryRef.current === querySig) return;

    let match = null;
    if (targetId) {
      const numId = Number(targetId);
      match =
        consolidatedList.find((c) => c.id === numId) ||
        consolidatedList.find((c) => c.groupConversations?.some((g) => g.id === numId));
    }
    if (!match && targetCust) {
      const norm = (s) => (s || '').toString().toLowerCase().replace(/\D/g, '');
      match = consolidatedList.find((c) => {
        const phoneMatch = c.customer_phone && norm(c.customer_phone) && norm(c.customer_phone) === norm(targetCust);
        const nameMatch =
          c.customer_name &&
          (c.customer_name.toLowerCase().includes(targetCust.toLowerCase()) ||
            targetCust.toLowerCase().includes(c.customer_name.toLowerCase()));
        return phoneMatch || nameMatch;
      });
    }
    if (match) {
      handledUrlQueryRef.current = querySig;
      setSelectedConversation(match);
    }
  }, [searchParams, consolidatedList]);

  const activeThreadMessages = React.useMemo(() => {
    if (!selectedConversation) return [];
    const opt = optimisticByConv[selectedConversation.id] || [];
    return resolveConversationMessages(selectedConversation, opt);
  }, [selectedConversation, optimisticByConv]);

  const messagesEndRef = useRef(null);

  // Only scroll to bottom when opening a conversation or when new messages arrive (never interrupt reading history!)
  useEffect(() => {
    if (!selectedConversation) return;
    const prev = lastScrollStateRef.current;
    const convChanged = prev.convId !== selectedConversation.id;
    const countIncreased = activeThreadMessages.length > prev.msgCount;
    if (convChanged || countIncreased) {
      messagesEndRef.current?.scrollIntoView({ behavior: convChanged ? 'auto' : 'smooth' });
    }
    lastScrollStateRef.current = {
      convId: selectedConversation.id,
      msgCount: activeThreadMessages.length,
    };
  }, [selectedConversation?.id, activeThreadMessages.length]);

  // Sync modal defaults ONLY when switching to a different conversation ID — never wipe while typing during 2.5s polls!
  useEffect(() => {
    if (selectedConversation) {
      if (!instructionModalOpen) {
        setInstructions(selectedConversation.vendor_instructions || '');
      }
      setDetailedSummary(selectedConversation.detailed_summary || '');
    }
  }, [selectedConversation?.id]);

  const openInstructionModal = (prefillValue = undefined) => {
    const initial =
      prefillValue !== undefined ? prefillValue : (selectedConversation?.vendor_instructions || '');
    setInstructions(initial);
    setInstructionModalOpen(true);
  };

  const dispatchDirectMessage = async ({ textToSend, imageFileToSend }) => {
    if ((!textToSend && !imageFileToSend) || !selectedConversation) return;
    const convId = selectedConversation.id;
    const tempKey = `opt-${Date.now()}`;
    const previewForOpt = imageFileToSend ? URL.createObjectURL(imageFileToSend) : null;

    const optimisticEntry = {
      key: tempKey,
      senderType: 'merchant',
      sender: 'You',
      content: textToSend,
      isMerchant: true,
      mediaItems: previewForOpt ? [{ url: previewForOpt, type: 'image', caption: null }] : [],
      deliveryStatus: 'sending',
      createdAt: new Date().toISOString(),
    };

    setOptimisticByConv((prev) => ({
      ...prev,
      [convId]: [...(prev[convId] || []), optimisticEntry],
    }));
    setSendingDirectMessage(true);

    try {
      let res;
      if (imageFileToSend) {
        const compressed = await compressImage(imageFileToSend);
        const formData = new FormData();
        formData.append('image', compressed);
        if (textToSend) {
          formData.append('message', textToSend);
        }
        res = await conversationAPI.sendMessage(convId, formData);
      } else {
        res = await conversationAPI.sendMessage(convId, textToSend);
      }

      if (res?.data) {
        setSelectedConversation((prev) => (prev && prev.id === convId ? res.data : prev));
        setConversations((prev) => prev.map((c) => (c.id === convId ? res.data : c)));
      } else {
        await fetchData(false);
      }

      if (res?.dispatched === false) {
        addToast(
          res?.delivery_error || 'Message saved, but delivery to customer failed. Check error on message.',
          'error'
        );
      }
    } catch (err) {
      console.error('Failed to send direct message:', err);
      setDirectMessageText(textToSend);
      if (imageFileToSend) setSelectedImageFile(imageFileToSend);
      addToast(err?.response?.data?.message || 'Failed to send direct message. Please try again.', 'error');
    } finally {
      setOptimisticByConv((prev) => ({
        ...prev,
        [convId]: (prev[convId] || []).filter((item) => item.key !== tempKey),
      }));
      if (previewForOpt) {
        URL.revokeObjectURL(previewForOpt);
      }
      setSendingDirectMessage(false);
    }
  };

  const handleSendDirectMessage = async (e) => {
    e?.preventDefault?.();
    if ((!directMessageText.trim() && !selectedImageFile) || !selectedConversation || sendingDirectMessage) return;
    const textToSend = directMessageText.trim();
    const imageFileToSend = selectedImageFile;
    setDirectMessageText('');
    handleClearImage();
    await dispatchDirectMessage({ textToSend, imageFileToSend });
  };

  const filteredConversations = consolidatedList.filter((c) => {
    const matchesFilter =
      activeFilter === 'All'
        ? true
        : activeFilter === 'Muted'
        ? c.status === 'Muted'
        : c.status === activeFilter;
    const matchesSearch =
      !searchTerm ||
      (c.customer_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.customer_phone || '').includes(searchTerm) ||
      (c.ai_summary || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleStatusUpdate = async (conversationId, newStatus) => {
    try {
      const res = await conversationAPI.updateStatus(conversationId, { status: newStatus });
      if (res?.data && selectedConversation?.id === conversationId) {
        setSelectedConversation(res.data);
      } else if (selectedConversation?.id === conversationId) {
        setSelectedConversation((prev) => ({ ...prev, status: newStatus }));
      }
      fetchData(false);
      if (newStatus === 'Muted') {
        addToast('Kasi AI muted for this chat — you can DM the customer directly.', 'info');
      } else if (newStatus === 'In Progress') {
        addToast('Kasi AI resumed for this conversation.', 'success');
      }
    } catch (err) {
      console.error('Failed to update status:', err);
      addToast('Could not update conversation status.', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedConversation) return;
    setDeletingChat(true);
    try {
      await conversationAPI.deleteConversation(selectedConversation.id);
      setSelectedConversation(null);
      fetchData(false);
      setShowDeleteModal(false);
    } catch (err) {
      console.error('Failed to delete chat:', err);
    } finally {
      setDeletingChat(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!selectedConversation) return;
    setGeneratingSummary(true);
    setSummaryModalOpen(true);
    try {
      const res = await conversationAPI.generateSummary(selectedConversation.id);
      setDetailedSummary(res.data.detailed_summary);
    } catch (err) {
      console.error('Failed to generate summary:', err);
      setDetailedSummary('Failed to generate summary. Please try again.');
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleSaveInstructions = async () => {
    if (!selectedConversation || !instructions.trim()) return;
    const trimmed = instructions.trim();
    setSavingInstructions(true);
    try {
      const res = await conversationAPI.setInstructions(selectedConversation.id, trimmed);
      setInstructionModalOpen(false);
      if (res?.data) {
        setSelectedConversation(res.data);
        setConversations((prev) => prev.map((c) => (c.id === res.data.id ? res.data : c)));
      } else {
        setSelectedConversation((prev) => ({ ...prev, vendor_instructions: trimmed }));
        fetchData(false);
      }
      if (res?.dispatched) {
        addToast('Instruction applied — Kasi replied to the customer!', 'success');
      } else if (res?.delivery_error) {
        addToast(`Instruction saved, but immediate send failed: ${res.delivery_error}`, 'error');
      } else {
        addToast('Instruction saved for Kasi.', 'success');
      }
    } catch (err) {
      console.error('Failed to save instructions:', err);
      addToast(err?.response?.data?.message || 'Failed to apply instruction. Please try again.', 'error');
    } finally {
      setSavingInstructions(false);
    }
  };

  const renderMediaCard = (mediaItem, key) => {
    const url = mediaItem?.url;
    if (!url) return null;
    if (mediaItem.type === 'document' && !isImageUrl(url)) {
      return (
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="my-1.5 flex items-center gap-2 px-3 py-2 rounded-lg bg-black/10 hover:bg-black/15 text-xs font-semibold underline break-all"
        >
          <span>📄 {mediaItem.caption || 'View Document'}</span>
        </a>
      );
    }
    const label = inferMediaLabel(url, mediaItem.caption);
    return (
      <div key={key} className="my-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxImage({ url, caption: label });
          }}
          className="block group text-left cursor-pointer"
        >
          <img
            src={url}
            alt={label}
            className="rounded-xl max-h-72 max-w-full object-contain border border-black/10 dark:border-white/10 shadow-sm group-hover:opacity-95 transition-opacity bg-white/10"
            loading="lazy"
          />
          <span className="text-[11px] opacity-80 mt-1 inline-flex items-center gap-1 underline">
            {label} · View full size ↗
          </span>
        </button>
      </div>
    );
  };

  const inferLinkButtonLabel = (url, fullText = '') => {
    const low = (url || '').toLowerCase();
    if (low.includes('checkout.paystack.com') || low.includes('paystack.shop') || low.includes('/api/public/pay/')) {
      const m = (fullText || '').match(/₦\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/g);
      if (m && m.length > 0) {
        const amt = m[m.length - 1].replace(/\s+/g, '');
        if (`Pay ${amt}`.length <= 20) return `Pay ${amt}`;
      }
      return 'Pay Now';
    }
    if (low.includes('maps.google.') || low.includes('google.com/maps') || low.includes('goo.gl/maps') || low.includes('maps.app.goo.gl')) {
      return 'Open in Maps';
    }
    if (low.includes('/api/public/invoices/') || low.split('?')[0].endsWith('.pdf')) {
      return 'View Invoice';
    }
    return 'Open Link';
  };

  const renderFormattedText = (content, isOutgoing) => {
    if (!content) return null;
    // Strip legacy link lead-in lines so buttons stand cleanly on their own in the DM inbox too
    const cleanedContent = isOutgoing
      ? content
          .replace(/^[ \t]*(?:💳|🗺️|🔗|📄)?[ \t]*\*?(?:Pay here|Pay Securely Online|Payment Link|Google Maps(?: Pin)?|Store Map|View Order|View PDF Invoice)\*?[ \t:👇👆]*$/gim, '')
          .replace(/\n{3,}/g, '\n\n')
          .trim()
      : content;

    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = cleanedContent.split(urlRegex);
    return parts.map((part, i) => {
      if (part.match(urlRegex)) {
        const { url, trailing } = cleanTrailingUrlPunctuation(part);
        if (isImageUrl(url)) {
          return (
            <React.Fragment key={i}>
              {renderMediaCard({ url, type: 'image' }, `inline-img-${i}`)}
              {trailing}
            </React.Fragment>
          );
        }

        if (isOutgoing) {
          const btnLabel = inferLinkButtonLabel(url, content);
          return (
            <React.Fragment key={i}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#0B0F0C] hover:bg-[#DBF361] font-bold text-xs shadow-sm transition-colors no-underline"
                onClick={(e) => e.stopPropagation()}
              >
                <span>{btnLabel}</span>
                <span aria-hidden="true">↗</span>
              </a>
              {trailing}
            </React.Fragment>
          );
        }

        return (
          <React.Fragment key={i}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-bold break-all transition-colors text-[#1A7A4A] hover:text-[#0F5533]"
              onClick={(e) => e.stopPropagation()}
            >
              {url}
            </a>
            {trailing}
          </React.Fragment>
        );
      }
      const boldParts = part.split(/(\*[^*]+\*)/g);
      return boldParts.map((sub, j) => {
        if (sub.startsWith('*') && sub.endsWith('*') && sub.length > 2) {
          return (
            <strong key={j} className="font-bold">
              {sub.slice(1, -1)}
            </strong>
          );
        }
        return sub;
      });
    });
  };

  const mutedCount = consolidatedList.filter((c) => c.status === 'Muted').length;
  const filters = [
    { label: 'All', count: consolidatedList.length },
    {
      label: 'Requires Attention',
      short: 'Attention Needed',
      count: consolidatedList.filter((c) => c.status === 'Requires Attention').length,
    },
    ...(mutedCount > 0 ? [{ label: 'Muted', short: 'Direct DM', count: mutedCount }] : []),
  ];

  return (
    <div className="kasi-app flex h-[calc(100vh-64px)] overflow-hidden -m-6 md:-m-8">
      {/* COLUMN 2 — CHAT LIST (340px) */}
      <div
        className={`w-full md:w-[340px] shrink-0 border-r border-[#EAECF0] bg-white h-full flex flex-col overflow-hidden ${
          selectedConversation ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Top search */}
        <div className="p-4 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3]" size={16} />
            <input
              type="text"
              placeholder="Search customers, phone, or messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#F2F4F7] border-0 rounded-lg text-xs outline-none text-[#101828] placeholder-[#98A2B3] focus:bg-white focus:ring-1 focus:ring-[#1A7A4A] transition-all"
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide px-3 pb-2.5 border-b border-gray-200/80 dark:border-gray-700/60 shrink-0 select-none">
          {filters.map((f) => (
            <button
              key={f.label}
              onClick={() => setActiveFilter(f.label)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all outline-none cursor-pointer ${
                activeFilter === f.label
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-xs'
                  : 'bg-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <span>{f.short || f.label}</span>
              {f.count > 0 && (
                <span
                  className={`text-[10px] font-semibold ml-0.5 px-1.5 py-0.2 rounded-md ${
                    activeFilter === f.label
                      ? 'bg-white/20 text-white dark:bg-gray-900/20 dark:text-gray-900'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                  }`}
                >
                  {f.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {loading ? (
            <div className="p-8 text-center text-[#667085] text-xs font-medium">Loading conversations...</div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare size={32} className="mx-auto text-[#D0D5DD] mb-3" />
              <p className="text-sm font-semibold text-[#101828] mb-1">No conversations</p>
              <p className="text-xs text-[#667085]">Conversations will appear here when customers message you</p>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = selectedConversation?.id === conv.id;
              const avatarTheme = getAvatarTheme(conv.customer_name);
              const pb = getPlatformBadge(conv.platform);
              const msgInfo = getLastMessageInfo(conv);

              return (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConversation(conv)}
                  className={`py-[14px] px-4 cursor-pointer transition-all flex gap-3 relative border-b border-[#F2F4F7] border-r-[3px] select-none ${
                    isSelected ? 'bg-[#E8F5EE] border-r-[#1A7A4A]' : 'hover:bg-[#F9FAFB] border-r-transparent'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-10 h-10 rounded-full ${avatarTheme.bg} ${avatarTheme.text} flex items-center justify-center font-bold text-xs shrink-0 relative`}
                  >
                    {getInitials(conv.customer_name)}
                    {msgInfo.isCustomer && conv.status !== 'Delivered' && (
                      <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#12B76A] border-2 border-white shadow-xs" />
                    )}
                  </div>

                  {/* Content details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <p
                          className={`text-sm truncate ${
                            msgInfo.isCustomer ? 'font-bold text-[#101828]' : 'font-semibold text-[#101828]'
                          }`}
                        >
                          {conv.customer_name || conv.customer_phone || 'Unknown Customer'}
                        </p>
                        {msgInfo.isCustomer && conv.status !== 'Delivered' && (
                          <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#12B76A] text-white shrink-0 shadow-xs">
                            Reply
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#98A2B3] whitespace-nowrap shrink-0">
                        {timeAgo(conv.last_message_at)}
                      </span>
                    </div>

                    <p
                      className={`text-[13px] truncate mt-0.5 flex items-center gap-1 ${
                        msgInfo.isCustomer ? 'font-medium text-[#101828]' : 'text-[#667085]'
                      }`}
                    >
                      {msgInfo.deliveryStatus === 'failed' && (
                        <AlertTriangle size={12} weight="fill" className="text-red-500 shrink-0" />
                      )}
                      <span className="truncate">{msgInfo.snippet}</span>
                    </p>

                    {/* Status & Platform Tags */}
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <StatusBadge status={conv.status} />
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${pb.bg} ${pb.color}`}
                      >
                        {pb.icon} {pb.label}
                      </span>
                    </div>

                    {/* Attention alert panel inside list item */}
                    {conv.status === 'Requires Attention' && (conv.attention_reason || conv.ai_summary) && (
                      <div className="mt-2.5 py-2 px-3 bg-[#FFFDF5] border border-[#FEC84B] rounded-[6px] overflow-hidden">
                        <p className="text-xs text-[#92400E] leading-normal font-medium line-clamp-2 break-words flex items-start gap-1.5">
                          <AlertTriangle size={13} className="shrink-0 mt-0.5 text-[#B54708]" />
                          <span>
                            {conv.attention_reason ||
                              formatTwoSentenceSummary(conv.ai_summary) ||
                              'This conversation requires manual review.'}
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* COLUMN 3 — CONVERSATION DETAIL */}
      <div
        className={`flex-1 bg-[#F7F8FA] h-full overflow-hidden flex flex-col relative ${
          selectedConversation ? 'flex' : 'hidden md:flex'
        }`}
      >
        {!selectedConversation ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare size={48} className="mx-auto text-[#D0D5DD] mb-4" />
              <p className="text-[#667085] text-sm font-semibold">Select a conversation to view and reply in real time</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header bar */}
            <div className="h-16 bg-white border-b border-[#EAECF0] px-4 md:px-6 flex items-center justify-between shrink-0 select-none">
              <div className="flex items-center gap-2 md:gap-3 min-w-0">
                <button
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden p-2 -ml-2 text-[#667085] hover:text-[#101828] hover:bg-[#F2F4F7] rounded-xl transition-all cursor-pointer mr-1"
                  title="Back to conversations"
                >
                  <ArrowLeft size={20} />
                </button>

                <div
                  className={`w-10 h-10 rounded-full ${
                    getAvatarTheme(selectedConversation.customer_name).bg
                  } text-white flex items-center justify-center font-bold text-sm shrink-0`}
                >
                  {getInitials(selectedConversation.customer_name)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-base leading-tight truncate">
                    {selectedConversation.customer_name || 'Unknown Customer'}
                  </h3>
                  <p className="text-[12px] text-[#667085] flex items-center gap-1.5 mt-0.5 truncate">
                    <Phone size={11} />
                    <span>{selectedConversation.customer_phone || ''}</span>
                    <span className="text-[#D0D5DD]">•</span>
                    <span className="text-[#12B76A] font-medium">Live DM</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Mute/Unmute Kasi Button */}
                <button
                  onClick={() => {
                    const newStatus = selectedConversation.status === 'Muted' ? 'In Progress' : 'Muted';
                    handleStatusUpdate(selectedConversation.id, newStatus);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                    selectedConversation.status === 'Muted'
                      ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900/40'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-900 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
                  }`}
                  title={
                    selectedConversation.status === 'Muted'
                      ? 'Resume Kasi AI auto-replies'
                      : 'Mute Kasi AI so you can DM this customer directly'
                  }
                >
                  {selectedConversation.status === 'Muted' ? (
                    <>
                      <PiSpeakerSimpleHigh size={15} className="text-amber-600 shrink-0" />
                      <span className="hidden sm:inline">Unmute Kasi</span>
                    </>
                  ) : (
                    <>
                      <PiSpeakerSimpleSlash size={15} className="text-gray-500 shrink-0" />
                      <span className="hidden sm:inline">Mute Kasi</span>
                    </>
                  )}
                </button>

                {/* Delete Chat Button */}
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-white hover:bg-red-50 text-gray-700 hover:text-red-700 border border-gray-200 hover:border-red-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 dark:hover:bg-red-950/30 dark:hover:text-red-400 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                  title="Delete chat conversation"
                >
                  <PiTrash size={15} className="text-gray-500 hover:text-red-600 shrink-0" />
                  <span className="hidden sm:inline">Delete</span>
                </button>

                {/* Order History Toggle */}
                <button
                  onClick={() => setHistoryOpen(!historyOpen)}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 border rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    historyOpen
                      ? 'bg-[#0D7043] text-white border-[#0D7043] shadow-xs'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
                  }`}
                  title="Toggle order history"
                >
                  <PiReceipt size={15} className="shrink-0" />
                  <span className="hidden lg:inline">Order History</span>
                </button>

                <div className="hidden sm:flex items-center gap-1.5">
                  <StatusBadge status={selectedConversation.status} />
                  {(() => {
                    const pb = getPlatformBadge(selectedConversation.platform);
                    return (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${pb.bg} ${pb.color}`}
                      >
                        {pb.icon} {pb.label}
                      </span>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* Scrollable Content wrapper */}
            <div className="flex-1 overflow-y-auto space-y-4 pb-52 md:pb-48 pt-4">
              {/* Direct DM Mode Banner when Kasi AI is Muted */}
              {selectedConversation.status === 'Muted' && (
                <div className="bg-slate-900 text-white rounded-xl py-3 px-4 mx-6 flex items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PiSpeakerSimpleSlash size={18} className="text-amber-300 shrink-0" />
                    <p className="text-xs leading-relaxed">
                      <strong className="font-semibold">Direct DM Mode:</strong> Kasi AI is paused for this customer. You can chat directly below and incoming replies will appear live.
                    </p>
                  </div>
                  <button
                    onClick={() => handleStatusUpdate(selectedConversation.id, 'In Progress')}
                    className="px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
                  >
                    Resume Kasi
                  </button>
                </div>
              )}

              {/* Active AI Instructions card */}
              {selectedConversation.vendor_instructions && (
                <div className="bg-[#F0FDF4] dark:bg-emerald-950/20 border border-[#D1FAE5] dark:border-emerald-900/50 rounded-xl py-3.5 px-5 mx-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-xs font-bold text-[#1A7A4A] dark:text-emerald-400 flex items-center gap-1.5 uppercase tracking-wide">
                        <Sparkles size={13} /> Active Instruction for Kasi
                      </p>
                      <p className="text-[13px] text-[#344054] dark:text-slate-300 mt-1 italic font-medium leading-relaxed">
                        "{selectedConversation.vendor_instructions}"
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => openInstructionModal(selectedConversation.vendor_instructions)}
                        className="text-xs font-semibold text-[#1A7A4A] hover:bg-emerald-100/70 px-2.5 py-1 rounded-md transition-all cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await conversationAPI.clearInstructions(selectedConversation.id);
                            setSelectedConversation((prev) => ({ ...prev, vendor_instructions: null }));
                            setInstructions('');
                            fetchData(false);
                          } catch (err) {
                            console.error('Failed to clear instructions:', err);
                          }
                        }}
                        className="text-xs font-bold text-[#b42318] hover:text-[#912018] bg-[#fef3f2] hover:bg-[#fee4e2] px-2.5 py-1 rounded-md transition-all cursor-pointer border border-[#fda29b]/35"
                        title="Clear Active Instruction"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Kasi Needs Help card */}
              {selectedConversation.status === 'Requires Attention' && (
                <div className="bg-[#FFFAEB] border border-[#FEC84B] rounded-xl py-3.5 px-5 mx-6 overflow-hidden">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <AlertTriangle size={16} className="text-[#B54708] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#B54708]">Kasi needs your help</p>
                        <p className="text-[13px] text-[#344054] mt-1 leading-relaxed break-words">
                          {selectedConversation.attention_reason ||
                            formatTwoSentenceSummary(selectedConversation.ai_summary) ||
                            'This conversation requires manual review.'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => openInstructionModal('')}
                      className="text-[13px] font-semibold text-[#1A7A4A] hover:underline whitespace-nowrap cursor-pointer shrink-0"
                    >
                      Instruct Kasi
                    </button>
                  </div>
                </div>
              )}

              {/* Interactive Social DM Stream */}
              <div className="px-4 sm:px-6 space-y-2.5">
                {activeThreadMessages.length === 0 ? (
                  <div className="bg-white border border-[#EAECF0] rounded-2xl p-8 text-center text-[#667085] text-xs">
                    No messages in this thread yet. Send a message below to start chatting.
                  </div>
                ) : (
                  activeThreadMessages.map((msg, idx) => {
                    const isDirectMerchant = msg.senderType === 'merchant';
                    const isAi = msg.senderType === 'ai';
                    const isOutgoing = msg.isMerchant;
                    const bubbleClasses = isDirectMerchant
                      ? 'bg-[#0F5533] text-white rounded-br-none ring-1 ring-emerald-900/20'
                      : isAi
                      ? 'bg-[#1A7A4A] text-white rounded-br-none'
                      : 'bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/60 text-gray-900 dark:text-white rounded-bl-none';

                    const timeLabel = formatMessageTime(msg.createdAt);

                    return (
                      <div
                        key={msg.key || idx}
                        className={`flex flex-col ${isOutgoing ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[84%] sm:max-w-[76%] rounded-2xl px-3.5 py-2.5 shadow-2xs text-xs sm:text-sm leading-relaxed ${bubbleClasses}`}
                        >
                          {/* Sender Header */}
                          <div className="flex items-center justify-between gap-3 text-[10px] font-semibold mb-1 opacity-85">
                            <span className="inline-flex items-center gap-1">
                              {isAi && <Sparkles size={10} weight="fill" />}
                              {isDirectMerchant ? 'You (Direct DM)' : msg.sender}
                            </span>
                          </div>

                          {/* Structured Media Attachments (Product photos, Invoices, Receipts, Customer photos) */}
                          {Array.isArray(msg.mediaItems) && msg.mediaItems.length > 0 && (
                            <div className="space-y-2">
                              {msg.mediaItems.map((mi, mIdx) => renderMediaCard(mi, `${msg.key || idx}-media-${mIdx}`))}
                            </div>
                          )}

                          {/* Text Body */}
                          {msg.content && (
                            <div className="whitespace-pre-wrap break-words leading-relaxed">
                              {renderFormattedText(msg.content, isOutgoing)}
                            </div>
                          )}

                          {/* Timestamp + Live Delivery Status Ticks */}
                          {(timeLabel || (isOutgoing && msg.deliveryStatus)) && (
                            <div
                              className={`mt-1.5 flex items-center justify-end gap-2 text-[10px] select-none ${
                                isOutgoing ? 'text-emerald-100/90' : 'text-[#98A2B3]'
                              }`}
                            >
                              {timeLabel && <span>{timeLabel}</span>}
                              {isOutgoing && (
                                <DeliveryStatusIndicator
                                  status={msg.deliveryStatus}
                                  error={msg.deliveryError}
                                />
                              )}
                            </div>
                          )}
                        </div>

                        {/* Explicit Failure Banner + 1-Click Retry when Cloud API / Channel Rejects Outbound Message */}
                        {isOutgoing && msg.deliveryStatus === 'failed' && (
                          <div className="mt-1 max-w-[84%] sm:max-w-[76%] flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] font-medium">
                            <AlertTriangle size={13} className="shrink-0 text-red-600" />
                            <span className="break-words">
                              {msg.deliveryError || 'Message could not be delivered.'}
                            </span>
                            {msg.content && (
                              <button
                                type="button"
                                onClick={() =>
                                  dispatchDirectMessage({
                                    textToSend: msg.content,
                                    imageFileToSend: null,
                                  })
                                }
                                disabled={sendingDirectMessage}
                                className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white font-semibold shrink-0 cursor-pointer"
                              >
                                <ArrowClockwise size={11} weight="bold" />
                                Retry
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} className="h-4" />
              </div>
            </div>

            {/* Bottom Direct Social Chat Input & Action Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-[#EAECF0] dark:border-gray-700 p-3 md:p-4 flex flex-col gap-2 shrink-0 z-20">
              {/* Image Preview Attachment Badge */}
              {selectedImagePreview && (
                <div className="relative inline-flex items-center gap-3 p-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl mb-1 self-start">
                  <img
                    src={selectedImagePreview}
                    alt="Preview"
                    className="w-12 h-12 object-cover rounded-lg border border-emerald-300 dark:border-emerald-700"
                  />
                  <div className="text-xs text-emerald-900 dark:text-emerald-200 pr-5">
                    <p className="font-semibold truncate max-w-[180px]">
                      {selectedImageFile?.name || 'Image attached'}
                    </p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400">Ready to send</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearImage}
                    className="absolute -top-1.5 -right-1.5 p-1 bg-gray-800 hover:bg-black text-white rounded-full shadow cursor-pointer transition-colors"
                    title="Remove attachment"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              <form onSubmit={handleSendDirectMessage} className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                  onChange={handleImageSelect}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach Image"
                  disabled={sendingDirectMessage}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                    selectedImageFile
                      ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                      : 'bg-[#F2F4F7] dark:bg-gray-800 border-transparent hover:border-gray-300 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
                  }`}
                >
                  <PiImageSquare size={18} />
                </button>

                <input
                  type="text"
                  placeholder={
                    selectedImageFile
                      ? 'Add an optional caption...'
                      : `Message ${selectedConversation.customer_name || 'customer'} directly...`
                  }
                  value={directMessageText}
                  onChange={(e) => setDirectMessageText(e.target.value)}
                  disabled={sendingDirectMessage}
                  className="flex-1 px-4 py-2.5 bg-[#F2F4F7] dark:bg-gray-800 border border-transparent rounded-xl text-xs md:text-sm outline-none text-[#101828] dark:text-white placeholder-[#98A2B3] focus:bg-white dark:focus:bg-gray-700 focus:border-[#1A7A4A] transition-all font-medium"
                />

                <button
                  type="submit"
                  disabled={(!directMessageText.trim() && !selectedImageFile) || sendingDirectMessage}
                  className="px-5 py-2.5 bg-[#1A7A4A] hover:bg-[#0F5533] text-white rounded-xl text-xs md:text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer shadow-sm shrink-0"
                >
                  {sendingDirectMessage ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send size={15} />
                      Send
                    </>
                  )}
                </button>
              </form>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateSummary}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#E8F5EE] text-[#1A7A4A] rounded-lg text-xs font-semibold hover:bg-[#D1FAE5] transition-colors cursor-pointer"
                  >
                    <Sparkles size={13} />
                    <span>AI Summary</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openInstructionModal()}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-[#344054] border border-[#D0D5DD] rounded-lg text-xs font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <MessageSquare size={13} />
                    <span>Instruct Kasi</span>
                  </button>
                </div>

                {selectedConversation.status === 'Requires Attention' && (
                  <button
                    type="button"
                    onClick={() => handleStatusUpdate(selectedConversation.id, 'In Progress')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FFFAEB] text-[#B54708] border border-[#FEC84B] rounded-lg text-xs font-semibold hover:bg-[#FEF3C7] transition-colors cursor-pointer"
                  >
                    <CheckCircle2 size={13} />
                    <span>Resolve</span>
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* COLUMN 4 — ORDER HISTORY (320px) */}
      {selectedConversation && historyOpen && (
        <div className="w-80 shrink-0 border-l border-[#EAECF0] bg-white h-full flex flex-col overflow-hidden select-none">
          <div className="h-16 border-b border-[#EAECF0] px-4 flex items-center justify-between shrink-0">
            <h3 className="font-bold text-[#101828] text-sm uppercase tracking-wider">Order History</h3>
            <button
              onClick={() => setHistoryOpen(false)}
              className="text-gray-450 hover:text-dark text-xs font-bold cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {(() => {
              const customerInvoices = invoices
                .filter((inv) => {
                  const invPhone = inv.customer?.phone || '';
                  const invName = inv.customer?.name || '';
                  const convPhone = selectedConversation.customer_phone || '';
                  const convName = selectedConversation.customer_name || '';

                  const phoneMatch =
                    convPhone &&
                    invPhone &&
                    normalizePhoneDigits(invPhone) === normalizePhoneDigits(convPhone);
                  const nameMatch =
                    convName &&
                    invName &&
                    invName.toLowerCase().trim() === convName.toLowerCase().trim();

                  return phoneMatch || nameMatch;
                })
                .sort((a, b) => {
                  const dateA = new Date(a.date_issued || a.created_at || 0).getTime();
                  const dateB = new Date(b.date_issued || b.created_at || 0).getTime();
                  return dateB - dateA;
                });

              return (
                <>
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-150">
                    <p className="text-[10px] font-bold text-[#98A2B3] uppercase tracking-wider">Customer Profile</p>
                    <p className="text-xs font-bold text-gray-850 mt-1">
                      {selectedConversation.customer_name || 'Walk-in Customer'}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {selectedConversation.customer_phone || 'No Phone'}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1">Total Invoices: {customerInvoices.length}</p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-bold text-[#98A2B3] uppercase tracking-wider">Deals & Invoices</p>
                    {customerInvoices.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-[#EAECF0] rounded-xl p-3 shadow-xs hover:shadow-sm transition-shadow"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-bold text-gray-800">#{item.reference}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              item.status === 'Paid' || item.status === 'Delivered'
                                ? 'bg-green-50 text-green-700'
                                : item.status === 'In Transit'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="mt-2 text-[11px] text-gray-550">
                          Issued:{' '}
                          {new Date(item.date_issued || item.created_at || Date.now()).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>

                        {item.rider_name && (
                          <div className="mt-1.5 text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100/60 truncate font-semibold">
                            Rider: {item.rider_name} {item.rider_phone ? `(${item.rider_phone})` : ''}
                          </div>
                        )}

                        {item.items && item.items.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-gray-100 space-y-1">
                            {item.items.map((it, iIdx) => (
                              <div key={iIdx} className="flex justify-between items-center text-[10px] text-gray-600">
                                <span className="truncate mr-2 font-medium">{it.description}</span>
                                <span className="shrink-0 font-bold text-gray-400">x{it.quantity}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-gray-800">
                          <span>Amount:</span>
                          <span>₦{(item.total_amount || item.amount || 0).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Full-Screen Image Lightbox Modal */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/85 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full flex flex-col items-center"
          >
            <div className="w-full flex items-center justify-between text-white mb-3 px-1">
              <span className="text-sm font-semibold truncate">{lightboxImage.caption || 'Photo'}</span>
              <div className="flex items-center gap-3">
                <a
                  href={lightboxImage.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors"
                >
                  Open original ↗
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="p-2 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption || 'Attachment'}
              className="max-h-[80vh] max-w-full object-contain rounded-2xl shadow-2xl bg-black/40"
            />
          </div>
        </div>
      )}

      {/* Summary Modal */}
      {summaryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden border border-[#EAECF0]">
            <div className="p-6 border-b border-[#EAECF0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#1A7A4A]/10 text-[#1A7A4A] flex items-center justify-center text-sm font-bold">
                  <Sparkles size={16} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#101828]">AI Conversation Summary</h3>
                  <p className="text-xs text-[#667085]">Key context distilled into two sentences</p>
                </div>
              </div>
              <button
                onClick={() => setSummaryModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-dark flex items-center justify-center cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {generatingSummary ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <div className="w-8 h-8 border-3 border-[#1A7A4A] border-t-transparent rounded-full animate-spin mb-3" />
                  <p className="text-[#667085] text-xs font-semibold">Analyzing conversation history...</p>
                </div>
              ) : (
                <div className="p-4 bg-[#F8F9FC] border border-[#EAECF0] rounded-2xl text-[#101828] leading-relaxed text-sm font-medium">
                  {formatTwoSentenceSummary(detailedSummary) || 'No detailed summary available.'}
                </div>
              )}
            </div>
            <div className="p-5 bg-[#F8F9FC] border-t border-[#EAECF0] flex justify-end">
              <button
                onClick={() => setSummaryModalOpen(false)}
                className="px-5 py-2.5 bg-white border border-[#D0D5DD] rounded-xl text-xs font-bold text-[#344054] hover:bg-gray-50 transition-colors cursor-pointer shadow-2xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Instruction Modal */}
      {instructionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-[#EAECF0]">
            <div className="p-6 border-b border-[#EAECF0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#1A7A4A]/10 text-[#1A7A4A] flex items-center justify-center">
                  <MessageSquare size={16} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#101828]">Instruct Kasi</h3>
                  <p className="text-xs text-[#667085]">Tell Kasi what to say or offer — Kasi replies immediately</p>
                </div>
              </div>
              <button
                onClick={() => setInstructionModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-dark flex items-center justify-center cursor-pointer transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-6">
              <p className="text-xs text-[#667085] mb-3 leading-relaxed font-semibold">
                Give Kasi a clear instruction for this customer. Kasi will apply it as top priority and send a reply right away.
              </p>
              <textarea
                autoFocus
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && instructions.trim() && !savingInstructions) {
                    e.preventDefault();
                    handleSaveInstructions();
                  }
                }}
                placeholder="e.g., 'Tell them size 14 is in stock (2 left) and offer 10% off if they pay today' or 'Let them know same-day delivery to Lekki is available.'"
                className="w-full h-32 p-3 bg-[#F8F9FC] border border-[#D0D5DD] rounded-xl text-xs font-semibold focus:bg-white focus:border-[#1A7A4A] focus:ring-2 focus:ring-[#1A7A4A]/20 transition-all resize-none outline-none text-[#101828]"
              />
              <p className="text-[11px] text-[#98A2B3] mt-2">
                Tip: Press Ctrl + Enter to send immediately.
              </p>
            </div>
            <div className="p-5 bg-[#F8F9FC] border-t border-[#EAECF0] flex gap-2.5 justify-end">
              <button
                type="button"
                onClick={() => setInstructionModalOpen(false)}
                className="px-5 py-2.5 bg-white border border-[#D0D5DD] rounded-xl text-xs font-bold text-[#344054] hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveInstructions}
                disabled={savingInstructions || !instructions.trim()}
                className="px-6 py-2.5 bg-[#1A7A4A] hover:bg-[#0F5533] text-white rounded-xl text-xs font-bold transition-all shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
              >
                {savingInstructions && (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                {savingInstructions ? 'Instructing Kasi...' : 'Instruct & Reply Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete this chat?"
        message="Are you sure you want to delete this chat? This will remove the conversation log and messages permanently."
        loading={deletingChat}
      />
    </div>
  );
};

export default Chats;
