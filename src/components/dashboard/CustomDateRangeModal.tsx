import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Check, RotateCcw, Sparkles } from 'lucide-react';

interface CustomDateRangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  minDate: string;
  maxDate: string;
  onApplyRange: (start: string, end: string) => void;
  currentStart?: string;
  currentEnd?: string;
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function formatDisplayDate(dateStr: string): string {
  if (!dateStr || !dateStr.includes('-')) return 'Not Selected';
  const parts = dateStr.split('-');
  const yr = parts[0];
  const mIdx = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  return `${MONTH_SHORT[mIdx] || 'Jan'} ${d}, ${yr}`;
}

export const CustomDateRangeModal: React.FC<CustomDateRangeModalProps> = ({
  isOpen,
  onClose,
  minDate,
  maxDate,
  onApplyRange,
  currentStart,
  currentEnd
}) => {
  const defaultMin = minDate || '2025-08-01';
  const defaultMax = maxDate || '2026-08-01';

  const [selectedStart, setSelectedStart] = useState<string>(currentStart || defaultMin);
  const [selectedEnd, setSelectedEnd] = useState<string>(currentEnd || defaultMax);
  const [selectingStep, setSelectingStep] = useState<'start' | 'end'>('start');

  const [displayYear, setDisplayYear] = useState<number>(() => parseInt((currentStart || defaultMin).split('-')[0], 10));
  const [displayMonth, setDisplayMonth] = useState<number>(() => parseInt((currentStart || defaultMin).split('-')[1], 10) - 1);

  const durationDays = useMemo(() => {
    if (!selectedStart || !selectedEnd) return 0;
    const diff = new Date(selectedEnd).getTime() - new Date(selectedStart).getTime();
    return Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)) + 1);
  }, [selectedStart, selectedEnd]);

  const daysInMonth = useMemo(() => {
    const numDays = new Date(displayYear, displayMonth + 1, 0).getDate();
    const startDayOfWeek = new Date(displayYear, displayMonth, 1).getDay();
    
    const days: Array<{ dateStr: string; dayNum: number; inCurrentMonth: boolean; isDisabled: boolean }> = [];
    
    for (let i = 0; i < startDayOfWeek; i++) {
      const prevDt = new Date(displayYear, displayMonth, -startDayOfWeek + 1 + i);
      const m = String(prevDt.getMonth() + 1).padStart(2, '0');
      const d = String(prevDt.getDate()).padStart(2, '0');
      const dateStr = `${prevDt.getFullYear()}-${m}-${d}`;
      days.push({ dateStr, dayNum: prevDt.getDate(), inCurrentMonth: false, isDisabled: dateStr < minDate || dateStr > maxDate });
    }

    for (let d = 1; d <= numDays; d++) {
      const mStr = String(displayMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const dateStr = `${displayYear}-${mStr}-${dStr}`;
      days.push({
        dateStr,
        dayNum: d,
        inCurrentMonth: true,
        isDisabled: dateStr < minDate || dateStr > maxDate
      });
    }

    return days;
  }, [displayYear, displayMonth, minDate, maxDate]);

  const handlePrevMonth = () => {
    if (displayMonth === 0) {
      setDisplayMonth(11);
      setDisplayYear(y => y - 1);
    } else {
      setDisplayMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (displayMonth === 11) {
      setDisplayMonth(0);
      setDisplayYear(y => y + 1);
    } else {
      setDisplayMonth(m => m + 1);
    }
  };

  const handleDateClick = (dateStr: string, isDisabled: boolean) => {
    if (isDisabled) return;
    if (selectingStep === 'start') {
      setSelectedStart(dateStr);
      if (dateStr > selectedEnd) {
        setSelectedEnd(dateStr);
      }
      setSelectingStep('end');
    } else {
      if (dateStr < selectedStart) {
        setSelectedStart(dateStr);
        setSelectedEnd(selectedStart);
      } else {
        setSelectedEnd(dateStr);
      }
      // Keep on 'end' or finished
    }
  };

  const handleApply = () => {
    if (selectedStart && selectedEnd) {
      onApplyRange(selectedStart, selectedEnd);
      onClose();
    }
  };

  const applyPreset = (start: string, end: string) => {
    setSelectedStart(start);
    setSelectedEnd(end);
    const yr = parseInt(start.split('-')[0], 10);
    const m = parseInt(start.split('-')[1], 10) - 1;
    setDisplayYear(yr);
    setDisplayMonth(m);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 py-8 sm:py-12 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="w-full max-w-lg max-h-[85vh] border border-[#2F6D61] bg-[#1E4941] shadow-2xl flex flex-col overflow-hidden text-[#FBCBBC] rounded-[2px]"
        >
          {/* Top Modal Header */}
          <div className="px-5 py-2.5 border-b border-[#2F6D61] bg-[#14332D]/95 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 font-archivo text-[11px] uppercase tracking-[0.2em] opacity-80">
              <CalendarIcon className="w-3.5 h-3.5 text-[#FBCBBC]" />
              <span>TIMEFRAME CALIBRATION PROTOCOL</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-[#FBCBBC] opacity-70 hover:opacity-100 hover:bg-[#2F6D61]/50 rounded-[2px] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3.5">
            {/* Interactive Start vs End Selector Cards */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-archivo uppercase tracking-[0.2em] opacity-70">Select Endpoints:</span>
                <span className="text-[11px] font-archivo text-[#FBCBBC] bg-[#14332D] px-2 py-0.5 border border-[#2F6D61] rounded-[2px] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#FBCBBC]" />
                  <span>{durationDays} Days Selected</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {/* START CARD */}
                <button
                  type="button"
                  onClick={() => setSelectingStep('start')}
                  className={`p-2.5 border text-left rounded-[2px] transition-all duration-300 relative cursor-pointer ${
                    selectingStep === 'start'
                      ? 'border-[#FBCBBC] bg-[#14332D] shadow-[0_0_15px_rgba(251,203,188,0.3)] scale-[1.01]'
                      : 'border-[#2F6D61] bg-[#14332D]/40 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-archivo uppercase tracking-[0.15em] opacity-70">1. Interval Start</span>
                    {selectingStep === 'start' && (
                      <span className="w-2 h-2 rounded-full bg-[#FBCBBC] animate-pulse" />
                    )}
                  </div>
                  <div className="font-lynda text-lg sm:text-xl text-[#FBCBBC]">{formatDisplayDate(selectedStart)}</div>
                  <div className="text-[9px] font-archivo uppercase tracking-wider opacity-50 mt-0.5">
                    {selectingStep === 'start' ? '↑ Click calendar day below' : 'Click card to calibrate start'}
                  </div>
                </button>

                {/* END CARD */}
                <button
                  type="button"
                  onClick={() => setSelectingStep('end')}
                  className={`p-2.5 border text-left rounded-[2px] transition-all duration-300 relative cursor-pointer ${
                    selectingStep === 'end'
                      ? 'border-[#FBCBBC] bg-[#14332D] shadow-[0_0_15px_rgba(251,203,188,0.3)] scale-[1.01]'
                      : 'border-[#2F6D61] bg-[#14332D]/40 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-archivo uppercase tracking-[0.15em] opacity-70">2. Interval End</span>
                    {selectingStep === 'end' && (
                      <span className="w-2 h-2 rounded-full bg-[#FBCBBC] animate-pulse" />
                    )}
                  </div>
                  <div className="font-lynda text-lg sm:text-xl text-[#FBCBBC]">{formatDisplayDate(selectedEnd)}</div>
                  <div className="text-[9px] font-archivo uppercase tracking-wider opacity-50 mt-0.5">
                    {selectingStep === 'end' ? '↑ Click calendar day below' : 'Click card to calibrate end'}
                  </div>
                </button>
              </div>
            </div>

            {/* Quick Preset Pills */}
            <div className="flex flex-wrap gap-1.5 items-center pt-0.5">
              <span className="text-[10px] font-archivo uppercase tracking-[0.15em] opacity-60 mr-1">Presets:</span>
              <button
                type="button"
                onClick={() => applyPreset('2025-08-07', '2025-09-07')}
                className="px-2 py-1 text-[10px] font-archivo uppercase tracking-wider bg-[#14332D]/60 border border-[#2F6D61] hover:border-[#FBCBBC] hover:text-white rounded-[2px] transition-all cursor-pointer"
              >
                First 30 Days
              </button>
              <button
                type="button"
                onClick={() => applyPreset('2025-10-01', '2025-12-31')}
                className="px-2 py-1 text-[10px] font-archivo uppercase tracking-wider bg-[#14332D]/60 border border-[#2F6D61] hover:border-[#FBCBBC] hover:text-white rounded-[2px] transition-all cursor-pointer"
              >
                Q4 2025
              </button>
              <button
                type="button"
                onClick={() => applyPreset('2026-01-01', '2026-03-31')}
                className="px-2 py-1 text-[10px] font-archivo uppercase tracking-wider bg-[#14332D]/60 border border-[#2F6D61] hover:border-[#FBCBBC] hover:text-white rounded-[2px] transition-all cursor-pointer"
              >
                Q1 2026
              </button>
              <button
                type="button"
                onClick={() => applyPreset('2026-05-01', '2026-08-01')}
                className="px-2 py-1 text-[10px] font-archivo uppercase tracking-wider bg-[#14332D]/60 border border-[#2F6D61] hover:border-[#FBCBBC] hover:text-white rounded-[2px] transition-all cursor-pointer"
              >
                Summer 2026
              </button>
            </div>

            {/* Calendar View Box */}
            <div className="border border-[#2F6D61] bg-[#14332D]/80 p-3 rounded-[2px]">
              {/* Navigation Bar with Year Quick-Switch Pills */}
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#2F6D61]/50 font-archivo">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-1 border border-[#2F6D61] hover:bg-[#FBCBBC] hover:text-[#1E4941] rounded-[2px] transition-colors cursor-pointer"
                    title="Previous Month"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-1 border border-[#2F6D61] hover:bg-[#FBCBBC] hover:text-[#1E4941] rounded-[2px] transition-colors cursor-pointer"
                    title="Next Month"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-bold uppercase tracking-[0.15em] ml-1.5">
                    {MONTH_NAMES[displayMonth]}
                  </span>
                </div>

                {/* Instant Year Jump Pills */}
                <div className="flex items-center gap-1">
                  {[2025, 2026].map(yr => (
                    <button
                      type="button"
                      key={yr}
                      onClick={() => setDisplayYear(yr)}
                      className={`px-2 py-0.5 text-[10px] font-archivo font-semibold uppercase rounded-[2px] border transition-all cursor-pointer ${
                        displayYear === yr
                          ? 'bg-[#FBCBBC] text-[#1E4941] border-[#FBCBBC] shadow-[0_0_8px_rgba(251,203,188,0.4)]'
                          : 'border-[#2F6D61] text-[#FBCBBC]/70 hover:border-[#FBCBBC]/50 hover:text-[#FBCBBC]'
                      }`}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Weekday headers */}
              <div className="grid grid-cols-7 gap-1 text-center font-archivo text-[10px] uppercase tracking-wider opacity-60 mb-1">
                {WEEKDAYS.map(w => <div key={w} className="py-0.5">{w}</div>)}
              </div>

              {/* Day Grid */}
              <div className="grid grid-cols-7 gap-1 text-center font-archivo text-xs">
                {daysInMonth.map((item) => {
                  const isStart = item.dateStr === selectedStart;
                  const isEnd = item.dateStr === selectedEnd;
                  const inRange = item.dateStr >= selectedStart && item.dateStr <= selectedEnd;
                  const isCurrentTarget = (selectingStep === 'start' && isStart) || (selectingStep === 'end' && isEnd);

                  return (
                    <button
                      type="button"
                      key={item.dateStr}
                      onClick={() => handleDateClick(item.dateStr, item.isDisabled)}
                      disabled={item.isDisabled}
                      className={`h-7 md:h-8 rounded-[2px] flex items-center justify-center font-medium transition-all duration-150 relative ${
                        !item.inCurrentMonth ? 'opacity-20' : ''
                      } ${
                        item.isDisabled 
                          ? 'opacity-15 cursor-not-allowed' 
                          : isStart || isEnd 
                            ? `bg-[#FBCBBC] text-[#1E4941] font-bold shadow-[0_0_10px_rgba(251,203,188,0.6)] z-10 scale-105 ${
                                isCurrentTarget ? 'ring-2 ring-white animate-pulse' : ''
                              }`
                            : inRange 
                              ? 'bg-[#FBCBBC]/25 text-[#FBCBBC]' 
                              : 'bg-[#14332D]/40 hover:bg-[#2F6D61]/80 text-[#FBCBBC] cursor-pointer'
                      }`}
                    >
                      <span className="text-[11px] sm:text-xs">{item.dayNum}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer action bar */}
          <div className="px-5 py-3 border-t border-[#2F6D61] bg-[#14332D] flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                applyPreset(minDate, maxDate);
                setSelectingStep('start');
              }}
              className="px-3 py-2 text-[11px] font-archivo uppercase tracking-wider text-[#FBCBBC]/70 hover:text-[#FBCBBC] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Full Range</span>
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-6 py-2.5 bg-[#FBCBBC] text-[#1E4941] hover:bg-white font-archivo font-bold text-xs uppercase tracking-[0.15em] rounded-[2px] transition-all duration-300 flex items-center gap-2 shadow-xl cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Apply Calibration ({durationDays}d)</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
