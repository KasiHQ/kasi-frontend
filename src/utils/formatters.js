export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return '₦0.00';
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Build avatar initials strictly from letters, ignoring @handles and bracketed text
 * such as "Taiwo (@taiwofunmilola06)", "[VIP] Adaeze Okafor", or "(IG) Bolaji".
 */
export const getAvatarInitials = (name, fallback = 'U') => {
  const raw = String(name || '').trim();
  if (!raw) return fallback;

  const stripped = raw
    .replace(/\([^)]*\)|\[[^\]]*\]|\{[^}]*\}|<[^>]*>/g, ' ')
    .replace(/@\S+/g, ' ');

  let words = stripped.match(/[A-Za-z\u00C0-\u024F]+/g) || [];
  if (words.length === 0) {
    // Fallback if the entire display string was inside brackets or a handle
    words = raw.replace(/@/g, ' ').match(/[A-Za-z\u00C0-\u024F]+/g) || [];
  }

  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return fallback;
};

export const getAvatarFirstLetter = (name, fallback = 'U') => {
  return getAvatarInitials(name, fallback).charAt(0) || fallback;
};

/**
 * Strip literal *asterisks* around amounts and bold tokens in single-line chat previews
 * (e.g. "*₦15,000*" -> "₦15,000", "**₦400**" -> "₦400", "*Total: ₦5,000*" -> "Total: ₦5,000").
 */
export const stripPreviewAsterisks = (text) => {
  if (!text) return '';
  return String(text)
    // Unwrap paired *...* or **...** spans (amounts, totals, bold phrases)
    .replace(/\*+([^*\n]+?)\*+/g, '$1')
    // Strip any stray/truncated asterisks directly adjacent to currency symbols or digits
    .replace(/\*+(?=\s*(?:₦|NGN|\$|£|€)?\s*\d)/gi, '')
    .replace(/(?<=\d)\*+/g, '');
};

/**
 * Replace raw transcript speaker tags in preview strings:
 *   [Customer]: -> ""
 *   [Merchant]: -> "You: "
 *   [Kasi AI]: / [Kasi]: -> "Kasi: "
 */
export const replaceChatSpeakerTags = (text) => {
  if (!text) return '';
  return stripPreviewAsterisks(
    String(text)
      .replace(/\[Customer\]\s*:?\s*/gi, '')
      .replace(/\[Merchant\]\s*:?\s*/gi, 'You: ')
      .replace(/\[(?:Kasi\s*AI|Kasi|Agent)\]\s*:?\s*/gi, 'Kasi: ')
  )
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Extract a clean single-line preview for a conversation thread with proper prefixes:
 *   Customer message -> "<text>"
 *   Merchant message -> "You: <text>"
 *   Kasi AI message  -> "Kasi: <text>"
 */
export const getChatPreviewInfo = (conv, emptyFallback = '') => {
  const structured = Array.isArray(conv?.messages) ? conv.messages : [];
  if (structured.length > 0) {
    const last = structured[structured.length - 1];
    const isCustomer = last.sender_type === 'customer' || last.role === 'user';
    const isMerchant = !isCustomer && last.sender_type === 'merchant';
    const isAi = !isCustomer && !isMerchant;
    const hasMedia = Array.isArray(last.media_urls) && last.media_urls.length > 0;

    let snippet = replaceChatSpeakerTags((last.content || '').trim());
    // Avoid double prefix if content already started with You: or Kasi:
    snippet = snippet.replace(/^(?:You|Kasi):\s*/i, '');

    if (!snippet && hasMedia) {
      snippet = last.media_urls[0]?.caption ? `Photo · ${last.media_urls[0].caption}` : 'Photo';
    } else if (hasMedia) {
      const withoutUrls = snippet.replace(/https?:\/\/[^\s]+/g, '').trim();
      snippet = withoutUrls || 'Photo';
    }

    if (snippet) {
      if (isMerchant) snippet = `You: ${snippet}`;
      else if (isAi) snippet = `Kasi: ${snippet}`;
    }

    return {
      snippet: snippet || conv?.customer_phone || emptyFallback,
      isCustomer,
      deliveryStatus: !isCustomer ? last.delivery_status : null,
    };
  }

  const summary = (conv?.ai_summary || '').trim();
  const phone = conv?.customer_phone || emptyFallback;
  if (!summary) {
    return { snippet: phone, isCustomer: false, deliveryStatus: null };
  }

  // Match all tagged turns even when multiple turns appear on the same line
  const turnRegex = /\[(Customer|Merchant|Kasi\s*AI|Kasi|Agent)\]\s*:?\s*([\s\S]*?)(?=\[(?:Customer|Merchant|Kasi\s*AI|Kasi|Agent)\]\s*:?|$)/gi;
  const turns = [];
  let match;
  while ((match = turnRegex.exec(summary)) !== null) {
    const role = (match[1] || '').trim().toLowerCase();
    const body = replaceChatSpeakerTags(match[2] || '').replace(/^(?:You|Kasi):\s*/i, '').trim();
    if (body) {
      turns.push({ role, body });
    }
  }

  if (turns.length > 0) {
    const lastTurn = turns[turns.length - 1];
    const isCustomer = lastTurn.role === 'customer';
    const isMerchant = lastTurn.role === 'merchant';
    const prefix = isCustomer ? '' : isMerchant ? 'You: ' : 'Kasi: ';
    return {
      snippet: `${prefix}${lastTurn.body}`,
      isCustomer,
      deliveryStatus: null,
    };
  }

  return {
    snippet: replaceChatSpeakerTags(summary) || phone,
    isCustomer: false,
    deliveryStatus: null,
  };
};
