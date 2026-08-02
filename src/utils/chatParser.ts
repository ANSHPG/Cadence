import JSZip from 'jszip';
import type { ChatStats, DailyVolume, MonthlyVolume, Participant, GapPeriod } from '../types/chat';

// Colors for participants (matching luxury tones)
const PARTICIPANT_COLORS = ['#FBCBBC', '#77A398', '#E6A390', '#3C8E7E', '#C27A68'];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export async function parseZipOrTxtFile(file: File): Promise<ChatStats> {
  if (file.name.endsWith('.zip')) {
    const zip = new JSZip();
    const loadedZip = await zip.loadAsync(file);
    const txtFilename = Object.keys(loadedZip.files).find(name => name.endsWith('.txt') && !name.startsWith('__MACOSX'));
    if (!txtFilename) {
      throw new Error('No valid WhatsApp .txt file found inside the ZIP Archive.');
    }
    const txtContent = await loadedZip.files[txtFilename].async('string');
    return parseWhatsAppChat(txtContent, file.name.replace('.zip', ''));
  } else if (file.name.endsWith('.txt')) {
    const text = await file.text();
    return parseWhatsAppChat(text, file.name.replace('.txt', ''));
  } else {
    throw new Error('Unsupported file format. Please provide a WhatsApp chat export (.zip or .txt).');
  }
}

