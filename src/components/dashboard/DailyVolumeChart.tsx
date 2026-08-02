import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { DailyVolume, Participant } from '../../types/chat';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Activity } from 'lucide-react';

interface DailyVolumeChartProps {
  dailyVolume: DailyVolume[];
  participants: Participant[];
}

const CustomTooltip: React.FC<any> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data: DailyVolume = payload[0].payload;
    return (
      <div className="border border-[#2F6D61] bg-[#14332D]/95 backdrop-blur-md p-4 min-w-[220px] shadow-2xl rounded-[2px]">
        <div className="text-xs uppercase tracking-[0.2em] opacity-60 border-b border-[#2F6D61]/50 pb-2 mb-2 font-archivo">
          {data.displayDate} ({data.date})
        </div>
        <div className="text-2xl font-lynda text-[#FBCBBC] mb-2">
          {data.count} <span className="text-xs font-archivo uppercase font-normal opacity-70">messages</span>
        </div>
        {data.isGapDay ? (
          <div className="text-[11px] uppercase tracking-wider text-[#FBCBBC]/80 bg-[#1E4941] p-1.5 border border-[#2F6D61] text-center font-archivo">
            ⚡ Silent / Gap Day
          </div>
        ) : (
          <div className="space-y-1 mt-3 text-xs font-archivo border-t border-[#2F6D61]/50 pt-2">
            {Object.entries(data.senders || {}).map(([sender, count]) => (
              <div key={sender} className="flex justify-between items-center opacity-85">
                <span className="uppercase tracking-wider">{sender}:</span>
                <span className="font-semibold text-[#FBCBBC]">{count} msgs</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  return null;
};

export const DailyVolumeChart: React.FC<DailyVolumeChartProps> = ({ dailyVolume, participants }) => {
  const [viewMode, setViewMode] = useState<'total' | 'split'>('total');

  return (
    <motion.section 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full border-b border-[#2F6D61] px-6 lg:px-24 py-16 bg-[#1E4941]"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs tracking-[0.25em] uppercase text-[#FBCBBC]/70 mb-2">
            <Activity className="w-4 h-4 text-[#FBCBBC]" />
            <span>DAILY COMMUNICATION FREQUENCY (2025 — PRESENT)</span>
          </div>
          <h2 className="font-lynda text-3xl md:text-5xl uppercase tracking-wide m-0 text-[#FBCBBC]">
            Daily Message Telemetry
          </h2>
          <p className="mt-2 font-archivo text-sm md:text-base opacity-75 max-w-xl font-light">
            Every recorded calendar day from August 2025 onwards mapped with precision. Observe communication rhythms, late-night surges, and silent pauses.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 border border-[#2F6D61] p-1 bg-[#14332D]">
          <button
            onClick={() => setViewMode('total')}
            className={`px-4 py-1.5 text-xs font-archivo tracking-wider uppercase transition-all duration-300 rounded-[2px] ${
              viewMode === 'total' ? 'bg-[#FBCBBC] text-[#1E4941] font-semibold' : 'text-[#FBCBBC] hover:bg-[#1E4941]'
            }`}
          >
            Total Volume
          </button>
          <button
            onClick={() => setViewMode('split')}
            className={`px-4 py-1.5 text-xs font-archivo tracking-wider uppercase transition-all duration-300 rounded-[2px] ${
              viewMode === 'split' ? 'bg-[#FBCBBC] text-[#1E4941] font-semibold' : 'text-[#FBCBBC] hover:bg-[#1E4941]'
            }`}
          >
            By Participant
          </button>
        </div>
      </div>

      {/* Chart Area */}
      <div className="w-full h-[420px] sm:h-[480px] border border-[#2F6D61] bg-[#14332D]/30 p-4 pt-8 rounded-[2px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={dailyVolume} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <defs>
              <linearGradient id="peachGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FBCBBC" stopOpacity={0.65} />
                <stop offset="95%" stopColor="#FBCBBC" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#77A398" stopOpacity={0.65} />
                <stop offset="95%" stopColor="#77A398" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2F6D61" opacity={0.4} vertical={false} />
            <XAxis 
              dataKey="displayDate" 
              stroke="#FBCBBC" 
              opacity={0.7} 
              tick={{ fontSize: 11, fontFamily: 'Archivo', fill: '#FBCBBC' }} 
              tickLine={false}
              interval="preserveStartEnd"
              dy={10}
            />
            <YAxis 
              stroke="#FBCBBC" 
              opacity={0.7} 
              tick={{ fontSize: 11, fontFamily: 'Archivo', fill: '#FBCBBC' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />

            {viewMode === 'total' ? (
              <Area
                type="monotone"
                dataKey="count"
                stroke="#FBCBBC"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#peachGradient)"
                animationDuration={1500}
                animationEasing="ease-in-out"
              />
            ) : (
              participants.slice(0, 2).map((p, idx) => (
                <Area
                  key={p.name}
                  type="monotone"
                  dataKey={`senders.${p.name}`}
                  name={p.name}
                  stroke={idx === 0 ? "#FBCBBC" : "#77A398"}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill={idx === 0 ? "url(#peachGradient)" : "url(#emeraldGradient)"}
                  animationDuration={1500}
                  animationEasing="ease-in-out"
                  stackId="1"
                />
              ))
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Note */}
      <div className="mt-4 flex flex-wrap justify-between items-center text-xs opacity-60 font-archivo tracking-widest uppercase">
        <span>Showing {dailyVolume.length} recorded calendar days</span>
        <span>HOVER OVER POINTS FOR DAILY Breakdown & GAP METADATA</span>
      </div>
    </motion.section>
  );
};
