export interface DailyVolume {
  date: string;       // YYYY-MM-DD
  displayDate: string;// e.g., "Aug 7, '25"
  count: number;      // Total messages on this day
  senders: { [name: string]: number };
  isGapDay: boolean;  // true if count === 0
}

export interface MonthlyVolume {
  month: string;      // YYYY-MM
  monthName: string;  // e.g., "August 2025"
  displayMonth: string; // e.g., "Aug '25"
  count: number;
  senders: { [name: string]: number };
}

export interface Participant {
  name: string;
  messageCount: number;
  percentage: number;
  color: string;
}

export interface GapPeriod {
  startDate: string;  // start of silence
  endDate: string;    // end of silence
  daysCount: number;  // length of silence in days
}

export interface ChatStats {
  title: string;
  totalMessages: number;
  activeDaysCount: number;
  gapDaysCount: number;
  maxCommunicationStreak: number;
  longestGapDays: number;
  participants: Participant[];
  dailyVolume: DailyVolume[];
  monthlyVolume: MonthlyVolume[];
  gapPeriods: GapPeriod[];
  dateRange: {
    start: string;
    end: string;
  };
}

export interface TimeframeFilter {
  type: 'ALL' | 'YEAR' | 'CUSTOM';
  year?: string;
  startDate?: string; // YYYY-MM-DD
  endDate?: string;   // YYYY-MM-DD
}
