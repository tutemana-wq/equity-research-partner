import React from 'react';
import { Ticker, ReportItem, AppSettings, LogEntry } from '../types';
import { generateSummary } from './geminiService';

// Mock data generation for demo purposes if keys aren't provided
const MOCK_SEC_DATA = (ticker: string) => `
Item 8.01 Other Events.
On October 25, 2024, ${ticker} announced a definitive agreement to acquire CompetitorX for $2.5B in cash. This acquisition is expected to be accretive to earnings by 2026 but introduces significant integration risks and regulatory hurdles in the EU.
`;

const MOCK_NEWS_DATA = (ticker: string) => `
Source 1: Title: CEO Interview on CNBC
URL: https://example.com/news
Key content: The CEO mentioned that supply chain headwinds are expected to persist through Q4, potentially impacting gross margins by 200 basis points.
`;

// Helper to log messages
const log = (
  msg: string, 
  type: 'info' | 'error' | 'success', 
  setLogs: React.Dispatch<React.SetStateAction<LogEntry[]>>
) => {
  setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), message: msg, type }]);
};

export const runPipeline = async (
  tickers: Ticker[],
  settings: AppSettings,
  setLogs: React.Dispatch<React.SetStateAction<LogEntry[]>>,
  onReportGenerated: (report: ReportItem) => void
) => {
  log("Starting Daily Micro-Cap Intelligence Briefing pipeline...", "info", setLogs);

  for (const ticker of tickers) {
    log(`Processing ${ticker.companyName} (${ticker.symbol})...`, "info", setLogs);
    let newsFound = false;

    // --- 1. SEC Filings Simulation ---
    try {
      log(`Querying SEC-API for recent 8-K filings for ${ticker.symbol}...`, "info", setLogs);
      
      // In a real app, we would fetch from SEC API here.
      // For this demo, we check if we have a Key. If not, we simulate.
      // If we have a key, we'd do a real fetch (omitted for brevity/CORS issues in pure frontend).
      // We will simulate a "hit" for the first ticker and "miss" for others to show UI states.
      
      await new Promise(r => setTimeout(r, 1000)); // Simulate network latency

      const hasSecData = Math.random() > 0.5; // Randomly find SEC data
      
      if (hasSecData) {
        log(`Found new 8-K for ${ticker.symbol}. Analyzing with Gemini...`, "info", setLogs);
        
        let summary = "SKIP";
        if (process.env.API_KEY) {
           // Real AI call
           summary = await generateSummary(
             MOCK_SEC_DATA(ticker.companyName), 
             ticker.symbol, 
             ticker.companyName, 
             'SEC'
            );
        } else {
           // Mock AI response
           summary = `- Significant integration risks regarding the recent $2.5B acquisition.
- Regulatory hurdles in the EU may delay closing until late 2025.
- Short-term cash flow constraints expected due to deal financing.`;
        }

        if (summary.includes("SKIP")) {
           log(`Gemini gatekeeper returned SKIP for SEC filing.`, "info", setLogs);
        } else {
           const report: ReportItem = {
             id: crypto.randomUUID(),
             ticker: ticker.symbol,
             companyName: ticker.companyName,
             headline: `SEC Form 8-K - ${ticker.companyName}`,
             summaryPoints: summary.split('\n').filter(line => line.trim().startsWith('-')).map(s => s.replace('- ', '')),
             sourceUrl: "https://sec.gov/edgar/example",
             date: new Date().toISOString(),
             type: 'SEC',
             isRelevant: true
           };
           onReportGenerated(report);
           newsFound = true;
           log(`Saved SEC report for ${ticker.symbol}.`, "success", setLogs);
        }
      } else {
        log(`No recent 8-K filings found for ${ticker.symbol}.`, "info", setLogs);
      }

    } catch (e: any) {
      log(`Error processing SEC data: ${e.message}`, "error", setLogs);
    }

    // --- 2. Web Search Simulation ---
    if (!newsFound) {
      try {
        log(`Searching Web/IR for ${ticker.symbol}...`, "info", setLogs);
        await new Promise(r => setTimeout(r, 800));

        const hasNewsData = Math.random() > 0.6;

        if (hasNewsData) {
          log(`Found recent news. Summarizing...`, "info", setLogs);
           let summary = "SKIP";
           
           if (process.env.API_KEY) {
             summary = await generateSummary(
               MOCK_NEWS_DATA(ticker.companyName),
               ticker.symbol,
               ticker.companyName,
               'NEWS'
             );
           } else {
             summary = `- CEO reports supply chain headwinds persisting through Q4.
- Gross margin impact estimated at 200 basis points.
- Inventory buildup observed in channel partners.`;
           }

           if (!summary.includes("SKIP")) {
             const report: ReportItem = {
               id: crypto.randomUUID(),
               ticker: ticker.symbol,
               companyName: ticker.companyName,
               headline: `Latest Market News - ${ticker.companyName}`,
               summaryPoints: summary.split('\n').filter(line => line.trim().startsWith('-')).map(s => s.replace('- ', '')),
               sourceUrl: "https://finance.yahoo.com/example",
               date: new Date().toISOString(),
               type: 'NEWS',
               isRelevant: true
             };
             onReportGenerated(report);
             newsFound = true;
             log(`Saved News report for ${ticker.symbol}.`, "success", setLogs);
           }
        }
      } catch (e: any) {
         log(`Error processing News data: ${e.message}`, "error", setLogs);
      }
    }

    // --- 3. No News Fallback ---
    if (!newsFound) {
       log(`No material events found for ${ticker.symbol}.`, "info", setLogs);
       const report: ReportItem = {
         id: crypto.randomUUID(),
         ticker: ticker.symbol,
         companyName: ticker.companyName,
         headline: `No News`,
         summaryPoints: ["No material SEC filings or relevant news found in the last 72 hours."],
         sourceUrl: null,
         date: new Date().toISOString(),
         type: 'NO_NEWS',
         isRelevant: false
       };
       onReportGenerated(report);
    }
  }

  log("Pipeline completed.", "success", setLogs);
};