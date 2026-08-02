import React from 'react';

interface FrameOverlayProps {
  onOpenUpload?: () => void;
  title?: string;
}

export const FrameOverlay: React.FC<FrameOverlayProps> = ({ onOpenUpload, title = "WHATSAPP ANALYTICS" }) => {
  return (
    <>
      {/* Desktop Fixed Architectural Border Frame */}
      <div className="hidden lg:block fixed z-40 top-[20px] right-[20px] bottom-[20px] left-[20px] border border-[var(--border-grid)] pointer-events-none transition-all duration-500">
        {/* Architectural Divider Lines */}
        <div className="absolute top-0 right-0 h-full w-[50px] border-l border-[var(--border-grid)] pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-[50px] border-b border-[var(--border-grid)] pointer-events-none" />
        
        {/* Logo Text in corner */}
        <div className="absolute top-[14px] left-[20px] font-archivo tracking-[0.2em] text-xs uppercase opacity-80 pointer-events-auto">
          TELEMETRY <span className="text-stroke-pink mx-2 font-bold">/</span> {title}
        </div>

        {/* Action button inside frame */}
        <div data-hide-on-export="true" className="no-export absolute top-[10px] right-[70px] pointer-events-auto">
          <button 
            onClick={onOpenUpload}
            className="px-4 py-1.5 text-xs tracking-wider uppercase font-archivo border border-[var(--border-grid)] hover:bg-[#FBCBBC] hover:text-[#1E4941] transition-all duration-300 rounded-[2px]"
          >
            Load Chat Export (.zip / .txt)
          </button>
        </div>

        {/* Right Vertical Label */}
        <div className="absolute top-1/2 right-[10px] -translate-y-1/2 rotate-90 font-archivo text-[10px] tracking-[0.3em] uppercase opacity-50 origin-center whitespace-nowrap">
          EST. 2025 · EMINENT DATA MOTION
        </div>

        {/* Bottom Corner Accent */}
        <div className="absolute bottom-[14px] left-[20px] font-archivo text-[10px] tracking-[0.25em] uppercase opacity-60">
          DESIGNED FOR LOCAL PRIVACY & ARCHITECTURAL AESTHETIC
        </div>
      </div>

      {/* Mobile Top Header Navigation */}
      <header className="lg:hidden sticky top-0 z-40 w-full bg-[#1E4941]/90 backdrop-blur-md border-b border-[#2F6D61] px-4 py-3.5 flex items-center justify-between">
        <div className="font-archivo tracking-wider text-xs uppercase font-medium truncate max-w-[60%]">
          TELEMETRY <span className="text-stroke-pink font-bold px-1">/</span> {title}
        </div>
        <button 
          data-hide-on-export="true"
          onClick={onOpenUpload}
          className="no-export px-3 py-1 bg-[#FBCBBC] text-[#1E4941] text-[10px] uppercase font-bold tracking-widest rounded-[2px]"
        >
          Load Export
        </button>
      </header>
    </>
  );
};
