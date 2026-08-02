#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';

const PARTICIPANT_COLORS = ['#FBCBBC', '#77A398', '#E6A390', '#3C8E7E', '#C27A68'];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseWhatsAppChat(rawText, chatTitle = 'WhatsApp Conversation') {
  const lines = rawText.split(/\r?\n/);
  const iosRegex = /^\[(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})[,\s]+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?\]\s*([^:]+):\s*(.*)$/i;
  const androidRegex = /^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})[,\s]+\d{1,2}:\d{2}(?:\s*[AP]M)?\s*-\s*([^:]+):\s*(.*)$/i;
  const systemMsgRegex = /^(messages and calls are end-to-end encrypted|you created group|user added|user left|missed voice call|null)$/i;

  const rawMessages = [];
  const senderCounts = {};
  let maxFirstVal = 0;
  let maxSecondVal = 0;

  for (const line of lines) {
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
      rawMessages.push({ year: y, month: v1, day: v2, sender });
    }
  }

  const isUSFormat = maxFirstVal <= 12 && maxSecondVal > 12;
  const filteredMessages = [];
  
  for (const msg of rawMessages) {
    if (msg.year < 2025) continue;
    const m = isUSFormat ? msg.month : msg.day;
    const d = isUSFormat ? msg.day : msg.month;
    if (m < 1 || m > 12 || d < 1 || d > 31) continue;
    const dateStr = `${msg.year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    filteredMessages.push({ date: dateStr, year: msg.year, month: m, day: d, sender: msg.sender });
    senderCounts[msg.sender] = (senderCounts[msg.sender] || 0) + 1;
  }

  filteredMessages.sort((a, b) => a.date.localeCompare(b.date));

  let startDate = '2025-01-01';
  if (filteredMessages.length > 0) {
    startDate = filteredMessages[0].date;
  }
  const nowStr = new Date().toISOString().split('T')[0];
  const endDate = filteredMessages.length > 0 && filteredMessages[filteredMessages.length - 1].date > nowStr 
    ? filteredMessages[filteredMessages.length - 1].date 
    : (nowStr.startsWith('2025') || nowStr.startsWith('2026') ? nowStr : '2025-12-31');

  const dailyVolumeMap = {};
  const startDt = new Date(startDate);
  const endDt = new Date(endDate);

  for (let dt = new Date(startDt); dt <= endDt; dt.setDate(dt.getDate() + 1)) {
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const dateKey = `${yyyy}-${mm}-${dd}`;
    const mIdx = dt.getMonth();
    const displayDate = `${MONTH_SHORT[mIdx]} ${dt.getDate()}, '${String(yyyy).slice(2)}`;
    dailyVolumeMap[dateKey] = { date: dateKey, displayDate, count: 0, senders: {}, isGapDay: true };
  }

  for (const msg of filteredMessages) {
    if (!dailyVolumeMap[msg.date]) {
      const dt = new Date(msg.date);
      const mIdx = dt.getMonth();
      dailyVolumeMap[msg.date] = {
        date: msg.date,
        displayDate: `${MONTH_SHORT[mIdx]} ${dt.getDate()}, '${String(dt.getFullYear()).slice(2)}`,
        count: 0, senders: {}, isGapDay: true
      };
    }
    dailyVolumeMap[msg.date].count += 1;
    dailyVolumeMap[msg.date].isGapDay = false;
    dailyVolumeMap[msg.date].senders[msg.sender] = (dailyVolumeMap[msg.date].senders[msg.sender] || 0) + 1;
  }

  const dailyVolume = Object.values(dailyVolumeMap).sort((a, b) => a.date.localeCompare(b.date));

  let currentStreak = 0;
  let maxCommunicationStreak = 0;
  let currentGapLength = 0;
  let longestGapDays = 0;
  let gapStartDate = null;
  let gapEndDate = null;
  const gapPeriods = [];
  let activeDaysCount = 0;
  let gapDaysCount = 0;

  for (const day of dailyVolume) {
    if (day.isGapDay) {
      gapDaysCount++;
      currentStreak = 0;
      if (currentGapLength === 0) gapStartDate = day.date;
      gapEndDate = day.date;
      currentGapLength++;
      if (currentGapLength > longestGapDays) longestGapDays = currentGapLength;
    } else {
      activeDaysCount++;
      currentStreak++;
      if (currentStreak > maxCommunicationStreak) maxCommunicationStreak = currentStreak;
      if (currentGapLength > 0 && gapStartDate) {
        gapPeriods.push({ startDate: gapStartDate, endDate: gapEndDate || gapStartDate, daysCount: currentGapLength });
        currentGapLength = 0; gapStartDate = null; gapEndDate = null;
      }
    }
  }
  if (currentGapLength > 0 && gapStartDate) {
    gapPeriods.push({ startDate: gapStartDate, endDate: gapEndDate || gapStartDate, daysCount: currentGapLength });
  }
  gapPeriods.sort((a, b) => b.daysCount - a.daysCount);

  const monthlyMap = {};
  for (const day of dailyVolume) {
    const mKey = day.date.substring(0, 7);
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
    for (const [s, c] of Object.entries(day.senders)) {
      monthlyMap[mKey].senders[s] = (monthlyMap[mKey].senders[s] || 0) + c;
    }
  }
  const monthlyVolume = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));

  const totalMessages = filteredMessages.length;
  const participants = Object.entries(senderCounts)
    .sort(([, a], [, b]) => b - a)
    .map(([name, count], index) => ({
      name, messageCount: count,
      percentage: totalMessages > 0 ? parseFloat(((count / totalMessages) * 100).toFixed(1)) : 0,
      color: PARTICIPANT_COLORS[index % PARTICIPANT_COLORS.length]
    }));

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
    totalMessages, activeDaysCount, gapDaysCount, maxCommunicationStreak, longestGapDays,
    participants, dailyVolume, monthlyVolume, gapPeriods,
    dateRange: { start: startDate, end: endDate }
  };
}

