import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle,
  Storefront,
  ShieldCheck,
  MapPin,
  SlidersHorizontal,
  NotePencil,
  Broadcast,
  ChatCircleDots,
  ShoppingBag,
  CurrencyDollar,
  Package,
} from '@phosphor-icons/react';
import { OrderCard } from './OrderCard';
import { PhaseTracker } from './PhaseTracker';
import { WebhookPulse } from './WebhookPulse';
import { JOURNEY_SCRIPT } from '../../../../content/journey-script';

const SAMPLE_PRODUCTS = [
  {
    name: 'Samosa',
    price: '₦100',
    floor: 'Fixed price',
    stock: '30 in stock',
    badge: 'Listed',
    tone: 'bg-[#EBF8EF] text-[#0D6E42]',
    img: '/images/categories/food-kitchens.jpg',
  },
  {
    name: 'Chocolate Fudge Cake',
    price: '₦275',
    floor: 'Floor ₦250',
    stock: '14 in stock',
    badge: 'Listed',
    tone: 'bg-[#DBF361] text-[#141C17]',
    img: '/images/categories/food-kitchens.jpg',
  },
  {
    name: 'Crispy Meat Pie',
    price: '₦450',
    floor: '5+ units: 10% off',
    stock: '22 in stock',
    badge: 'Listed',
    tone: 'bg-[#EBF8EF] text-[#0D6E42]',
    img: '/images/categories/skincare-beauty.jpg',
  },
];

const CHANNELS = [
  { name: 'WhatsApp Business', logo: '/logos/whatsapp.svg', detail: 'Cloud API & receipts' },
  { name: 'Instagram Direct', logo: '/logos/instagram.svg', detail: 'DMs & story replies' },
  { name: 'Facebook Messenger', logo: '/logos/messenger.svg', detail: 'Page inbox linked' },
  { name: 'Telegram Bot', logo: '/logos/telegram.svg', detail: 'Bot webhook active' },
];

