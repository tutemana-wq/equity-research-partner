import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ReportCard from './components/ReportCard';
import Terminal from './components/Terminal';
import { Ticker, ReportItem, View, AppSettings, LogEntry } from './types';
import { runPipeline } from './services/pipeline';
import { Play, Plus, Trash2, Search, Save } from 'lucide-react';

const DEFAULT_TICKERS: Ticker[] = [
  { symbol: 'TSLA', companyName: 'Tesla Inc.' },
  { symbol: 'PLTR', companyName: 'Palantir Technologies' },
  { symbol: 'SOFI', companyName: 'SoFi Technologies' },
  { symbol: 'NVDA', companyName: 'NVIDIA Corp' },
  { symbol: 'IONQ', companyName: 'IonQ Inc' }
];

const App: React.FC = () => {
  const [currentView, setView] = useState<View>(View.DASHBOARD);
  const [tickers, setTickers] = useState<Ticker[]>(() => {
    const saved = localStorage.getItem('marketpulse_tickers');
    return saved ? JSON.parse(saved) : DEFAULT_TICKERS;
  });
  
  const [reports, setReports] = useState<ReportItem[]>(() => {
    const saved = localStorage.getItem('marketpulse_reports');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('marketpulse_settings');
    return saved ? JSON.parse(saved) : { geminiApiKey: '', secApiKey: '', tavilyApiKey: '' };
  });

  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [newTickerInput, setNewTickerInput] = useState('');

  // Persist state changes
  useEffect(() => localStorage.setItem('marketpulse_tickers', JSON.stringify(tickers)), [tickers]);
  useEffect(() => localStorage.setItem('marketpulse_reports', JSON.stringify(reports)), [reports]);
  useEffect(() => localStorage.setItem('marketpulse_settings', JSON.stringify(settings)), [settings]);

  const handleRunPipeline = async () => {
    setIsRunning(true);
    setLogs([]); // Clear logs
    setReports([]); // Clear old reports
    
    // Switch to Dashboard to see results
    setView(View.DASHBOARD);

    await runPipeline(tickers, settings, setLogs, (newReport) => {
      setReports(prev => [newReport, ...prev]);
    });

    setIsRunning(false);
  };

  const addTicker = () => {
    if (newTickerInput.trim()) {
      const symbol = newTickerInput.toUpperCase();
      setTickers([...tickers, { symbol, companyName: symbol }]); // Ideally fetch company name
      setNewTickerInput('');
    }
  };

  const removeTicker = (symbol: string) => {
    setTickers(tickers.filter(t => t.symbol !== symbol));
  };

  return (
    <div className="flex h-screen bg-gray-950 text-slate-200">
      <Sidebar currentView={currentView} setView={setView} />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Header */}
        <header className="h-16 border-b border-gray-800 bg-gray-950/80 backdrop-blur flex items-center justify-between px-8 z-10">
          <h2 className="text-xl font-semibold text-white">
            {currentView === View.DASHBOARD && 'Daily Briefing'}
            {currentView === View.WATCHLIST && 'Manage Watchlist'}
            {currentView === View.SETTINGS && 'System Settings'}
          </h2>

          <div className="flex items-center gap-4">
            {currentView === View.DASHBOARD && (
              <button
                onClick={handleRunPipeline}
                disabled={isRunning}
                className={`flex items-center gap-2 px-5 py-2 rounded-full font-medium transition-all ${
                  isRunning 
                    ? 'bg-gray-800 text-gray-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20'
                }`}
              >
                {isRunning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Generate Report
                  </>
                )}
              </button>
            )}
          </div>
        </header>

        {/* Content Area */}
        <div className={`flex-1 overflow-y-auto p-8 pb-32 ${isRunning ? 'opacity-50 pointer-events-none' : ''}`}>
          
          {/* DASHBOARD VIEW */}
          {currentView === View.DASHBOARD && (
            <div className="max-w-3xl mx-auto">
              {reports.length === 0 && !isRunning && (
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Search className="w-10 h-10 text-gray-700" />
                  </div>
                  <h3 className="text-xl font-medium text-gray-300 mb-2">No Reports Generated</h3>
                  <p className="text-gray-500 max-w-md mx-auto">
                    Click "Generate Report" to fetch the latest filings and news for your watchlist.
                  </p>
                </div>
              )}
              
              {reports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </div>
          )}

          {/* WATCHLIST VIEW */}
          {currentView === View.WATCHLIST && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-medium text-white mb-4">Add Company</h3>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={newTickerInput}
                    onChange={(e) => setNewTickerInput(e.target.value)}
                    placeholder="Enter Ticker Symbol (e.g. AAPL)"
                    className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 transition-colors"
                    onKeyDown={(e) => e.key === 'Enter' && addTicker()}
                  />
                  <button 
                    onClick={addTicker}
                    className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {tickers.map((ticker) => (
                  <div key={ticker.symbol} className="flex items-center justify-between bg-gray-900/50 border border-gray-800/50 p-4 rounded-lg hover:border-gray-700 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-sm font-bold text-gray-400">
                        {ticker.symbol[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-200">{ticker.symbol}</h4>
                        <p className="text-sm text-gray-500">{ticker.companyName}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => removeTicker(ticker.symbol)}
                      className="text-gray-600 hover:text-red-400 transition-colors p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS VIEW */}
          {currentView === View.SETTINGS && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h3 className="text-lg font-medium text-white mb-6">API Configuration</h3>
                
                <div className="space-y-6">
                  {/* Gemini API Key input removed to comply with security guidelines */}

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">SEC API Key (Optional)</label>
                    <input 
                      type="password"
                      value={settings.secApiKey}
                      onChange={(e) => setSettings({...settings, secApiKey: e.target.value})}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="sec_..."
                    />
                     <p className="text-xs text-gray-600 mt-1">If empty, simulated data is used.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">Tavily API Key (Optional)</label>
                    <input 
                      type="password"
                      value={settings.tavilyApiKey}
                      onChange={(e) => setSettings({...settings, tavilyApiKey: e.target.value})}
                      className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="tvly-..."
                    />
                    <p className="text-xs text-gray-600 mt-1">If empty, simulated data is used.</p>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-800 flex justify-end">
                    <button className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-500 transition-colors">
                      <Save className="w-4 h-4" />
                      Save Settings
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Terminal / Logs Overlay */}
        <Terminal logs={logs} isOpen={isRunning || logs.length > 0} />
      </main>
    </div>
  );
};

export default App;