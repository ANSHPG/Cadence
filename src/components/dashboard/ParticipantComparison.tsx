import React from 'react';
import { motion } from 'framer-motion';
import type { Participant } from '../../types/chat';
import { Award, Users } from 'lucide-react';

interface ParticipantComparisonProps {
  participants: Participant[];
  totalMessages: number;
}

export const ParticipantComparison: React.FC<ParticipantComparisonProps> = ({ participants, totalMessages }) => {
  const leader = participants.length > 0 ? participants[0] : null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full border-b border-[#2F6D61] px-6 lg:px-24 py-12 bg-[#14332D]/20"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs tracking-[0.25em] uppercase text-[#FBCBBC]/70 mb-2">
            <Users className="w-4 h-4 text-[#FBCBBC]" />
            <span>VOLUME BALANCE & DISTRIBUTION · {totalMessages.toLocaleString()} TOTAL</span>
          </div>
          <h2 className="font-lynda text-3xl md:text-5xl uppercase tracking-wide m-0 text-[#FBCBBC]">
            Who Sent More Messages?
          </h2>
        </div>
        {leader && (
          <div className="flex items-center gap-3 px-4 py-2 border border-[#2F6D61] bg-[#1E4941] rounded-[2px]">
            <Award className="w-5 h-5 text-[#FBCBBC]" />
            <div className="text-xs uppercase font-archivo tracking-wider">
              <span className="opacity-60">Dominant Voice: </span>
              <span className="font-bold text-[#FBCBBC]">{leader.name}</span>
              <span className="opacity-70 ml-1">({leader.percentage}%)</span>
            </div>
          </div>
        )}
      </div>

      {/* Luxury Dual-Tone Balance Bar */}
      <div className="w-full mb-12">
        <div className="flex justify-between items-end mb-3 text-sm font-archivo tracking-wider uppercase">
          {participants.slice(0, 2).map((p, idx) => (
            <div key={p.name} className={idx === 1 ? "text-right" : "text-left"}>
              <div className="text-xl md:text-2xl font-lynda text-[#FBCBBC]">
                {p.name}
              </div>
              <div className="text-xs opacity-70 font-archivo">
                {p.messageCount.toLocaleString()} messages ({p.percentage}%)
              </div>
            </div>
          ))}
        </div>

        {/* Animated Segmented Bar */}
        <div className="w-full h-12 flex border border-[#2F6D61] bg-[#14332D] overflow-hidden rounded-[2px] p-[2px]">
          {participants.slice(0, 2).map((p, idx) => (
            <motion.div
              key={p.name}
              initial={{ width: 0 }}
              whileInView={{ width: `${p.percentage}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
              className={`h-full relative flex items-center justify-center font-archivo text-xs tracking-wider uppercase transition-all duration-300 ${
                idx === 0 
                  ? "bg-[#FBCBBC] text-[#1E4941] font-semibold" 
                  : "bg-[#1E4941] text-[#FBCBBC] border-l border-[#2F6D61]"
              }`}
            >
              {p.percentage >= 15 && (
                <span className="truncate px-2">{p.percentage}%</span>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Detailed Cards for all participants */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {participants.map((p, idx) => (
          <div 
            key={p.name} 
            className="border border-[#2F6D61] p-6 bg-[#1E4941]/60 hover:bg-[#14332D] transition-all duration-300 relative group"
          >
            <div className="absolute top-4 right-4 text-xs font-lynda opacity-30 text-[#FBCBBC] group-hover:opacity-100 transition-opacity">
              0{idx + 1}
            </div>
            <div className="text-2xl font-lynda mb-2 text-[#FBCBBC] group-hover:text-stroke-pink transition-colors duration-300">
              {p.name}
            </div>
            <div className="text-3xl font-lynda text-[#FBCBBC] my-2">
              {p.messageCount.toLocaleString()}
            </div>
            <div className="w-full bg-[#14332D] h-1.5 my-3 rounded-full overflow-hidden border border-[#2F6D61]">
              <div 
                className="h-full bg-[#FBCBBC]" 
                style={{ width: `${p.percentage}%` }}
              />
            </div>
            <div className="flex justify-between text-xs opacity-60 uppercase font-archivo tracking-wider">
              <span>Share of total</span>
              <span>{p.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
