import type { ChatStats, GapPeriod, Participant, MonthlyVolume, TimeframeFilter } from '../types/chat';

const PARTICIPANT_COLORS = ['#FBCBBC', '#77A398', '#E6A390', '#3C8E7E', '#C27A68'];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function filterStatsByTimeframe(rawStats: ChatStats, filter: TimeframeFilter): ChatStats {
  if (filter.type === 'ALL' || (!filter.year && !filter.startDate && !filter.endDate)) {
    return rawStats;
  }

  let filteredDaily = rawStats.dailyVolume;

  if (filter.type === 'YEAR' && filter.year) {
    filteredDaily = rawStats.dailyVolume.filter(d => d.date.startsWith(filter.year!));
  } else if (filter.type === 'CUSTOM' && filter.startDate && filter.endDate) {
    filteredDaily = rawStats.dailyVolume.filter(d => d.date >= filter.startDate! && d.date <= filter.endDate!);
  }
  
  if (filteredDaily.length === 0) {
    return {
      ...rawStats,
      totalMessages: 0,
      activeDaysCount: 0,
      gapDaysCount: 0,
      maxCommunicationStreak: 0,
      longestGapDays: 0,
      dailyVolume: [],
      monthlyVolume: [],
      gapPeriods: [],
      participants: rawStats.participants.map(p => ({ ...p, messageCount: 0, percentage: 0 }))
    };
  }

  const monthlyMap: { [month: string]: MonthlyVolume } = {};
  for (const day of filteredDaily) {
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
    for (const [sender, count] of Object.entries(day.senders || {})) {
      monthlyMap[mKey].senders[sender] = (monthlyMap[mKey].senders[sender] || 0) + count;
    }
  }

  const filteredMonthly = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));

  let activeDaysCount = 0;
  let gapDaysCount = 0;
  let currentStreak = 0;
  let maxCommunicationStreak = 0;
  let currentGapLength = 0;
  let longestGapDays = 0;
  let gapStartDate: string | null = null;
  let gapEndDate: string | null = null;
  const gapPeriods: GapPeriod[] = [];
  const senderCounts: { [name: string]: number } = {};

  for (const day of filteredDaily) {
    for (const [sender, count] of Object.entries(day.senders || {})) {
      senderCounts[sender] = (senderCounts[sender] || 0) + count;
    }

    if (day.isGapDay || day.count === 0) {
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

  if (currentGapLength > 0 && gapStartDate && filteredDaily.length > 0) {
    gapPeriods.push({
      startDate: gapStartDate,
      endDate: gapEndDate || gapStartDate,
      daysCount: currentGapLength
    });
  }

  gapPeriods.sort((a, b) => b.daysCount - a.daysCount);

  const totalMessages = Object.values(senderCounts).reduce((acc, count) => acc + count, 0);

  const participants: Participant[] = Object.entries(senderCounts)
    .sort(([, a], [, b]) => b - a)
    .map(([name, count], index) => ({
      name,
      messageCount: count,
      percentage: totalMessages > 0 ? parseFloat(((count / totalMessages) * 100).toFixed(1)) : 0,
      color: PARTICIPANT_COLORS[index % PARTICIPANT_COLORS.length]
    }));

  const startDate = filteredDaily[0]?.date || rawStats.dateRange.start;
  const endDate = filteredDaily[filteredDaily.length - 1]?.date || rawStats.dateRange.end;

  return {
    title: rawStats.title,
    totalMessages,
    activeDaysCount,
    gapDaysCount,
    maxCommunicationStreak,
    longestGapDays,
    participants,
    dailyVolume: filteredDaily,
    monthlyVolume: filteredMonthly,
    gapPeriods,
    dateRange: {
      start: startDate,
      end: endDate
    }
  };
}