export function parseWhatsAppChat(rawText: string, chatTitle: string = 'WhatsApp Conversation'): ChatStats {
  const lines = rawText.split(/\r?\n/);
  
  // Supported regexes for iOS and Android WhatsApp timestamp headers:
  const iosRegex = /^\[(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})[,\s]+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?\]\s*([^:]+):\s*(.*)$/i;
  const androidRegex = /^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})[,\s]+\d{1,2}:\d{2}(?:\s*[AP]M)?\s*-\s*([^:]+):\s*(.*)$/i;
  const systemMsgRegex = /^(messages and calls are end-to-end encrypted|you created group|user added|user left|missed voice call|null)$/i;

  const rawMessages: { year: number; month: number; day: number; sender: string; dateStr: string }[] = [];
  const senderCounts: { [sender: string]: number } = {};
  
  let maxFirstVal = 0;
  let maxSecondVal = 0;

  for (const line of lines) {
    // Strip leading unseen characters like LTR mark \u200E or BOM
    const cleanedLine = line.replace(/^[\u200E\u200F\uFEFF]/, '').trim();
    let m = cleanedLine.match(iosRegex) || cleanedLine.match(androidRegex);
    if (m) {
      const v1 = parseInt(m[1], 10);
      const v2 = parseInt(m[2], 10);
      let y = parseInt(m[3], 10);
      if (y < 100) y += 2000;
      
      const sender = m[4].trim();
      const text = m[5]?.trim() || '';

      if (v1 > maxFirstVal) maxFirstVal = v1;
      if (v2 > maxSecondVal) maxSecondVal = v2;

      if (systemMsgRegex.test(sender) || text.includes('end-to-end encrypted') || text.includes('omitted')) {
        continue;
      }

      rawMessages.push({
        year: y,
        month: v1,
        day: v2,
        sender,
        dateStr: ''
      });
    }
  }

  const isUSFormat = maxFirstVal <= 12 && maxSecondVal > 12;

  // Filter for 2025 onwards and normalize date formats
  const filteredMessages: { date: string; year: number; month: number; day: number; sender: string }[] = [];
  
  for (const msg of rawMessages) {
    if (msg.year < 2025) continue;
    
    const m = isUSFormat ? msg.month : msg.day;
    const d = isUSFormat ? msg.day : msg.month;
    
    if (m < 1 || m > 12 || d < 1 || d > 31) continue;

    const dateStr = `${msg.year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    filteredMessages.push({ date: dateStr, year: msg.year, month: m, day: d, sender: msg.sender });
    
    senderCounts[msg.sender] = (senderCounts[msg.sender] || 0) + 1;
  }

  // Sort chronologically
  filteredMessages.sort((a, b) => a.date.localeCompare(b.date));

  let startDate = '2025-01-01';
  if (filteredMessages.length > 0) {
    startDate = filteredMessages[0].date;
  }
  const nowStr = new Date().toISOString().split('T')[0];
  const endDate = filteredMessages.length > 0 && filteredMessages[filteredMessages.length - 1].date > nowStr 
    ? filteredMessages[filteredMessages.length - 1].date 
    : (nowStr.startsWith('2025') || nowStr.startsWith('2026') ? nowStr : '2025-12-31');

  const dailyVolumeMap: { [date: string]: DailyVolume } = {};
  const startDt = new Date(startDate);
  const endDt = new Date(endDate);
  
  for (let dt = new Date(startDt); dt <= endDt; dt.setDate(dt.getDate() + 1)) {
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const dateKey = `${yyyy}-${mm}-${dd}`;
    const mIdx = dt.getMonth();
    const displayDate = `${MONTH_SHORT[mIdx]} ${dt.getDate()}, '${String(yyyy).slice(2)}`;
    
    dailyVolumeMap[dateKey] = {
      date: dateKey,
      displayDate,
      count: 0,
      senders: {},
      isGapDay: true
    };
  }

  for (const msg of filteredMessages) {
    if (!dailyVolumeMap[msg.date]) {
      const dt = new Date(msg.date);
      const mIdx = dt.getMonth();
      dailyVolumeMap[msg.date] = {
        date: msg.date,
        displayDate: `${MONTH_SHORT[mIdx]} ${dt.getDate()}, '${String(dt.getFullYear()).slice(2)}`,
        count: 0,
        senders: {},
        isGapDay: true
      };
    }
    dailyVolumeMap[msg.date].count += 1;
    dailyVolumeMap[msg.date].isGapDay = false;
    dailyVolumeMap[msg.date].senders[msg.sender] = (dailyVolumeMap[msg.date].senders[msg.sender] || 0) + 1;
  }

  const dailyVolume = Object.values(dailyVolumeMap).sort((a, b) => a.date.localeCompare(b.date));

  // Compute Streaks and Gap Periods
  let currentStreak = 0;
  let maxCommunicationStreak = 0;
  let currentGapLength = 0;
  let longestGapDays = 0;
  let gapStartDate: string | null = null;
  let gapEndDate: string | null = null;
  const gapPeriods: GapPeriod[] = [];
  let activeDaysCount = 0;
  let gapDaysCount = 0;

  for (const day of dailyVolume) {
    if (day.isGapDay) {
      gapDaysCount++;
      currentStreak = 0;
      if (currentGapLength === 0) {
        gapStartDate = day.date;
      }
      gapEndDate = day.date;
      currentGapLength++;
      if (currentGapLength > longestGapDays) {
        longestGapDays = currentGapLength;
      }
    } else {
      activeDaysCount++;
      currentStreak++;
      if (currentStreak > maxCommunicationStreak) {
        maxCommunicationStreak = currentStreak;
      }
      if (currentGapLength > 0 && gapStartDate) {
        gapPeriods.push({
          startDate: gapStartDate,
          endDate: gapEndDate || gapStartDate,
          daysCount: currentGapLength
        });
        currentGapLength = 0;
        gapStartDate = null;
        gapEndDate = null;
      }
    }
  }

  if (currentGapLength > 0 && gapStartDate) {
    gapPeriods.push({
      startDate: gapStartDate,
      endDate: dailyVolume[dailyVolume.length - 1].date,
      daysCount: currentGapLength
    });
  }

  gapPeriods.sort((a, b) => b.daysCount - a.daysCount);

  // Compute Monthly Volumes
  const monthlyMap: { [month: string]: MonthlyVolume } = {};
  for (const day of dailyVolume) {
    const mKey = day.date.substring(0, 7); // YYYY-MM
    if (!monthlyMap[mKey]) {
      const mIdx = parseInt(mKey.split('-')[1], 10) - 1;
      const yr = mKey.substring(0, 4);
      monthlyMap[mKey] = {
        month: mKey,
        monthName: `${MONTH_NAMES[mIdx]} ${yr}`,
        displayMonth: `${MONTH_SHORT[mIdx]} '${yr.slice(2)}`,
        count: 0,
        senders: {}
      };
    }
    monthlyMap[mKey].count += day.count;
    for (const [sender, count] of Object.entries(day.senders)) {
      monthlyMap[mKey].senders[sender] = (monthlyMap[mKey].senders[sender] || 0) + count;
    }
  }

  const monthlyVolume = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));

  const totalMessages = filteredMessages.length;
  const participants: Participant[] = Object.entries(senderCounts)
    .sort(([, a], [, b]) => b - a)
    .map(([name, count], index) => ({
      name,
      messageCount: count,
      percentage: totalMessages > 0 ? parseFloat(((count / totalMessages) * 100).toFixed(1)) : 0,
      color: PARTICIPANT_COLORS[index % PARTICIPANT_COLORS.length]
    }));

  // Auto-derive elegant conversational title if generic
  let finalTitle = chatTitle.replace(/[_-]/g, ' ');
  if (['chat', 'whatsapp conversation', 'export', 'messages'].includes(finalTitle.toLowerCase())) {
    if (participants.length >= 2) {
      const p1 = participants[0].name.split(' ')[0];
      const p2 = participants[1].name.split(' ')[0];
      finalTitle = `${p1} & ${p2}`;
    } else if (participants.length === 1) {
      finalTitle = `${participants[0].name} Chat Log`;
    }
  }

  return {
    title: finalTitle,
    totalMessages,
    activeDaysCount,
    gapDaysCount,
    maxCommunicationStreak,
    longestGapDays,
    participants,
    dailyVolume,
    monthlyVolume,
    gapPeriods,
    dateRange: {
      start: startDate,
      end: endDate
    }
  };
}
