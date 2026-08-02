import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { parseZipOrTxtFile } from '../../utils/chatParser';
import type { ChatStats } from '../../types/chat';
import { Upload, X, AlertTriangle } from 'lucide-react';

interface DropzoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStatsLoaded: (stats: ChatStats) => void;
}

export const DropzoneModal: React.FC<DropzoneModalProps> = ({ isOpen, onClose, onStatsLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const processFile = async (file: File) => {
    setError(null);
    setLoading(true);
    try {
      const stats = await parseZipOrTxtFile(file);
      onStatsLoaded(stats);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error processing file.');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processFile(files[0]);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processFile(files[0]);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14332D]/80 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div 
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="border border-[#2F6D61] bg-[#1E4941] w-full max-w-xl p-8 relative shadow-[0_25px_50px_-12px_rgba(0,0,0,0.7)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 text-[#FBCBBC]/60 hover:text-[#FBCBBC] transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-xs uppercase font-archivo tracking-[0.25em] text-[#FBCBBC]/70 mb-2">
              CLIENT-SIDE ZERO-KNOWLEDGE ENGINE
            </div>
            <h2 className="font-lynda text-4xl text-[#FBCBBC] uppercase m-0 mb-3">
              Load WhatsApp Chat
            </h2>
            <p className="font-archivo text-sm opacity-80 mb-6 font-light leading-relaxed">
              Drop your WhatsApp export (`.zip` archive or `.txt` text file) here. All regex analysis executes immediately within your local browser memory. No private chat data is transmitted to any server.
            </p>

            {/* Drag Zone */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed p-10 flex flex-col items-center justify-center text-center transition-all duration-300 cursor-pointer rounded-[2px] ${
                isDragging 
                  ? 'border-[#FBCBBC] bg-[#FBCBBC]/10 scale-[1.02]' 
                  : 'border-[#2F6D61] bg-[#14332D]/50 hover:bg-[#14332D]'
              }`}
              onClick={() => document.getElementById('chat-file-input')?.click()}
            >
              <input 
                id="chat-file-input" 
                type="file" 
                accept=".zip,.txt" 
                className="hidden" 
                onChange={handleFileInput} 
              />
              <Upload className={`w-12 h-12 mb-4 transition-transform duration-300 ${isDragging ? 'text-[#FBCBBC] -translate-y-2' : 'text-[#FBCBBC]/60'}`} />
              <div className="font-lynda text-2xl uppercase tracking-wide text-[#FBCBBC] mb-1">
                {loading ? 'Analyzing Telegram & WhatsApp Tokens...' : 'Drop Export (.zip / .txt)'}
              </div>
              <div className="font-archivo text-xs uppercase tracking-widest opacity-60">
                OR CLICK HERE TO BROWSE LOCAL FILESYSTEM
              </div>
            </div>

            {error && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-4 bg-[#14332D] border border-red-400/50 flex items-center gap-3 text-red-300 text-xs font-archivo uppercase tracking-wider">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-400" />
                <span>{error}</span>
              </motion.div>
            )}

            <div className="mt-8 border-t border-[#2F6D61]/50 pt-4 flex justify-between items-center text-[11px] font-archivo opacity-60 uppercase tracking-wider">
              <span>HOW TO EXPORT: OPEN WHATSAPP CHAT → THREE DOTS → EXPORT CHAT (WITHOUT MEDIA)</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
