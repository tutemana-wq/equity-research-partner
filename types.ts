export interface Ticker {
  symbol: string;
  companyName: string;
}

export interface ReportItem {
  id: string;
  ticker: string;
  companyName: string;
  headline: string;
  summaryPoints: string[];
  sourceUrl: string | null;
  date: string;
  type: 'SEC' | 'NEWS' | 'NO_NEWS';
  isRelevant: boolean;
}

export interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'error' | 'success';
}

export interface AppSettings {
  geminiApiKey: string;
  secApiKey: string;
  tavilyApiKey: string;
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  WATCHLIST = 'WATCHLIST',
  SETTINGS = 'SETTINGS',
}