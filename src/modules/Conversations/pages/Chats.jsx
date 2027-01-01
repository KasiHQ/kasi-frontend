import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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
import { getAvatarInitials, getAvatarFirstLetter, getChatPreviewInfo } from '../../../utils/formatters';
import { AppSectionLabel, AppBadge, PillButton } from '../../../components/ui/AppUI';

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

const getLastMessageInfo = (conv) => getChatPreviewInfo(conv, 'No messages yet');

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
    isoString.endsWith('Z') || isoString.includes('+') || isoString.lastIndexOf('-') > 7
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
  const regex =
    /\[(Merchant|Customer|Kasi|Kasi AI|Agent)\]:\s*([\s\S]*?)(?=(?:\[(?:Merchant|Customer|Kasi|Kasi AI|Agent)\]:|$))/gi;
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
      sender: isDirectMerchant ? 'You' : isAi ? 'Kasi AI' : defaultCustomerName || 'Customer',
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
      sender: isInvoice ? 'Kasi AI' : defaultCustomerName || 'Customer',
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

const getAvatarTheme = (name) => {
  if (!name) return { bg: 'bg-[#1A7A4A]', text: 'text-white' };
  const initial = getAvatarFirstLetter(name, 'B');
  if (initial === 'B') return { bg: 'bg-[#1A7A4A]', text: 'text-white' };
  if (initial === 'T') return { bg: 'bg-[#EC4899]', text: 'text-white' };
  if (initial === 'O') return { bg: 'bg-[#7A5AF8]', text: 'text-white' };

  const themes = [
    { bg: 'bg-[#1A7A4A]', text: 'text-white' },
    { bg: 'bg-[#EC4899]', text: 'text-white' },
    { bg: 'bg-[#7A5AF8]', text: 'text-white' },
    { bg: 'bg-[#175CD3]', text: 'text-white' },
    { bg: 'bg-[#B45309]', text: 'text-white' },
  ];
  return themes[initial.charCodeAt(0) % themes.length];
};

const getInitials = (name) => getAvatarInitials(name, 'C');

