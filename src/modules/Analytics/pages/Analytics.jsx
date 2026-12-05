import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import { TrendUp as TrendingUp, CurrencyDollar as DollarSign, Target, Pulse as Activity, Crown, Medal as Award, ChatText as MessageSquare, Users, ArrowUpRight } from '@phosphor-icons/react';
import { getAnalyticsData } from '../../../api/analytics';
import api from '../../../api/axios';
import { AnalyticsSkeleton } from '../../../components/ui/Skeleton';
import useNetwork from '../../../hooks/useNetwork';

const formatNaira = (amount) => {
  if (amount === undefined || amount === null) return '₦0';
  if (amount >= 1000000) return `₦${(amount / 1000000).toFixed(2)}M`;
  if (amount >= 1000) return `₦${(amount / 1000).toFixed(0)}k`;
  return `₦${Number(amount).toLocaleString()}`;
};

const Analytics = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [bestCustomers, setBestCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const isOnline = useNetwork();

  useEffect(() => {
    fetchData();
  }, [isOnline]);

  const fetchData = async () => {
    try {
      setLoading(true);
      if (!isOnline) return;
      const [analyticsRes, custRes] = await Promise.all([
        getAnalyticsData(),
        api.get('/api/invoices/customers').catch(() => ({ data: [] }))
      ]);

      if (analyticsRes && analyticsRes.status === 'success') {
        setData(analyticsRes.data);
      }

      const custData = custRes.data || [];
      // Sort customers by total spend / revenue descending
      const sorted = [...custData].sort((a, b) => (b.total_spent || 0) - (a.total_spent || 0)).slice(0, 3);
      setBestCustomers(sorted);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOnline) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-dark">Analytics</h1>
        <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl text-sm border border-yellow-200">
          Analytics are unavailable in Offline Mode.
        </div>
      </div>
    );
  }

  if (loading || !data) {
    return <AnalyticsSkeleton />;
  }

  const topCards = [
    { label: 'Total Revenue', value: formatNaira(data.total_agent_revenue), sublabel: 'This month', icon: DollarSign, color: 'text-primary' },
    { label: 'Net Profit', value: formatNaira(data.net_profit), sublabel: `${data.net_profit_margin}% avg. margin`, icon: TrendingUp, color: 'text-green-600' },
    { label: 'Avg. Deal Value', value: formatNaira(data.average_order_value), sublabel: 'Per transaction', icon: Target, color: 'text-blue-600' },
    { label: 'Conversion Rate', value: `${data.conversion_rate}%`, sublabel: 'DMs → purchases', icon: Activity, color: 'text-purple-600' },
  ];

  const platformSplit = data?.platform_split || [];
  const productMargins = data?.product_margins || [];
  const revenueByProduct = data?.revenue_by_product || [];

  return (
    <div className="p-0 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#0B0F0C] tracking-[-0.025em]">Analytics</h1>
        <p className="text-sm text-[#4E5851] mt-0.5">Auto-calculated from your cost price and sales data</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {topCards.map((card, i) => (
          <div key={i} className="bg-white rounded-3xl p-5 border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
            <p className="font-mono-labels text-[10px] font-medium text-[#4E5851] uppercase tracking-[0.06em] mb-1">{card.label}</p>
            <p className="font-display text-2xl font-semibold text-[#0B0F0C] tracking-[-0.03em] tabular-nums mb-1">{card.value}</p>
            <p className="text-xs text-[#4E5851]">{card.sublabel}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue by Product Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-semibold text-[#0B0F0C] tracking-[-0.02em]">Revenue by product (₦000s)</h3>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByProduct} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E8DF" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#4E5851', fontSize: 10 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#4E5851', fontSize: 11 }} />
                <Tooltip 
                  cursor={{ fill: '#F4F6F1' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E4E8DF', boxShadow: '0 8px 24px rgba(11,15,12,0.08)' }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={50}>
                  {revenueByProduct.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#0B0F0C' : '#1A7A4A'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Side Cards */}
        <div className="space-y-6">
          {/* Platform Split */}
          <div className="bg-white rounded-3xl p-6 border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
            <h3 className="font-display font-semibold text-[#0B0F0C] tracking-[-0.02em] mb-6">Platform split</h3>
            <div className="space-y-6">
              {platformSplit.map((p, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#2C352E]">{p.name}</span>
                    <span className="text-[#4E5851] tabular-nums">{p.value}%</span>
                  </div>
                  <div className="h-2 w-full bg-[#ECEFE8] rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${p.name === 'WhatsApp' ? 'bg-[#1A7A4A]' : 'bg-[#0B0F0C]'}`} 
                      style={{ width: `${p.value}%` }} 
                    />
                  </div>
                </div>
              ))}
              {platformSplit.length === 0 && <p className="text-xs text-[#4E5851] text-center py-4">No platform data available</p>}
            </div>
          </div>

          {/* Margins by Product */}
          <div className="bg-white rounded-3xl p-6 border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
            <h3 className="font-display font-semibold text-[#0B0F0C] tracking-[-0.02em] mb-6">Margins by product</h3>
            <div className="space-y-5">
              {productMargins.map((p, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm text-[#4E5851] truncate pr-4">{p.name}</span>
                  <span className="text-sm font-semibold text-[#1A7A4A] tabular-nums">{p.margin}</span>
                </div>
              ))}
              {productMargins.length === 0 && <p className="text-xs text-[#4E5851] text-center py-4">No product margins available</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Best Customers (Top Spenders) Leaderboard */}
      <div className="bg-white rounded-3xl p-6 border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-[#0B0F0C] text-base tracking-[-0.02em] flex items-center gap-2">
              <Crown className="text-[#1A7A4A]" size={18} />
              Best Customers & Top Spenders
            </h3>
            <p className="text-xs text-[#4E5851] mt-0.5">High value buyers ranked by lifetime purchase value</p>
          </div>
          <button 
            onClick={() => navigate('/customers')}
            className="text-xs font-semibold text-[#1A7A4A] hover:underline flex items-center gap-1 cursor-pointer"
          >
            View Customer Database
            <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {bestCustomers.length === 0 ? (
            <div className="col-span-full py-8 text-center text-xs text-[#4E5851]">
              No customer revenue records found yet.
            </div>
          ) : (
            bestCustomers.map((cust, idx) => {
              const ranks = [
                { bg: 'bg-[#E6F89C] text-[#0B0F0C] border-[#D4E68A]', icon: '👑 #1 Top Buyer' },
                { bg: 'bg-[#CCF4E8] text-[#0B0F0C] border-[#B2E8D8]', icon: '🥈 #2 Top Buyer' },
                { bg: 'bg-[#ECEFE8] text-[#0B0F0C] border-[#DCE2D6]', icon: '🥉 #3 Top Buyer' },
              ];
              const rankInfo = ranks[idx] || { bg: 'bg-[#ECEFE8] text-[#4E5851] border-[#E4E8DF]', icon: `#${idx + 1} Buyer` };

              return (
                <div key={cust.id || idx} className="bg-[#F4F6F1] border border-[#E4E8DF] rounded-2xl p-4 flex flex-col justify-between hover:border-[#CFD6C8] transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#0B0F0C] text-[#DBF361] flex items-center justify-center font-bold text-xs shrink-0">
                        {(cust.name || '?').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-[#0B0F0C] text-sm leading-tight truncate">{cust.name}</h4>
                        <p className="text-xs text-[#4E5851] mt-0.5 truncate">{cust.phone || cust.email || '—'}</p>
                      </div>
                    </div>
                    <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${rankInfo.bg}`}>
                      {rankInfo.icon}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E4E8DF] flex items-center justify-between">
                    <div>
                      <p className="font-mono-labels text-[10px] font-medium text-[#4E5851] uppercase tracking-wider">Lifetime Spend</p>
                      <p className="font-display text-base font-semibold text-[#0B0F0C] tabular-nums">₦{(cust.total_spent || 0).toLocaleString()}</p>
                    </div>
                    <button
                      onClick={() => navigate(`/chats?customer=${encodeURIComponent(cust.phone || cust.name)}`)}
                      className="px-3.5 py-1.5 bg-white border border-[#DCE2D6] hover:bg-[#0B0F0C] hover:text-white hover:border-[#0B0F0C] text-[#0B0F0C] rounded-full text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <MessageSquare size={12} />
                      Chat
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
