import { useEffect, useState, useMemo, useRef } from 'react';
import type { ChatStats, TimeframeFilter } from './types/chat';
import { SmoothScroll } from './components/layout/SmoothScroll';
import { FrameOverlay } from './components/layout/FrameOverlay';
import { HeroHeader } from './components/dashboard/HeroHeader';
import { DailyVolumeChart } from './components/dashboard/DailyVolumeChart';
import { ParticipantComparison } from './components/dashboard/ParticipantComparison';
import { MonthlyBreakdown } from './components/dashboard/MonthlyBreakdown';
import { GapDaysAnalyzer } from './components/dashboard/GapDaysAnalyzer';
import { DropzoneModal } from './components/uploader/DropzoneModal';
import { CustomDateRangeModal } from './components/dashboard/CustomDateRangeModal';
import { Upload, Sparkles, ShieldCheck, HeartHandshake } from 'lucide-react';
import { filterStatsByTimeframe } from './utils/filterStats';
import { exportHomeSnapshot, exportFullPDF, type ImageExportFormat } from './utils/exportDashboard';

function App() {
  const [stats, setStats] = useState<ChatStats | null>(null);
  const [timeframeFilter, setTimeframeFilter] = useState<TimeframeFilter>({ type: 'ALL' });
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isDateModalOpen, setIsDateModalOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // Section Refs for high-res PNG & PDF generation
  const heroRef = useRef<HTMLDivElement | null>(null);
  const comparisonRef = useRef<HTMLDivElement | null>(null);
  const dailyRef = useRef<HTMLDivElement | null>(null);
  const monthlyRef = useRef<HTMLDivElement | null>(null);
  const gapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('./chat-stats.json')
      .then((res) => {
        if (!res.ok) throw new Error('Could not fetch default stats');
        return res.json();
      })
      .then((data: ChatStats) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.warn('Fallback: waiting for manual file upload or check public/chat-stats.json', err);
        setLoading(false);
      });
  }, []);

  const availableYears = useMemo(() => {
    if (!stats) return [];
    const years = new Set<string>();
    for (const d of stats.dailyVolume) {
      if (d.date && d.date.length >= 4) {
        years.add(d.date.slice(0, 4));
      }
    }
    return Array.from(years).sort();
  }, [stats]);

  const filteredStats = useMemo(() => {
    if (!stats) return null;
    return filterStatsByTimeframe(stats, timeframeFilter);
  }, [stats, timeframeFilter]);

  const timeframeLabel = useMemo(() => {
    if (timeframeFilter.type === 'YEAR' && timeframeFilter.year) {
      return `${timeframeFilter.year} Spectrum`;
    } else if (timeframeFilter.type === 'CUSTOM' && timeframeFilter.startDate && timeframeFilter.endDate) {
      return `Custom Interval (${timeframeFilter.startDate} → ${timeframeFilter.endDate})`;
    }
    return `All Time (2025–Present)`;
  }, [timeframeFilter]);

  const handleExportImage = async (format: ImageExportFormat = 'png') => {
    if (!heroRef.current || !filteredStats) return;
    setIsExporting(true);
    try {
      await exportHomeSnapshot(heroRef.current, filteredStats.title, format);
    } catch (err) {
      console.error('Snapshot error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPDF = async () => {
    if (!filteredStats) return;
    setIsExporting(true);
    try {
      const sections = [
        heroRef.current,
        comparisonRef.current,
        dailyRef.current,
        monthlyRef.current,
        gapRef.current
      ];
      let yearLabel = '2025-2026';
      if (timeframeFilter.type === 'YEAR' && timeframeFilter.year) {
        yearLabel = timeframeFilter.year;
      } else if (timeframeFilter.type === 'CUSTOM' && timeframeFilter.startDate && timeframeFilter.endDate) {
        yearLabel = `${timeframeFilter.startDate}_to_${timeframeFilter.endDate}`;
      }
      await exportFullPDF(sections, filteredStats.title, yearLabel);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <SmoothScroll>
      <div className="min-h-screen bg-[#1E4941] text-[#FBCBBC] selection:bg-[#FBCBBC] selection:text-[#1E4941] pb-16">
        <FrameOverlay 
          title={filteredStats ? filteredStats.title : "CADENCE ANALYTICS"} 
          onOpenUpload={() => setIsModalOpen(true)} 
        />

        {loading ? (
          <div className="h-screen w-full flex flex-col items-center justify-center font-archivo tracking-widest text-xs uppercase opacity-70 animate-pulse">
            <span className="font-lynda text-3xl mb-2 text-[#FBCBBC]">INITIALIZING TELEMETRY...</span>
            <span>LOADING CONVERSATION SPECTRUM</span>
          </div>
        ) : filteredStats ? (
          <main className="max-w-7xl mx-auto border-x border-[#2F6D61] bg-[#1E4941]">
            <div ref={heroRef} className="w-full">
              <HeroHeader 
                stats={filteredStats} 
                timeframeFilter={timeframeFilter}
                onSelectFilter={(f) => setTimeframeFilter(f)}
                availableYears={availableYears}
                onOpenCustomCalendar={() => setIsDateModalOpen(true)}
                onExportImage={(fmt) => handleExportImage(fmt)}
                onExportPDF={handleExportPDF}
                isExporting={isExporting}
              />
            </div>
            
            <div ref={comparisonRef} className="w-full">
              <ParticipantComparison 
                participants={filteredStats.participants} 
                totalMessages={filteredStats.totalMessages} 
              />
            </div>

            <div ref={dailyRef} className="w-full">
              <DailyVolumeChart 
                dailyVolume={filteredStats.dailyVolume} 
                participants={filteredStats.participants} 
              />
            </div>

            <div ref={monthlyRef} className="w-full">
              <MonthlyBreakdown 
                monthlyVolume={filteredStats.monthlyVolume} 
                participants={filteredStats.participants} 
              />
            </div>

            <div ref={gapRef} className="w-full">
              <GapDaysAnalyzer 
                gapPeriods={filteredStats.gapPeriods} 
                dailyVolume={filteredStats.dailyVolume} 
                activeDaysCount={filteredStats.activeDaysCount} 
                gapDaysCount={filteredStats.gapDaysCount} 
                timeframeLabel={timeframeLabel}
              />
            </div>

            {/* Call to Action / Upload New Export */}
            <section className="px-6 lg:px-24 py-20 text-center flex flex-col items-center border-b border-[#2F6D61] bg-[#14332D]/40">
              <Sparkles className="w-8 h-8 text-[#FBCBBC] mb-4 opacity-85 animate-pulse" />
              <h2 className="font-lynda text-4xl md:text-5xl uppercase tracking-wide m-0 max-w-xl text-[#FBCBBC]">
                Analyze Another Conversation?
              </h2>
              <p className="mt-3 font-archivo text-sm opacity-80 max-w-md font-light leading-relaxed">
                Drop any custom conversation chat archive (`.zip` or `.txt`) directly into this browser window to visualize message dynamics instantly.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-6 px-8 py-3.5 bg-[#FBCBBC] text-[#1E4941] font-archivo font-bold text-xs uppercase tracking-[0.2em] rounded-[2px] hover:bg-white hover:shadow-[0_0_20px_rgba(251,203,188,0.5)] transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <Upload className="w-4 h-4" />
                <span>Load Conversation Export (.zip / .txt)</span>
              </button>
              <div className="mt-5 flex items-center gap-1.5 text-[11px] font-archivo opacity-60 uppercase tracking-wider bg-[#14332D] px-4 py-2 border border-[#2F6D61] rounded-[2px]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FBCBBC]" />
                <span>100% Client-Side Local Memory Processing · Zero Server Transmission</span>
              </div>
            </section>
          </main>
        ) : (
          <div className="h-screen w-full flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto">
            <h2 className="font-lynda text-4xl uppercase mb-3 text-[#FBCBBC]">No Chat Loaded</h2>
            <p className="font-archivo text-sm opacity-80 mb-6 font-light">
              Please drop your conversation archive (`.zip` or `.txt`) to launch your personalized luxury telemetry dashboard.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-[#FBCBBC] text-[#1E4941] font-archivo font-bold text-xs uppercase tracking-widest rounded-[2px] cursor-pointer"
            >
              Open File Dropzone
            </button>
          </div>
        )}

        <DropzoneModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onStatsLoaded={(newStats) => {
            setStats(newStats);
            setTimeframeFilter({ type: 'ALL' });
          }} 
        />

        {stats && (
          <CustomDateRangeModal
            isOpen={isDateModalOpen}
            onClose={() => setIsDateModalOpen(false)}
            minDate={stats.dateRange.start}
            maxDate={stats.dateRange.end}
            onApplyRange={(start, end) => {
              setTimeframeFilter({ type: 'CUSTOM', startDate: start, endDate: end });
            }}
            currentStart={timeframeFilter.type === 'CUSTOM' ? timeframeFilter.startDate : stats.dateRange.start}
            currentEnd={timeframeFilter.type === 'CUSTOM' ? timeframeFilter.endDate : stats.dateRange.end}
          />
        )}

        {/* Global Legal & Privacy Footer Notice */}
        <footer className="max-w-7xl mx-auto px-6 lg:px-24 pt-10 text-center text-[11px] font-archivo opacity-50 uppercase tracking-wider flex flex-col items-center gap-2">
          <div className="flex items-center gap-1 text-[#FBCBBC]">
            <span>Designed with Cadence & Grove Lust Telemetry Aesthetics</span>
            <span className="mx-1">·</span>
            <HeartHandshake className="w-3.5 h-3.5" />
            <span className="mx-1">·</span>
            <span>Est. 2026</span>
          </div>
          <p className="text-[10px] opacity-75 max-w-2xl font-light normal-case">
            Cadence is an independent, static open-source client-side analytics visualizer. This project operates entirely within local browser memory without transmitting data over the internet, and is not affiliated, associated, authorized, endorsed by, or directly linked with Meta Platforms, WhatsApp Inc., or any commercial messaging services.
          </p>
        </footer>
      </div>
    </SmoothScroll>
  );
}

export default App;