export const VendorPanel = ({
  stageNumber = 1,
  isFull = true,
  className = '',
}) => {
  const script = JOURNEY_SCRIPT;

  let mode = 'catalog';
  if (!isFull) {
    if (stageNumber === 1) mode = 'connect';
    else if (stageNumber === 2) mode = 'catalog';
    else if (stageNumber === 3) mode = 'selling';
    else mode = 'fulfil';
  } else {
    if (stageNumber === 1) mode = 'inquiry';
    else if (stageNumber === 2) mode = 'catalog';
    else if (stageNumber === 3) mode = 'negotiate';
    else if (stageNumber === 4) mode = 'checkout';
    else if (stageNumber === 5) mode = 'paid';
    else mode = 'fulfil_complete';
  }

  const headerTitleByMode = {
    connect: 'Channels & Settlement',
    inquiry: 'Inbox · Gatekeeper',
    catalog: 'Products & Pricing Rules',
    negotiate: 'Price Floor & Terms',
    checkout: 'Checkout & Paystack Link',
    selling: 'Live Sales & Payment',
    paid: 'Orders & Fulfilment',
    fulfil: 'Orders & Fulfilment',
    fulfil_complete: 'Order Closed',
  };

  const activeNavKey =
    mode === 'inquiry' || mode === 'connect'
      ? 'chats'
      : mode === 'catalog' || mode === 'negotiate'
      ? 'store'
      : mode === 'checkout' || mode === 'selling'
      ? 'pay'
      : 'fulfil';

  const miniNav = [
    { id: 'chats', icon: ChatCircleDots },
    { id: 'store', icon: ShoppingBag },
    { id: 'pay', icon: CurrencyDollar },
    { id: 'fulfil', icon: Package },
  ];

  return (
    <div
      className={`w-full max-w-[545px] h-[412px] md:h-[438px] max-h-[calc(100svh-232px)] mx-auto rounded-[28px] p-[6px] bg-gradient-to-b from-[#FFFFFF] via-[#E5EAE0] to-[#C8D1C2] shadow-[0_30px_65px_-16px_rgba(11,15,12,0.24),0_12px_26px_-8px_rgba(11,15,12,0.12),inset_0_2px_2px_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(11,15,12,0.14)] ring-1 ring-[#141C17]/12 relative select-none flex flex-col overflow-hidden ${className}`}
    >
      {/* Inner Glass Desktop App Window */}
      <div className="w-full h-full rounded-[22px] bg-[#F4F6F1] ring-1 ring-black/[0.08] overflow-hidden flex flex-col">
        {/* Realistic Desktop Browser / App Chrome Bar */}
        <div className="h-9 px-3.5 bg-white border-b border-[#E4E8DF] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57] ring-1 ring-black/10" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E] ring-1 ring-black/10" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#28C840] ring-1 ring-black/10" />
          </div>

          <div className="px-3 py-0.5 rounded-md bg-[#F4F6F1] border border-[#E4E8DF] font-mono text-[10px] text-[#4E5851] truncate max-w-[230px]">
            {script.vendorName} · Kasi OS
          </div>

          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#CCF4E8] text-[#0B0F0C] font-mono text-[9.5px] font-semibold shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1A7A4A] animate-pulse" />
            Live
          </span>
        </div>

        {/* Workspace Shell: Mini Kasi Sidebar Rail + Active Module Surface */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Mini Authentic Kasi App Sidebar Rail */}
          <div className="hidden sm:flex w-12 bg-white border-r border-[#E4E8DF] flex-col items-center py-3 justify-between shrink-0">
            <div className="space-y-2.5 flex flex-col items-center">
              <img src="/kasi.png" alt="Kasi" className="w-5 h-5 rounded-md mb-1" />
              {miniNav.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeNavKey;
                return (
                  <div
                    key={item.id}
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                      active
                        ? 'bg-[#0B0F0C] text-[#DBF361] shadow-[0_4px_10px_rgba(11,15,12,0.22)]'
                        : 'text-[#4E5851] bg-transparent'
                    }`}
                  >
                    <Icon size={15} weight={active ? 'fill' : 'regular'} />
                  </div>
                );
              })}
            </div>
            <div className="w-7 h-7 rounded-full bg-[#0B0F0C] text-[#DBF361] font-display text-[10px] font-bold flex items-center justify-center">
              K
            </div>
          </div>

          {/* Active Stage Module Canvas */}
          <div className="flex-1 min-w-0 p-3.5 md:p-4 flex flex-col justify-between overflow-hidden">
            {/* Module Header */}
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-[#E4E8DF] shrink-0">
              <span className="font-display text-xs sm:text-[13px] font-semibold text-[#0B0F0C] truncate">
                {headerTitleByMode[mode]}
              </span>
              <span className="font-mono text-[9.5px] font-semibold text-[#1A7A4A] bg-white border border-[#E4E8DF] px-2 py-0.5 rounded-md shadow-2xs shrink-0">
                {script.vendorName}
              </span>
            </div>

            {/* Stage Body */}
            <div className="relative z-10 flex-1 min-h-0 overflow-hidden flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {mode === 'connect' && (
                  <motion.div
                    key="connect"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {CHANNELS.map((ch) => (
                        <div
                          key={ch.name}
                          className="rounded-xl bg-white border border-[#E4E8DF] shadow-[0_4px_12px_-4px_rgba(11,15,12,0.06)] p-2.5 flex items-start gap-2.5"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#F4F6F1] border border-[#E4E8DF] flex items-center justify-center p-1.5 shrink-0">
                            <img src={ch.logo} alt={ch.name} className="w-full h-full object-contain" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold text-[#141C17] truncate">
                                {ch.name}
                              </span>
                              <CheckCircle size={14} weight="fill" className="text-[#0D6E42] shrink-0" />
                            </div>
                            <span className="text-[10px] text-[#4E5851] block truncate mt-0.5">
                              {ch.detail}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl bg-gradient-to-r from-[#0B0F0C] to-[#17271E] text-white p-3 flex items-center justify-between gap-3 shadow-[0_10px_22px_-8px_rgba(11,15,12,0.35)]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center p-1.5">
                          <img src="/logos/paystack.svg" alt="Paystack" className="w-full h-full object-contain" />
                        </div>
                        <div>
                          <span className="text-xs font-semibold block">Bank Subaccount Settlement</span>
                          <span className="text-[10px] text-white/65 font-mono">
                            Paystack NIBSS account verified · Split active
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#DBF361] text-[#0B0F0C] font-mono text-[10px] font-bold shrink-0">
                        LINKED
                      </span>
                    </div>
                  </motion.div>
                )}

                {mode === 'inquiry' && (
                  <motion.div
                    key="inquiry"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2.5"
                  >
                    <div className="rounded-xl bg-gradient-to-r from-[#EBF8EF] to-white border border-[#0D6E42]/20 shadow-[0_6px_16px_-6px_rgba(13,110,66,0.14)] p-3 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#0D6E42] text-white shadow-sm flex items-center justify-center shrink-0">
                        <Broadcast size={16} weight="bold" />
                      </div>
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0D6E42]">
                          Inbound Webhook · Matched SKU
                        </span>
                        <p className="text-xs font-medium text-[#141C17] mt-0.5">
                          Product inquiry from <strong>{script.customer.name}</strong> matched against catalog item <strong>Samosa</strong>.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-white border border-[#E4E8DF] shadow-[0_6px_18px_-8px_rgba(11,15,12,0.08)] p-3 space-y-2">
                      <div className="flex items-center justify-between text-[10.5px] font-mono text-[#4E5851]">
                        <span>PRE-REPLY CHECKS</span>
                        <span className="text-[#0D6E42] font-bold">✓ VERIFIED</span>
                      </div>
                      {[
                        { label: 'Stock quantity', val: 'Samosa · 30 units' },
                        { label: 'Unit price', val: '₦100 (fixed)' },
                        { label: 'Fulfilment options', val: 'Jabi Pickup (₦0) / Road Delivery' },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-lg bg-[#F6F8F4] border border-[#E4E8DF] text-xs"
                        >
                          <span className="text-[#4E5851]">{row.label}</span>
                          <span className="font-mono text-[11px] font-semibold text-[#0B0F0C]">{row.val}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {mode === 'catalog' && (
                  <motion.div
                    key="catalog"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2"
                  >
                    <div className="space-y-1.5">
                      {SAMPLE_PRODUCTS.map((prod) => (
                        <div
                          key={prod.name}
                          className="rounded-xl bg-white border border-[#E4E8DF] shadow-[0_4px_12px_-6px_rgba(11,15,12,0.07)] p-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={prod.img}
                              alt={prod.name}
                              className="w-9 h-9 rounded-lg object-cover border border-[#E4E8DF] shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="text-xs font-semibold text-[#0B0F0C] block truncate">
                                {prod.name}
                              </span>
                              <span className="text-[10px] font-mono text-[#4E5851]">
                                {prod.stock} · {prod.floor}
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="font-mono font-bold text-xs sm:text-sm text-[#0B0F0C] block">
                              {prod.price}
                            </span>
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold ${prod.tone}`}>
                              {prod.badge}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl bg-white border border-[#E4E8DF] shadow-2xs px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-[#0B0F0C]/85 font-medium truncate">
                        <MapPin size={14} weight="fill" className="text-[#1A7A4A] shrink-0" />
                        <span className="truncate">Jabi Store Pickup (₦0) + Road Distance Rate</span>
                      </span>
                      <span className="font-mono text-[10px] font-semibold text-[#1A7A4A] shrink-0">
                        Saved ✓
                      </span>
                    </div>
                  </motion.div>
                )}

                {mode === 'negotiate' && (
                  <motion.div
                    key="negotiate"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2.5"
                  >
                    <div className="rounded-2xl bg-white border border-[#E4E8DF] shadow-[0_10px_24px_-10px_rgba(11,15,12,0.10)] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B0F0C]">
                          <SlidersHorizontal size={15} weight="bold" className="text-[#1A7A4A]" />
                          Price Guardrail Lock
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EBF8EF] text-[#0D6E42] font-mono text-[10px] font-semibold">
                          Confirmed ✓
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-[#F6F8F4] border border-[#E4E8DF] space-y-2">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="text-[#4E5851] font-medium">{script.product.itemDisplay}</span>
                          <span className="text-[#0D6E42] font-bold">Agreed: {script.product.agreedPrice}</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#E4E8DF] overflow-hidden">
                          <motion.div
                            initial={{ width: '35%' }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 0.55, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-[#1A7A4A] to-[#25D366] rounded-full"
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-mono text-[#4E5851]">
                          <span>Fulfilment: Store pickup · Jabi</span>
                          <span>Delivery: ₦0</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <span className="text-[#4E5851] font-medium">Cart status</span>
                        <span className="font-mono text-[10.5px] font-bold text-[#0B0F0C] bg-[#DBF361] px-2.5 py-0.5 rounded-full shadow-2xs">
                          checkout_pending →
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {(mode === 'checkout' || mode === 'selling') && (
                  <motion.div
                    key="selling"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2"
                  >
                    <div className="rounded-xl bg-white border border-[#E4E8DF] shadow-2xs px-3.5 py-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <NotePencil size={15} weight="bold" className="text-[#1A7A4A] shrink-0" />
                        <span className="text-xs font-medium text-[#0B0F0C] truncate">
                          Summary: {script.customer.name} · {script.product.itemDisplay} · Jabi Pickup
                        </span>
                      </div>
                      <span className="font-mono text-[10px] font-bold text-[#1A7A4A] bg-[#EBF8EF] px-2 py-0.5 rounded shrink-0">
                        {mode === 'selling' ? 'PAID' : 'INVOICED'}
                      </span>
                    </div>

                    <WebhookPulse active={mode === 'selling'} />

                    <OrderCard
                      orderId={script.orderId}
                      customerName={script.customer.name}
                      location={script.customer.locationName}
                      item={script.product.itemDisplay}
                      amount={script.product.totalPrice}
                      isPaid={mode === 'selling'}
                      status={mode === 'selling' ? 'Paid' : 'Invoice Sent'}
                    />
                  </motion.div>
                )}

                {(mode === 'paid' || mode === 'fulfil' || mode === 'fulfil_complete') && (
                  <motion.div
                    key={mode}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2"
                  >
                    {mode === 'paid' && <WebhookPulse active={true} />}

                    <OrderCard
                      orderId={script.orderId}
                      customerName={script.customer.name}
                      location={script.customer.locationName}
                      item={script.product.itemDisplay}
                      amount={script.product.totalPrice}
                      isPaid={true}
                      status={
                        mode === 'fulfil_complete'
                          ? 'Picked up'
                          : mode === 'fulfil'
                          ? 'Prepared'
                          : 'Paid'
                      }
                    />

                    <PhaseTracker
                      activePhase={
                        mode === 'fulfil_complete'
                          ? 'Picked up'
                          : mode === 'fulfil'
                          ? 'Prepared'
                          : 'Paid'
                      }
                    />

                    <div className="rounded-xl bg-gradient-to-r from-[#0B0F0C] to-[#17271E] text-white px-3.5 py-2 flex items-center justify-between text-[11px] shadow-[0_6px_16px_-6px_rgba(11,15,12,0.3)]">
                      <span className="inline-flex items-center gap-1.5 text-white/90 truncate">
                        <ShieldCheck size={14} weight="fill" className="text-[#DBF361] shrink-0" />
                        {mode === 'fulfil_complete'
                          ? 'Order closed · Buyer history saved to CRM'
                          : 'WhatsApp status update dispatched to buyer'}
                      </span>
                      <span className="font-mono text-[10px] text-[#DBF361] font-semibold shrink-0 ml-2">
                        Sent ✓
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
