import React, { useEffect, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import type { ChatStats, TimeframeFilter } from '../../types/chat';
import { MessageSquare, Flame, Clock, Calendar, Camera, FileDown, Shield } from 'lucide-react';
import type { ImageExportFormat } from '../../utils/exportDashboard';

interface HeroHeaderProps {
  stats: ChatStats;
  timeframeFilter: TimeframeFilter;
  onSelectFilter: (filter: TimeframeFilter) => void;
  availableYears: string[];
  onOpenCustomCalendar: () => void;
  onExportImage?: (format?: ImageExportFormat) => void;
  onExportPDF?: () => void;
  isExporting?: boolean;
}

const AnimatedCounter: React.FC<{ target: number; duration?: number }> = ({ target, duration = 1.5 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (target === 0) {
      setCount(0);
      return;
    }
    const increment = Math.max(1, target / (duration * 60));
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 1000 / 60);

    return () => clearInterval(timer);
  }, [target, duration]);

  return <span className="font-lynda tracking-normal">{count.toLocaleString()}</span>;
};

export const HeroHeader: React.FC<HeroHeaderProps> = ({ 
  stats, 
  timeframeFilter, 
  onSelectFilter, 
  availableYears,
  onOpenCustomCalendar,
  onExportImage,
  onExportPDF,
  isExporting = false
}) => {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, duration: 0.8, ease: "easeOut" }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  const startYr = stats.dateRange.start.slice(0, 4);
  const endYr = stats.dateRange.end.slice(0, 4);
  let yearRangeLabel = startYr === endYr ? startYr : `${startYr}–${endYr}`;
  if (timeframeFilter.type === 'YEAR' && timeframeFilter.year) {
    yearRangeLabel = `${timeframeFilter.year} Spectrum`;
  } else if (timeframeFilter.type === 'CUSTOM') {
    yearRangeLabel = `Custom Window`;
  } else {
    yearRangeLabel = `All Time (${yearRangeLabel})`;
  }

  const totalDays = stats.activeDaysCount + stats.gapDaysCount;
  const activePct = totalDays > 0 ? ((stats.activeDaysCount / totalDays) * 100).toFixed(0) : '0';

  return (
    <motion.section 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full min-h-[100vh] pt-28 lg:pt-32 pb-14 px-6 lg:px-24 flex flex-col justify-between border-b border-[#2F6D61] bg-[#1E4941]"
    >
      {/* Title Area & Controls */}
      <motion.div variants={itemVariants} className="mb-8 flex flex-col items-start w-full">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] font-archivo opacity-70 mb-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#FBCBBC] animate-pulse" />
          <span>LIVE COMMUNICATION TELEMETRY</span>
          <span className="text-[#FBCBBC] opacity-50">/</span>
          <span>EST. 2025</span>
        </div>
        <h1 className="font-lynda text-5xl md:text-7xl lg:text-[7vw] leading-none uppercase tracking-tight m-0 text-[#FBCBBC] transition-colors duration-500 hover:text-stroke-pink cursor-default">
          {stats.title}
        </h1>
        <p className="mt-3 font-archivo text-base md:text-lg opacity-80 max-w-3xl font-light leading-relaxed">
          An eminent analytical synthesis of interpersonal communication dynamics. Explore daily message volumes, dormant silence intervals, and monthly trajectories with kinetic motion.
        </p>

        {/* Structured 2-Column Telemetry Banner (Guaranteed zero overlapping/displacement in photo & PDF exports!) */}
        <div className="mt-6 mb-3 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl border border-[#2F6D61] bg-[#14332D]/90 p-4 rounded-[2px] shadow-sm">
          <div className="flex flex-col sm:border-r border-[#2F6D61]/50 sm:pr-4">
            <span className="text-[10px] font-archivo uppercase text-[#FBCBBC]/70 tracking-widest font-semibold flex items-center gap-1.5 mb-1">
              <Shield className="w-3.5 h-3.5 text-[#FBCBBC]" />
              <span>Analysis Interval Option</span>
            </span>
            <span className="text-sm font-archivo font-bold text-white uppercase tracking-wide truncate">
              {yearRangeLabel}
            </span>
          </div>
          <div className="flex flex-col sm:pl-2">
            <span className="text-[10px] font-archivo uppercase text-[#FBCBBC]/70 tracking-widest font-semibold flex items-center gap-1.5 mb-1">
              <Calendar className="w-3.5 h-3.5 text-[#FBCBBC]" />
              <span>Calibrated Timeline Span</span>
            </span>
            <span className="text-sm font-archivo font-bold text-white tracking-wide truncate">
              {stats.dateRange.start} → {stats.dateRange.end} ({totalDays}d)
            </span>
          </div>
        </div>

        {/* Timeframe Selector & Custom Calendar Trigger (Hidden during export!) */}
        <div data-hide-on-export="true" className="no-export flex flex-wrap items-center gap-2.5 mt-3 mb-4 w-full">
          <span className="text-[11px] uppercase font-archivo font-semibold tracking-[0.2em] opacity-70 mr-1.5">
            TIMEFRAME SELECTOR:
          </span>
          <button 
            type="button"
            onClick={() => onSelectFilter({ type: 'ALL' })}
            className={`px-4.5 py-2 text-[11px] uppercase tracking-[0.15em] font-archivo font-bold transition-all duration-300 rounded-[2px] border cursor-pointer ${
              timeframeFilter.type === 'ALL' 
                ? 'bg-[#FBCBBC] text-[#1E4941] border-[#FBCBBC] shadow-[0_0_15px_rgba(251,203,188,0.35)] scale-[1.02]' 
                : 'bg-[#14332D]/50 text-[#FBCBBC] border-[#2F6D61] hover:border-[#FBCBBC]/60'
            }`}
          >
            All Time (2025–Present)
          </button>
          
          {availableYears.map((yr) => (
            <button
              type="button"
              key={yr}
              onClick={() => onSelectFilter({ type: 'YEAR', year: yr })}
              className={`px-4.5 py-2 text-[11px] uppercase tracking-[0.15em] font-archivo font-bold transition-all duration-300 rounded-[2px] border cursor-pointer ${
                timeframeFilter.type === 'YEAR' && timeframeFilter.year === yr
                  ? 'bg-[#FBCBBC] text-[#1E4941] border-[#FBCBBC] shadow-[0_0_15px_rgba(251,203,188,0.35)] scale-[1.02]' 
                  : 'bg-[#14332D]/50 text-[#FBCBBC] border-[#2F6D61] hover:border-[#FBCBBC]/60'
              }`}
            >
              {yr} Spectrum
            </button>
          ))}

          {/* Custom Date Interval Button */}
          <button
            type="button"
            onClick={onOpenCustomCalendar}
            className={`px-4.5 py-2 text-[11px] uppercase tracking-[0.15em] font-archivo font-bold transition-all duration-300 rounded-[2px] border flex items-center gap-2 cursor-pointer ${
              timeframeFilter.type === 'CUSTOM'
                ? 'bg-[#FBCBBC] text-[#1E4941] border-[#FBCBBC] shadow-[0_0_15px_rgba(251,203,188,0.35)] scale-[1.02]' 
                : 'bg-[#14332D]/50 text-[#FBCBBC] border-[#2F6D61] hover:border-[#FBCBBC]/60'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-current" />
            <span>
              {timeframeFilter.type === 'CUSTOM' && timeframeFilter.startDate && timeframeFilter.endDate
                ? `Interval: ${timeframeFilter.startDate} ➔ ${timeframeFilter.endDate} ✎`
                : '📅 Custom Date Range...'}
            </span>
          </button>
        </div>

        {/* Export Telemetry Suite (Hidden in captured image & PDF!) */}
        <div data-hide-on-export="true" className="no-export flex flex-wrap items-center gap-2.5 w-full border-t border-[#2F6D61]/40 pt-4">
          <span className="text-[11px] font-archivo uppercase font-semibold tracking-[0.2em] opacity-70 mr-1.5 flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-[#FBCBBC]" />
            <span>DOWNLOAD ULTRA-HD ARTIFACTS:</span>
          </span>
          
          <button
            type="button"
            onClick={() => onExportImage?.('png')}
            disabled={isExporting}
            className="px-5 py-2 bg-[#14332D] text-[#FBCBBC] border border-[#2F6D61] hover:border-[#FBCBBC] hover:bg-[#1E4941] font-archivo font-bold text-[11px] uppercase tracking-[0.15em] rounded-[2px] transition-all duration-300 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-md group"
            title="Download 3x Retina density PNG image of Home view"
          >
            <span>📸 .PNG (3x Retina HD)</span>
          </button>

          <button
            type="button"
            onClick={() => onExportImage?.('jpeg')}
            disabled={isExporting}
            className="px-5 py-2 bg-[#14332D] text-[#FBCBBC] border border-[#2F6D61] hover:border-[#FBCBBC] hover:bg-[#1E4941] font-archivo font-bold text-[11px] uppercase tracking-[0.15em] rounded-[2px] transition-all duration-300 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-md"
            title="Download High-Definition JPEG image of Home view"
          >
            <span>🖼️ .JPG (Ultra-HD)</span>
          </button>

          <button
            type="button"
            onClick={onExportPDF}
            disabled={isExporting}
            className="ml-auto px-6 py-2 bg-[#FBCBBC] text-[#1E4941] hover:bg-white font-archivo font-bold text-[11px] uppercase tracking-[0.15em] rounded-[2px] shadow-lg transition-all duration-300 flex items-center gap-2 disabled:opacity-50 cursor-pointer hover:shadow-[0_0_20px_rgba(251,203,188,0.6)]"
          >
            <FileDown className="w-4 h-4 text-[#1E4941]" />
            <span>📄 Download Beautiful PDF Report</span>
          </button>
        </div>
      </motion.div>

      {/* Hero Vitals Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full pt-4">
        {/* Total Messages Card */}
        <div className="border border-[#2F6D61] bg-[#14332D]/60 backdrop-blur-md p-6 relative group hover:bg-[#14332D]/90 transition-all duration-500 rounded-[2px] shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-archivo tracking-[0.2em] uppercase opacity-70 font-semibold">Total Volume</span>
            <MessageSquare className="w-4 h-4 text-[#FBCBBC] opacity-70 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="text-4xl md:text-5xl font-lynda text-[#FBCBBC]">
            <AnimatedCounter target={stats.totalMessages} />
          </div>
          <div className="mt-2 text-[11px] font-archivo opacity-65 flex items-center gap-1">
            <span>Across {totalDays} tracked days in interval</span>
          </div>
        </div>

        {/* Active Days Card */}
        <div className="border border-[#2F6D61] bg-[#14332D]/60 backdrop-blur-md p-6 relative group hover:bg-[#14332D]/90 transition-all duration-500 rounded-[2px] shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-archivo tracking-[0.2em] uppercase opacity-70 font-semibold">Active Days</span>
            <Calendar className="w-4 h-4 text-[#FBCBBC] opacity-70 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="text-4xl md:text-5xl font-lynda text-[#FBCBBC]">
            <AnimatedCounter target={stats.activeDaysCount} />
          </div>
          <div className="mt-2 text-[11px] font-archivo opacity-65 flex items-center gap-1">
            <span>Active communication on {activePct}% of days</span>
          </div>
        </div>

        {/* Max Communication Streak */}
        <div className="border border-[#2F6D61] bg-[#14332D]/60 backdrop-blur-md p-6 relative group hover:bg-[#14332D]/90 transition-all duration-500 rounded-[2px] shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-archivo tracking-[0.2em] uppercase opacity-70 font-semibold">Max Streak</span>
            <Flame className="w-4 h-4 text-[#FBCBBC] opacity-70 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="text-4xl md:text-5xl font-lynda text-[#FBCBBC]">
            <AnimatedCounter target={stats.maxCommunicationStreak} />
            <span className="text-xl md:text-2xl font-archivo opacity-70 ml-1">Days</span>
          </div>
          <div className="mt-2 text-[11px] font-archivo opacity-65 flex items-center gap-1">
            <span>Consecutive daily message consistency</span>
          </div>
        </div>

        {/* Max Silence Streak Card */}
        <div className="border border-[#2F6D61] bg-[#14332D]/60 backdrop-blur-md p-6 relative group hover:bg-[#14332D]/90 transition-all duration-500 rounded-[2px] shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[11px] font-archivo tracking-[0.2em] uppercase opacity-70 font-semibold">Max Silence</span>
            <Clock className="w-4 h-4 text-[#FBCBBC] opacity-70 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="text-4xl md:text-5xl font-lynda text-[#FBCBBC] text-stroke-pink group-hover:text-[#FBCBBC] transition-all duration-500">
            <AnimatedCounter target={stats.longestGapDays} />
            <span className="text-xl md:text-2xl font-archivo opacity-70 ml-1">Days</span>
          </div>
          <div className="mt-2 text-[11px] font-archivo opacity-65 flex flex-wrap items-center gap-1">
            <span>Peak silence in interval (Total dormant: {stats.gapDaysCount}d)</span>
          </div>
        </div>
      </motion.div>
    </motion.section>
  );
};
