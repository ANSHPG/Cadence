import React from 'react';
import { motion } from 'framer-motion';
import type { MonthlyVolume, Participant } from '../../types/chat';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Calendar } from 'lucide-react';

interface MonthlyBreakdownProps {
  monthlyVolume: MonthlyVolume[];
  participants: Participant[];
}

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data: MonthlyVolume = payload[0].payload;
    return (
      <div className="border border-[#2F6D61] bg-[#14332D]/95 backdrop-blur-md p-4 min-w-[200px] shadow-2xl rounded-[2px]">
        <div className="text-xs uppercase tracking-[0.2em] opacity-60 border-b border-[#2F6D61]/50 pb-2 mb-2 font-archivo font-semibold">
          {data.monthName}
        </div>
        <div className="text-2xl font-lynda text-[#FBCBBC] mb-3">
          {data.count} <span className="text-xs font-archivo uppercase font-normal opacity-70">messages</span>
        </div>
        <div className="space-y-1 text-xs font-archivo border-t border-[#2F6D61]/50 pt-2">
          {Object.entries(data.senders || {}).map(([sender, count]) => (
            <div key={sender} className="flex justify-between items-center opacity-85">
              <span className="uppercase tracking-wider">{sender}:</span>
              <span className="font-semibold text-[#FBCBBC]">{count} msgs</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const MonthlyBreakdown: React.FC<MonthlyBreakdownProps> = ({ monthlyVolume, participants }) => {
  const totalMonths = monthlyVolume.length;
  const maxMonth = monthlyVolume.reduce((max, curr) => curr.count > max.count ? curr : max, monthlyVolume[0] || { monthName: 'N/A', count: 0 });
  const avgMonthly = totalMonths > 0 ? Math.round(monthlyVolume.reduce((acc, c) => acc + c.count, 0) / totalMonths) : 0;

  return (
    <motion.section 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full border-b border-[#2F6D61] px-6 lg:px-24 py-16 bg-[#14332D]/20"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs tracking-[0.25em] uppercase text-[#FBCBBC]/70 mb-2 font-archivo">
            <Calendar className="w-4 h-4 text-[#FBCBBC]" />
            <span>MACRO TRENDS · MONTHLY TELEMETRY</span>
          </div>
          <h2 className="font-lynda text-3xl md:text-5xl uppercase tracking-wide m-0 text-[#FBCBBC]">
            Monthly Evolution (2025–2026)
          </h2>
        </div>

        {/* Highlights Cards */}
        <div className="flex flex-wrap sm:flex-nowrap gap-4 w-full md:w-auto">
          <div className="px-5 py-3 border border-[#2F6D61] bg-[#1E4941]/80 rounded-[2px] flex-1 sm:min-w-[170px]">
            <div className="text-[10px] uppercase font-archivo tracking-[0.2em] opacity-60">Peak Month</div>
            <div className="text-xl font-lynda text-[#FBCBBC] mt-1 truncate">{maxMonth?.monthName || 'N/A'}</div>
            <div className="text-[11px] font-archivo opacity-70 mt-0.5">{maxMonth?.count || 0} msgs logged</div>
          </div>
          <div className="px-5 py-3 border border-[#2F6D61] bg-[#1E4941]/80 rounded-[2px] flex-1 sm:min-w-[150px]">
            <div className="text-[10px] uppercase font-archivo tracking-[0.2em] opacity-60">Monthly Average</div>
            <div className="text-xl font-lynda text-[#FBCBBC] mt-1">{avgMonthly.toLocaleString()}</div>
            <div className="text-[11px] font-archivo opacity-70 mt-0.5">messages / month</div>
          </div>
        </div>
      </div>

      {/* Bar Chart Area */}
      <div className="w-full h-[380px] sm:h-[440px] border border-[#2F6D61] bg-[#1E4941]/50 p-4 pt-8 rounded-[2px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyVolume} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2F6D61" opacity={0.4} vertical={false} />
            <XAxis 
              dataKey="displayMonth" 
              stroke="#FBCBBC" 
              opacity={0.7} 
              tick={{ fontSize: 11, fontFamily: 'Archivo', fill: '#FBCBBC' }} 
              tickLine={false}
              dy={10}
            />
            <YAxis 
              stroke="#FBCBBC" 
              opacity={0.7} 
              tick={{ fontSize: 11, fontFamily: 'Archivo', fill: '#FBCBBC' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#14332D', opacity: 0.6 }} />
            
            {participants.slice(0, 2).map((p, idx) => (
              <Bar 
                key={p.name}
                dataKey={`senders.${p.name}`}
                name={p.name}
                stackId="a"
                fill={idx === 0 ? '#FBCBBC' : '#77A398'}
                animationDuration={1500}
                animationEasing="ease-out"
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 flex justify-between items-center text-xs opacity-60 font-archivo tracking-wider uppercase">
        <span>Stacked contribution breakdown by sender per month</span>
        <span>2025–2026 CONVERSATION SPECTRUM</span>
      </div>
    </motion.section>
  );
};
