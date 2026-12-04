import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0B0F0C] text-white text-xs px-3 py-2 rounded-xl shadow-lg border border-white/10">
        <p className="font-semibold text-[#DBF361]">{label}</p>
        <p className="tabular-nums mt-0.5">{`₦${payload[0].value.toLocaleString()}`}</p>
      </div>
    );
  }
  return null;
};

const ChartsSection = ({ cashflowData, invoiceData }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Cashflow Summary Chart */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <div className="flex justify-between items-center mb-6">
            <h3 className="font-display text-base font-semibold text-[#0B0F0C] tracking-[-0.02em]">Cashflow summary</h3>
            <span className="font-mono-labels text-[10px] text-[#4E5851] bg-[#ECEFE8] px-2.5 py-1 rounded-full uppercase tracking-wider">Last 6 Months</span>
        </div>
        <div className="h-64 w-full min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashflowData}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1A7A4A" stopOpacity={0.14}/>
                        <stop offset="95%" stopColor="#1A7A4A" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#E4E8DF" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#4E5851'}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#4E5851'}} tickFormatter={(value) => `₦${value/1000}K`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="value" stroke="#1A7A4A" strokeWidth={2.2} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Invoice by Amount Chart */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E4E8DF] shadow-[0_1px_2px_rgba(11,15,12,0.03)]">
        <div className="flex justify-between items-center mb-6">
            <h3 className="font-display text-base font-semibold text-[#0B0F0C] tracking-[-0.02em]">Invoice by Amount</h3>
            <span className="font-mono-labels text-[10px] text-[#4E5851] bg-[#ECEFE8] px-2.5 py-1 rounded-full uppercase tracking-wider">Last 6 Months</span>
        </div>
        <div className="h-64 w-full min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={invoiceData} barSize={40}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#E4E8DF" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#4E5851'}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#4E5851'}} tickFormatter={(value) => `₦${value/1000}K`} />
                    <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
                    <Bar dataKey="value" radius={[8, 8, 8, 8]}>
                        {invoiceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ChartsSection;
