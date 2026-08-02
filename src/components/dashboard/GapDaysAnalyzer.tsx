import React from 'react';
import { motion } from 'framer-motion';
import type { GapPeriod, DailyVolume } from '../../types/chat';
import { Clock, Zap, ShieldCheck } from 'lucide-react';

interface GapDaysAnalyzerProps {
  gapPeriods: GapPeriod[];
  dailyVolume: DailyVolume[];
  activeDaysCount: number;
  gapDaysCount: number;
  timeframeLabel?: string;
}

export const GapDaysAnalyzer: React.FC<GapDaysAnalyzerProps> = ({ 
  gapPeriods, 
  dailyVolume, 
  activeDaysCount, 
  gapDaysCount,
  timeframeLabel = 'Selected Spectrum'
}) => {
  const totalDays = activeDaysCount + gapDaysCount;
  const consistencyRate = totalDays > 0 ? ((activeDaysCount / totalDays) * 100).toFixed(1) : '100';

  return (
    <motion.section 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full border-b border-[#2F6D61] px-6 lg:px-24 py-16 bg-[#1E4941]"
    >
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-10 gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs tracking-[0.25em] uppercase text-[#FBCBBC]/70 mb-2 font-archivo">
            <Clock className="w-4 h-4 text-[#FBCBBC]" />
            <span>INTERACTION INTERVAL & SILENCE METER</span>
            <span className="text-[#FBCBBC] opacity-40">|</span>
            <span className="text-white font-bold tracking-widest">{timeframeLabel}</span>
          </div>
          <h2 className="font-lynda text-3xl md:text-5xl uppercase tracking-wide m-0 text-[#FBCBBC]">
            Communication Gap Days
          </h2>
          <p className="mt-2 font-archivo text-sm md:text-base opacity-80 max-w-3xl font-light leading-relaxed">
            Measuring pauses between conversations within your <strong className="text-white font-medium">{timeframeLabel}</strong> filter option. Consistent messaging creates rhythm, while gap days reveal periods of resting bandwidth and independence.
          </p>
        </div>

        {/* Consistency Score & Spectrum Verification Badge */}
        <div className="flex items-center gap-4 px-6 py-4.5 border border-[#2F6D61] bg-[#14332D]/90 rounded-[2px] w-full lg:w-auto shadow-md">
          <div className="p-3.5 bg-[#FBCBBC] text-[#1E4941] rounded-full flex items-center justify-center">
            <Zap className="w-6 h-6 fill-current" />
          </div>
          <div>
            <div className="text-[11px] uppercase font-archivo tracking-[0.2em] opacity-70 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FBCBBC]" />
              <span>{timeframeLabel} Rate</span>
            </div>
            <div className="text-2xl font-lynda text-[#FBCBBC] mt-0.5">{consistencyRate}% Active</div>
            <div className="text-xs font-archivo text-white/80 mt-0.5 font-medium">
              <strong className="text-[#FBCBBC]">{activeDaysCount} active</strong> vs <strong className="text-[#FBCBBC]">{gapDaysCount} silent gap</strong> days
            </div>
          </div>
        </div>
      </div>

      {/* Visual Heatmap / Activity Calendar Strip */}
      <div className="w-full mb-12">
        <h3 className="font-archivo text-xs uppercase tracking-[0.2em] opacity-75 mb-3 flex flex-wrap items-center gap-2">
          <span>Calendar Day Matrix</span>
          <span className="opacity-50">/</span>
          <span className="text-[#FBCBBC]/80 font-bold">{timeframeLabel} Spectrum ({totalDays} Total Days Tracked)</span>
        </h3>
        <div className="w-full border border-[#2F6D61] bg-[#14332D]/50 p-5 rounded-[2px] shadow-inner">
          <div className="flex flex-wrap gap-1.5 justify-start">
            {dailyVolume.map((day) => (
              <div
                key={day.date}
                title={`${day.displayDate}: ${day.isGapDay ? 'Silent Gap Day (0 messages)' : `${day.count} messages`}`}
                className={`w-3.5 h-3.5 md:w-4 md:h-4 rounded-[2px] transition-all duration-300 transform hover:scale-125 hover:z-10 cursor-pointer ${
                  day.isGapDay 
                    ? 'bg-[#14332D] border border-[#2F6D61]/80 hover:border-[#FBCBBC]' 
                    : day.count > 100 
                      ? 'bg-[#FBCBBC] shadow-[0_0_8px_rgba(251,203,188,0.5)]' 
                      : day.count > 40 
                        ? 'bg-[#FBCBBC]/85' 
                        : 'bg-[#FBCBBC]/50'
                }`}
              />
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-between items-center text-xs opacity-75 font-archivo gap-4 pt-3.5 border-t border-[#2F6D61]/40">
            <div className="flex flex-wrap items-center gap-5">
              <span className="flex items-center gap-2">
                <span className="inline-block w-3.5 h-3.5 bg-[#14332D] border border-[#2F6D61]" />
                <span className="font-medium">Gap Day ({gapDaysCount} days in spectrum)</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="inline-block w-3.5 h-3.5 bg-[#FBCBBC]/50" />
                <span>Moderate Activity</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="inline-block w-3.5 h-3.5 bg-[#FBCBBC]" />
                <span>High Intensity (100+ msgs)</span>
              </span>
            </div>
            <span className="uppercase tracking-wider font-bold text-[#FBCBBC]/90">Hover squares for specific calendar telemetry</span>
          </div>
        </div>
      </div>

      {/* Longest Silence / Gap Periods Table */}
      <div>
        <h3 className="font-archivo text-xs uppercase tracking-[0.2em] opacity-75 mb-4 flex items-center gap-2">
          <span>Top Recorded Silence Intervals</span>
          <span className="opacity-50">/</span>
          <span className="text-[#FBCBBC]">{timeframeLabel}</span>
        </h3>
        {gapPeriods.length === 0 ? (
          <div className="border border-[#2F6D61] bg-[#14332D]/40 p-8 text-center font-archivo text-sm opacity-80 uppercase tracking-wider rounded-[2px]">
            No communication gap periods recorded in this timeframe! An unbroken messaging streak.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {gapPeriods.slice(0, 6).map((period, idx) => (
              <div 
                key={idx} 
                className="border border-[#2F6D61] bg-[#14332D]/60 p-5 hover:bg-[#14332D] transition-all duration-300 flex items-center justify-between group rounded-[2px] shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-2 py-0.5 text-[10px] font-archivo font-bold uppercase bg-[#FBCBBC]/20 text-[#FBCBBC] border border-[#2F6D61] rounded-[2px]">
                      Rank #{idx + 1}
                    </span>
                    <span className="text-xs font-archivo text-[#FBCBBC]/70 uppercase">Silence Streak</span>
                  </div>
                  <div className="font-archivo text-sm md:text-base font-semibold text-white mt-2 flex items-center gap-1.5">
                    <span>{period.startDate}</span>
                    <span className="text-[#FBCBBC]/60 font-normal">→</span>
                    <span>{period.endDate}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-lynda text-[#FBCBBC] group-hover:text-stroke-pink transition-colors duration-300">
                    {period.daysCount}
                  </div>
                  <div className="text-[10px] uppercase tracking-widest font-archivo text-[#FBCBBC]/70">Days Gap</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
};