async function run() {
  const inputPath = process.argv[2];
  const outputPath = process.argv[3] || './public/chat-stats.json';

  if (!inputPath) {
    console.error('❌ Error: Please specify a path to your WhatsApp .zip or .txt export file.');
    console.error('Usage: node scripts/parse-chat.mjs path/to/chat.zip [output.json]');
    process.exit(1);
  }

  try {
    const absoluteInput = path.resolve(inputPath);
    console.log(`Analyzing chat export from: ${absoluteInput}...`);
    let stats;
    const title = path.basename(inputPath, path.extname(inputPath));

    if (inputPath.endsWith('.zip')) {
      const data = fs.readFileSync(absoluteInput);
      const zip = await JSZip.loadAsync(data);
      const txtFile = Object.keys(zip.files).find(n => n.endsWith('.txt') && !n.startsWith('__MACOSX'));
      if (!txtFile) throw new Error('No .txt file found inside the ZIP Archive');
      const text = await zip.files[txtFile].async('string');
      stats = parseWhatsAppChat(text, title);
    } else if (inputPath.endsWith('.txt')) {
      const text = fs.readFileSync(absoluteInput, 'utf-8');
      stats = parseWhatsAppChat(text, title);
    } else {
      throw new Error('Unsupported file extension. Only .zip or .txt allowed.');
    }

    fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
    fs.writeFileSync(path.resolve(outputPath), JSON.stringify(stats, null, 2));
    console.log(`✅ Success! Anonymous aggregate statistics written to ${outputPath}`);
    console.log(`Title: ${stats.title} | Total 2025+ Messages: ${stats.totalMessages} | Active Days: ${stats.activeDaysCount} | Gap Days: ${stats.gapDaysCount}`);
  } catch (err) {
    console.error('❌ Error processing chat export:', err.message);
    process.exit(1);
  }
}

run();