const timeAgo = (dateString) => {
  if (!dateString) return '';
  const cleanDateString =
    dateString.endsWith('Z') || dateString.includes('+') || dateString.lastIndexOf('-') > 7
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

const StatusBadge = ({ status }) => {
  const label =
    status === 'Requires Attention'
      ? 'Needs Attention'
      : status === 'Muted'
      ? 'Direct DM (Muted)'
      : status;
  return (
    <AppBadge status={status} dot>
      {label}
    </AppBadge>
  );
};

const getPlatformBadge = (platform) => {
  const cleanPlatform = (platform || '').toLowerCase();
  if (cleanPlatform === 'whatsapp' || cleanPlatform === 'whatsapp_meta') {
    return {
      label: 'WhatsApp',
      icon: <SiWhatsapp size={11} className="text-[#25D366] shrink-0" />,
    };
  }
  if (cleanPlatform === 'telegram') {
    return {
      label: 'Telegram',
      icon: <SiTelegram size={11} className="text-[#229ED9] shrink-0" />,
    };
  }
  if (cleanPlatform === 'instagram') {
    return {
      label: 'Instagram',
      icon: <SiInstagram size={11} className="text-[#E1306C] shrink-0" />,
    };
  }
  if (cleanPlatform === 'facebook') {
    return {
      label: 'Messenger',
      icon: <SiFacebook size={11} className="text-[#1877F2] shrink-0" />,
    };
  }
  return {
    label: platform || 'Web',
    icon: null,
  };
};

/* Inherits currentColor from parent bubble so both Light (#FFFFFF on #1A7A4A) and Dark (#10130f on #4cc38a) pass WCAG AA */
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
      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold opacity-95" title="Read by customer">
        <Checks size={13} weight="bold" />
        <span>Read</span>
      </span>
    );
  }
  if (status === 'delivered') {
    return (
      <span
        className="inline-flex items-center gap-0.5 text-[10px] opacity-85"
        title="Delivered to customer's device"
      >
        <Checks size={13} weight="bold" />
        <span>Delivered</span>
      </span>
    );
  }
  if (status === 'sent') {
    return (
      <span
        className="inline-flex items-center gap-0.5 text-[10px] opacity-80"
        title="Sent via messaging channel"
      >
        <Check size={12} weight="bold" />
        <span>Sent</span>
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <span
        className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.2 rounded bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)]"
        title={error || 'Message failed to deliver'}
      >
        <AlertTriangle size={11} weight="fill" />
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
  const [activeFilter, setActiveFilter] = useState(() => searchParams.get('status') || 'All');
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
      prefillValue !== undefined ? prefillValue : selectedConversation?.vendor_instructions || '';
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
            className="rounded-xl max-h-72 max-w-full object-contain border border-black/10 shadow-xs group-hover:opacity-95 transition-opacity bg-white/10"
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
    if (
      low.includes('maps.google.') ||
      low.includes('google.com/maps') ||
      low.includes('goo.gl/maps') ||
      low.includes('maps.app.goo.gl')
    ) {
      return 'Open in Maps';
    }
    if (low.includes('/api/public/invoices/') || low.split('?')[0].endsWith('.pdf')) {
      return 'View Invoice';
    }
    return 'Open Link';
  };

  const renderFormattedText = (content, isOutgoing) => {
    if (!content) return null;
    const cleanedContent = isOutgoing
      ? content
          .replace(
            /^[ \t]*(?:💳|🗺️|🔗|📄)?[ \t]*\*?(?:Pay here|Pay Securely Online|Payment Link|Google Maps(?: Pin)?|Store Map|View Order|View PDF Invoice)\*?[ \t:👇👆]*$/gim,
            ''
          )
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
                className="mt-1.5 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--card)] text-[var(--text)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)] border border-[var(--border)] font-semibold text-xs transition-colors no-underline"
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
              className="underline font-semibold break-all transition-colors text-[var(--primary)] hover:opacity-85"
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
            <strong key={j} className="font-semibold">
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
        className={`w-full md:w-[340px] shrink-0 border-r border-[var(--border)] bg-[var(--card)] h-full flex flex-col overflow-hidden ${
          selectedConversation ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Top search */}
        <div className="p-3.5 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={15} />
            <input
              type="text"
              placeholder="Search customers, phone, or messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-9 pl-9 pr-3 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg text-xs outline-none text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] transition-colors"
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide px-3.5 pb-2.5 border-b border-[var(--border)] shrink-0 select-none">
          {filters.map((f) => {
            const active = activeFilter === f.label;
            return (
              <button
                key={f.label}
                onClick={() => setActiveFilter(f.label)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors outline-none cursor-pointer border ${
                  active
                    ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)] border-[var(--nav-active-border)]'
                    : 'bg-transparent text-[var(--text-muted)] border-transparent hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
                }`}
              >
                <span>{f.short || f.label}</span>
                {f.count > 0 && (
                  <span
                    className={`text-[10px] font-mono font-semibold ml-0.5 px-1.5 py-0.2 rounded ${
                      active
                        ? 'bg-white/15 text-current'
                        : 'bg-[var(--surface-muted)] text-[var(--text-muted)]'
                    }`}
                  >
                    {f.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {loading ? (
            <div className="p-8 text-center text-[var(--text-muted)] text-xs font-medium">
              Loading conversations...
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare size={28} className="mx-auto text-[var(--text-muted)] opacity-50 mb-2.5" />
              <p className="text-sm font-semibold text-[var(--text)] mb-1">No conversations</p>
              <p className="text-xs text-[var(--text-muted)]">
                Conversations will appear here when customers message you
              </p>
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
                  className={`py-3.5 px-4 cursor-pointer transition-colors flex gap-3 relative border-b border-[var(--border)] border-r-[3px] select-none ${
                    isSelected
                      ? 'bg-[var(--primary-soft)] border-r-[var(--primary)]'
                      : 'hover:bg-[var(--surface-subtle)] border-r-transparent'
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-9 h-9 rounded-full ${avatarTheme.bg} ${avatarTheme.text} flex items-center justify-center font-bold text-xs shrink-0 relative`}
                  >
                    {getInitials(conv.customer_name)}
                    {msgInfo.isCustomer && conv.status !== 'Delivered' && (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--accent)] border-2 border-[var(--card)]" />
                    )}
                  </div>

                  {/* Content details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <p
                          className={`text-xs truncate text-[var(--text)] ${
                            msgInfo.isCustomer ? 'font-bold' : 'font-semibold'
                          }`}
                        >
                          {conv.customer_name || conv.customer_phone || 'Unknown Customer'}
                        </p>
                        {msgInfo.isCustomer && conv.status !== 'Delivered' && (
                          <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-semibold bg-[var(--accent)] text-[var(--on-accent)] border border-[var(--accent-border)] shrink-0">
                            Reply
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)] whitespace-nowrap shrink-0">
                        {timeAgo(conv.last_message_at)}
                      </span>
                    </div>

                    <p
                      className={`text-xs truncate mt-0.5 flex items-center gap-1 ${
                        msgInfo.isCustomer ? 'font-medium text-[var(--text)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {msgInfo.deliveryStatus === 'failed' && (
                        <AlertTriangle size={12} weight="fill" className="text-[var(--badge-danger-text)] shrink-0" />
                      )}
                      <span className="truncate">{msgInfo.snippet}</span>
                    </p>

                    {/* Status & Platform Tags */}
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <StatusBadge status={conv.status} />
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-secondary)]">
                        {pb.icon} {pb.label}
                      </span>
                    </div>

                    {/* Attention alert panel inside list item */}
                    {conv.status === 'Requires Attention' && (conv.attention_reason || conv.ai_summary) && (
                      <div className="mt-2 py-1.5 px-2.5 bg-[var(--badge-warning-bg)] border border-[var(--badge-warning-dot)]/30 rounded-lg overflow-hidden">
                        <p className="text-[11px] text-[var(--badge-warning-text)] leading-normal font-medium line-clamp-2 break-words flex items-start gap-1.5">
                          <AlertTriangle size={12} className="shrink-0 mt-0.5" />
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
        className={`flex-1 bg-[var(--bg)] h-full overflow-hidden flex flex-col relative ${
          selectedConversation ? 'flex' : 'hidden md:flex'
        }`}
      >
        {!selectedConversation ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center px-6">
              <MessageSquare size={38} className="mx-auto text-[var(--text-muted)] opacity-45 mb-3" />
              <p className="text-[var(--text-muted)] text-xs font-medium">
                Select a conversation to view and reply in real time
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Header bar */}
            <div className="h-16 bg-[var(--card)] border-b border-[var(--border)] px-4 md:px-6 flex items-center justify-between shrink-0 select-none">
              <div className="flex items-center gap-2 md:gap-3 min-w-0">
                <button
                  onClick={() => setSelectedConversation(null)}
                  className="md:hidden p-2 -ml-2 text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] rounded-lg transition-colors cursor-pointer mr-1"
                  title="Back to conversations"
                >
                  <ArrowLeft size={18} />
                </button>

                <div
                  className={`w-9 h-9 rounded-full ${
                    getAvatarTheme(selectedConversation.customer_name).bg
                  } text-white flex items-center justify-center font-bold text-xs shrink-0`}
                >
                  {getInitials(selectedConversation.customer_name)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-semibold text-[var(--text)] text-sm sm:text-base leading-tight truncate tracking-[-0.02em]">
                    {selectedConversation.customer_name || 'Unknown Customer'}
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5 mt-0.5 truncate">
                    <Phone size={11} />
                    <span className="font-mono">{selectedConversation.customer_phone || ''}</span>
                    <span className="opacity-50">•</span>
                    <span className="text-[var(--primary)] font-semibold">Live DM</span>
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
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                    selectedConversation.status === 'Muted'
                      ? 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border-[var(--badge-warning-dot)]/35'
                      : 'bg-[var(--card)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-muted)]'
                  }`}
                  title={
                    selectedConversation.status === 'Muted'
                      ? 'Resume Kasi AI auto-replies'
                      : 'Mute Kasi AI so you can DM this customer directly'
                  }
                >
                  {selectedConversation.status === 'Muted' ? (
                    <>
                      <PiSpeakerSimpleHigh size={14} className="shrink-0" />
                      <span className="hidden sm:inline">Unmute Kasi</span>
                    </>
                  ) : (
                    <>
                      <PiSpeakerSimpleSlash size={14} className="text-[var(--text-muted)] shrink-0" />
                      <span className="hidden sm:inline">Mute Kasi</span>
                    </>
                  )}
                </button>

                {/* Delete Chat Button */}
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[var(--card)] hover:bg-[var(--badge-danger-bg)] text-[var(--text)] hover:text-[var(--badge-danger-text)] border border-[var(--border)] rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  title="Delete chat conversation"
                >
                  <PiTrash size={14} className="shrink-0" />
                  <span className="hidden sm:inline">Delete</span>
                </button>

                {/* Order History Toggle */}
                <button
                  onClick={() => setHistoryOpen(!historyOpen)}
                  className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 border rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    historyOpen
                      ? 'bg-[var(--primary)] text-[var(--on-primary)] border-[var(--primary)]'
                      : 'bg-[var(--card)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-muted)]'
                  }`}
                  title="Toggle order history"
                >
                  <PiReceipt size={14} className="shrink-0" />
                  <span className="hidden lg:inline">Order History</span>
                </button>

                <div className="hidden sm:flex items-center gap-1.5">
                  <StatusBadge status={selectedConversation.status} />
                  {(() => {
                    const pb = getPlatformBadge(selectedConversation.platform);
                    return (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--text-secondary)]">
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
                <div className="bg-[var(--highlight-bg)] text-[var(--highlight-text)] border border-[var(--highlight-border)] rounded-xl py-3 px-4 mx-6 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PiSpeakerSimpleSlash size={17} className="text-[var(--highlight-accent)] shrink-0" />
                    <p className="text-xs leading-relaxed">
                      <strong className="font-semibold">Direct DM Mode:</strong> Kasi AI is paused for this customer.
                      You can chat directly below and incoming replies will appear live.
                    </p>
                  </div>
                  <button
                    onClick={() => handleStatusUpdate(selectedConversation.id, 'In Progress')}
                    className="px-3 py-1.5 bg-[var(--accent)] text-[var(--on-accent)] rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-opacity hover:opacity-90"
                  >
                    Resume Kasi
                  </button>
                </div>
              )}

              {/* Active AI Instructions card */}
              {selectedConversation.vendor_instructions && (
                <div className="bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl py-3.5 px-5 mx-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-mono-labels text-[10px] font-medium text-[var(--primary)] flex items-center gap-1.5 uppercase tracking-[0.06em]">
                        <Sparkles size={12} /> Active Instruction for Kasi
                      </p>
                      <p className="text-xs text-[var(--text)] mt-1 italic font-medium leading-relaxed">
                        &ldquo;{selectedConversation.vendor_instructions}&rdquo;
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <PillButton
                        variant="outline"
                        size="xs"
                        onClick={() => openInstructionModal(selectedConversation.vendor_instructions)}
                      >
                        Edit
                      </PillButton>
                      <PillButton
                        variant="dangerSoft"
                        size="xs"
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
                        title="Clear Active Instruction"
                      >
                        Clear
                      </PillButton>
                    </div>
                  </div>
                </div>
              )}

              {/* Kasi Needs Help card */}
              {selectedConversation.status === 'Requires Attention' && (
                <div className="bg-[var(--badge-warning-bg)] border border-[var(--badge-warning-dot)]/35 rounded-xl py-3.5 px-5 mx-6 overflow-hidden">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <AlertTriangle size={15} className="text-[var(--badge-warning-text)] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--badge-warning-text)]">Kasi needs your help</p>
                        <p className="text-xs text-[var(--text)] mt-1 leading-relaxed break-words">
                          {selectedConversation.attention_reason ||
                            formatTwoSentenceSummary(selectedConversation.ai_summary) ||
                            'This conversation requires manual review.'}
                        </p>
                      </div>
                    </div>
                    <PillButton variant="primary" size="xs" onClick={() => openInstructionModal('')}>
                      Instruct Kasi
                    </PillButton>
                  </div>
                </div>
              )}

              {/* Interactive Social DM Stream */}
              <div className="px-4 sm:px-6 space-y-2.5">
                {activeThreadMessages.length === 0 ? (
                  <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 text-center text-[var(--text-muted)] text-xs">
                    No messages in this thread yet. Send a message below to start chatting.
                  </div>
                ) : (
                  activeThreadMessages.map((msg, idx) => {
                    const isDirectMerchant = msg.senderType === 'merchant';
                    const isAi = msg.senderType === 'ai';
                    const isOutgoing = msg.isMerchant;
                    const bubbleClasses = isDirectMerchant
                      ? 'bg-[var(--bubble-merchant-bg)] text-[var(--bubble-merchant-text)] border border-[var(--primary)]/40 rounded-br-xs'
                      : isAi
                      ? 'bg-[var(--bubble-ai-bg)] text-[var(--bubble-ai-text)] rounded-br-xs'
                      : 'bg-[var(--bubble-customer-bg)] text-[var(--bubble-customer-text)] border border-[var(--border)] rounded-bl-xs';

                    const timeLabel = formatMessageTime(msg.createdAt);

                    return (
                      <div
                        key={msg.key || idx}
                        className={`flex flex-col ${isOutgoing ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[84%] sm:max-w-[76%] rounded-xl px-3.5 py-2.5 shadow-[0_1px_2px_rgba(11,15,12,0.04)] text-xs sm:text-[13px] leading-relaxed ${bubbleClasses}`}
                        >
                          {/* Sender Header */}
                          <div className="flex items-center justify-between gap-3 text-[10px] font-semibold mb-1 opacity-85">
                            <span className="inline-flex items-center gap-1">
                              {isAi && <Sparkles size={10} weight="fill" />}
                              {isDirectMerchant ? 'You (Direct DM)' : msg.sender}
                            </span>
                          </div>

                          {/* Structured Media Attachments */}
                          {Array.isArray(msg.mediaItems) && msg.mediaItems.length > 0 && (
                            <div className="space-y-2">
                              {msg.mediaItems.map((mi, mIdx) =>
                                renderMediaCard(mi, `${msg.key || idx}-media-${mIdx}`)
                              )}
                            </div>
                          )}

                          {/* Text Body */}
                          {msg.content && (
                            <div className="whitespace-pre-wrap break-words leading-relaxed">
                              {renderFormattedText(msg.content, isOutgoing)}
                            </div>
                          )}

                          {/* Timestamp + Live Delivery Status Ticks (WCAG AA compliant via inherited color) */}
                          {(timeLabel || (isOutgoing && msg.deliveryStatus)) && (
                            <div
                              className={`mt-1.5 flex items-center justify-end gap-2 text-[10px] select-none ${
                                isOutgoing ? 'opacity-80' : 'text-[var(--text-muted)]'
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

                        {/* Explicit Failure Banner + 1-Click Retry */}
                        {isOutgoing && msg.deliveryStatus === 'failed' && (
                          <div className="mt-1 max-w-[84%] sm:max-w-[76%] flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--badge-danger-bg)] border border-[var(--badge-danger-dot)]/30 text-[var(--badge-danger-text)] text-[11px] font-medium">
                            <AlertTriangle size={13} className="shrink-0" />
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
                                className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold shrink-0 cursor-pointer"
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
            <div className="absolute bottom-0 left-0 right-0 bg-[var(--card)] border-t border-[var(--border)] p-3 md:p-4 flex flex-col gap-2 shrink-0 z-20">
              {/* Image Preview Attachment Badge */}
              {selectedImagePreview && (
                <div className="relative inline-flex items-center gap-3 p-2 bg-[var(--primary-soft)] border border-[var(--primary-soft-border)] rounded-xl mb-1 self-start">
                  <img
                    src={selectedImagePreview}
                    alt="Preview"
                    className="w-11 h-11 object-cover rounded-lg border border-[var(--primary-soft-border)]"
                  />
                  <div className="text-xs text-[var(--text)] pr-5">
                    <p className="font-semibold truncate max-w-[180px]">
                      {selectedImageFile?.name || 'Image attached'}
                    </p>
                    <p className="text-[11px] text-[var(--primary)]">Ready to send</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearImage}
                    className="absolute -top-1.5 -right-1.5 p-1 bg-[var(--ink-btn)] text-[var(--on-ink-btn)] rounded-full shadow cursor-pointer transition-opacity hover:opacity-90"
                    title="Remove attachment"
                  >
                    <X size={11} />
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
                  className={`h-10 w-10 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 ${
                    selectedImageFile
                      ? 'bg-[var(--primary-soft)] border-[var(--primary-soft-border)] text-[var(--primary)]'
                      : 'bg-[var(--surface-subtle)] border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text)]'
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
                  className="flex-1 h-10 px-3.5 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg text-xs md:text-sm outline-none text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] transition-colors"
                />

                <PillButton
                  type="submit"
                  variant="primary"
                  className="h-10 px-4"
                  disabled={(!directMessageText.trim() && !selectedImageFile) || sendingDirectMessage}
                >
                  {sendingDirectMessage ? (
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send size={14} />
                      Send
                    </>
                  )}
                </PillButton>
              </form>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateSummary}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary-soft-border)] rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Sparkles size={13} />
                    <span>AI Summary</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openInstructionModal()}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--surface-subtle)] text-[var(--text)] border border-[var(--border)] rounded-lg text-xs font-semibold hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  >
                    <MessageSquare size={13} />
                    <span>Instruct Kasi</span>
                  </button>
                </div>

                {selectedConversation.status === 'Requires Attention' && (
                  <button
                    type="button"
                    onClick={() => handleStatusUpdate(selectedConversation.id, 'In Progress')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)] border border-[var(--badge-warning-dot)]/35 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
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
        <div className="w-80 shrink-0 border-l border-[var(--border)] bg-[var(--card)] h-full flex flex-col overflow-hidden select-none">
          <div className="h-16 border-b border-[var(--border)] px-4 flex items-center justify-between shrink-0">
            <AppSectionLabel>Order History</AppSectionLabel>
            <button
              onClick={() => setHistoryOpen(false)}
              className="w-7 h-7 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer transition-colors"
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
                  <div className="bg-[var(--surface-subtle)] p-3.5 rounded-xl border border-[var(--border)]">
                    <AppSectionLabel className="block">Customer Profile</AppSectionLabel>
                    <p className="text-xs font-semibold text-[var(--text)] mt-1">
                      {selectedConversation.customer_name || 'Walk-in Customer'}
                    </p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                      {selectedConversation.customer_phone || 'No Phone'}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      Total Invoices: <strong className="text-[var(--text)]">{customerInvoices.length}</strong>
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <AppSectionLabel className="block">Deals &amp; Invoices</AppSectionLabel>
                    {customerInvoices.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 hover:border-[var(--border-strong)] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-semibold text-[var(--text)]">
                            #{item.reference}
                          </span>
                          <AppBadge status={item.status} />
                        </div>

                        <div className="mt-2 text-[11px] text-[var(--text-muted)]">
                          Issued:{' '}
                          {new Date(item.date_issued || item.created_at || Date.now()).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>

                        {item.rider_name && (
                          <div className="mt-1.5 text-[10px] bg-[var(--badge-info-bg)] text-[var(--badge-info-text)] px-2 py-0.5 rounded truncate font-semibold">
                            Rider: {item.rider_name} {item.rider_phone ? `(${item.rider_phone})` : ''}
                          </div>
                        )}

                        {item.items && item.items.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-[var(--border)] space-y-1">
                            {item.items.map((it, iIdx) => (
                              <div
                                key={iIdx}
                                className="flex justify-between items-center text-[11px] text-[var(--text-muted)]"
                              >
                                <span className="truncate mr-2 font-medium text-[var(--text)]">{it.description}</span>
                                <span className="shrink-0 font-mono font-semibold">×{it.quantity}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-2 pt-2 border-t border-[var(--border)] flex items-center justify-between text-xs font-semibold text-[var(--text)] tabular-nums">
                          <span className="text-[var(--text-muted)]">Amount</span>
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
      {lightboxImage &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setLightboxImage(null)}
            className="kasi-portal fixed inset-0 z-[120] flex flex-col items-center justify-center p-4 bg-black/85 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full flex flex-col items-center"
            >
              <div className="w-full flex items-center justify-between text-white mb-3 px-1">
                <span className="text-sm font-semibold truncate">{lightboxImage.caption || 'Photo'}</span>
                <div className="flex items-center gap-2.5">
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
                    <X size={16} />
                  </button>
                </div>
              </div>
              <img
                src={lightboxImage.url}
                alt={lightboxImage.caption || 'Attachment'}
                className="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl bg-black/40"
              />
            </div>
          </div>,
          document.body
        )}

      {/* AI Summary Modal (Portalled, no decorative header icon circle) */}
      {summaryModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="kasi-portal fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]">
            <div className="bg-[var(--card)] text-[var(--text)] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.22)] w-full max-w-xl overflow-hidden border border-[var(--border)]">
              <div className="px-6 py-4 border-b border-[var(--border)] flex items-start justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                    AI Conversation Summary
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">Key context distilled into two sentences</p>
                </div>
                <button
                  onClick={() => setSummaryModalOpen(false)}
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-6 max-h-[60vh] overflow-y-auto">
                {generatingSummary ? (
                  <div className="flex flex-col items-center justify-center py-10">
                    <div className="w-7 h-7 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin mb-3" />
                    <p className="text-[var(--text-muted)] text-xs font-medium">Analyzing conversation history...</p>
                  </div>
                ) : (
                  <div className="p-4 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-xl text-[var(--text)] leading-relaxed text-xs sm:text-sm font-medium">
                    {formatTwoSentenceSummary(detailedSummary) || 'No detailed summary available.'}
                  </div>
                )}
              </div>
              <div className="px-6 py-3.5 bg-[var(--surface-subtle)] border-t border-[var(--border)] flex justify-end">
                <PillButton variant="outline" onClick={() => setSummaryModalOpen(false)}>
                  Close
                </PillButton>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Instruction Modal (Portalled, no decorative header icon circle) */}
      {instructionModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="kasi-portal fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]">
            <div className="bg-[var(--card)] text-[var(--text)] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.22)] w-full max-w-lg overflow-hidden border border-[var(--border)]">
              <div className="px-6 py-4 border-b border-[var(--border)] flex items-start justify-between">
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--text)] tracking-[-0.02em]">
                    Instruct Kasi
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Tell Kasi what to say or offer — Kasi replies immediately
                  </p>
                </div>
                <button
                  onClick={() => setInstructionModalOpen(false)}
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-6">
                <p className="text-xs text-[var(--text-muted)] mb-3 leading-relaxed">
                  Give Kasi a clear instruction for this customer. Kasi will apply it as top priority and send a reply
                  right away.
                </p>
                <textarea
                  autoFocus
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      (e.metaKey || e.ctrlKey) &&
                      e.key === 'Enter' &&
                      instructions.trim() &&
                      !savingInstructions
                    ) {
                      e.preventDefault();
                      handleSaveInstructions();
                    }
                  }}
                  placeholder="e.g., 'Tell them size 14 is in stock (2 left) and offer 10% off if they pay today' or 'Let them know same-day delivery to Lekki is available.'"
                  className="w-full h-32 p-3 bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg text-xs text-[var(--text)] placeholder-[var(--text-muted)] focus:bg-[var(--card)] focus:border-[var(--primary)] transition-colors resize-none outline-none"
                />
                <p className="text-[11px] text-[var(--text-muted)] mt-2">
                  Tip: Press Ctrl + Enter to send immediately.
                </p>
              </div>
              <div className="px-6 py-3.5 bg-[var(--surface-subtle)] border-t border-[var(--border)] flex gap-2.5 justify-end">
                <PillButton type="button" variant="outline" onClick={() => setInstructionModalOpen(false)}>
                  Cancel
                </PillButton>
                <PillButton
                  type="button"
                  variant="primary"
                  onClick={handleSaveInstructions}
                  disabled={savingInstructions || !instructions.trim()}
                >
                  {savingInstructions && (
                    <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  )}
                  {savingInstructions ? 'Instructing Kasi...' : 'Instruct & Reply Now'}
                </PillButton>
              </div>
            </div>
          </div>,
          document.body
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
