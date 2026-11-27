import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Papa from 'papaparse';
import { StationedAdvisor, VirtualAdvisor } from '../types';
import { parseRawRows, parseCsvText, formatKpiDisplay } from '../utils/sheetParser';
import { syncAllSheetsData, PRIMARY_DEFAULT_SHEET } from '../utils/sheetSync';
import { 
  FileSpreadsheet, 
  Upload, 
  RefreshCw, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Clipboard, 
  Sparkles, 
  Layers, 
  HelpCircle,
  Eye
} from 'lucide-react';
import { KaizenLogo } from './KaizenLogo';

interface GoogleSheetSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportStationedData: (data: StationedAdvisor[], replace?: boolean) => void;
  onImportVirtualData: (data: VirtualAdvisor[], replace?: boolean) => void;
  sheetUrl?: string;
  onUpdateSheetUrl?: (newUrl: string) => void;
}

export const GoogleSheetSyncModal: React.FC<GoogleSheetSyncModalProps> = ({
  isOpen,
  onClose,
  onImportStationedData,
  onImportVirtualData,
  sheetUrl: externalSheetUrl,
  onUpdateSheetUrl,
}) => {
  const defaultSheetUrl = 'https://docs.google.com/spreadsheets/d/1r0_mnl6zERztFzIVU54RvwZ2z5kRVRf2JWLoGUrDzys/edit#gid=0';
  
  const [syncMode, setSyncMode] = useState<'paste' | 'url' | 'upload'>('url');
  const [targetTeam, setTargetTeam] = useState<'auto' | 'stationed' | 'virtual'>('auto');
  const [sheetUrl, setSheetUrl] = useState(externalSheetUrl || defaultSheetUrl);
  const [pastedText, setPastedText] = useState('');
  const [importOption, setImportOption] = useState<'replace' | 'append'>('replace');

  // Quick Sheet Presets
  const sheetPresets = [
    {
      name: 'Primary Kaizen Live Sheet (Stationed & Virtual)',
      url: 'https://docs.google.com/spreadsheets/d/1r0_mnl6zERztFzIVU54RvwZ2z5kRVRf2JWLoGUrDzys/edit#gid=0',
      badge: 'All Teams Live'
    },
    {
      name: 'Virtual Team Tab (gid=1487776310)',
      url: 'https://docs.google.com/spreadsheets/d/1r0_mnl6zERztFzIVU54RvwZ2z5kRVRf2JWLoGUrDzys/edit#gid=1487776310',
      badge: 'Virtual Team'
    },
    {
      name: 'Stationed Team Tab (gid=0)',
      url: 'https://docs.google.com/spreadsheets/d/1r0_mnl6zERztFzIVU54RvwZ2z5kRVRf2JWLoGUrDzys/edit#gid=0',
      badge: 'Stationed Team'
    }
  ];
  
  const [syncing, setSyncing] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Preview state
  const [previewStationed, setPreviewStationed] = useState<StationedAdvisor[] | null>(null);
  const [previewVirtual, setPreviewVirtual] = useState<VirtualAdvisor[] | null>(null);

  if (!isOpen) return null;

  const processRows = (rows: any[]) => {
    if (!rows || rows.length === 0) {
      setErrorMsg('No data rows found. Please check table headers or copy-paste range.');
      setSyncing(false);
      return;
    }

    const result = parseRawRows(rows, targetTeam);

    if (result.virtual.length > 0) {
      setPreviewVirtual(result.virtual);
      setPreviewStationed(null);
      setSuccessMsg(`Successfully parsed ${result.virtual.length} Virtual Advisor records. Review preview below and click Apply.`);
    } else if (result.stationed.length > 0) {
      setPreviewStationed(result.stationed);
      setPreviewVirtual(null);
      setSuccessMsg(`Successfully parsed ${result.stationed.length} Stationed Advisor records. Review preview below and click Apply.`);
    } else {
      setErrorMsg(result.error || 'Failed to detect valid advisor columns in provided data.');
      setPreviewStationed(null);
      setPreviewVirtual(null);
    }

    setSyncing(false);
  };

  const handleFetchSheet = async (overrideUrl?: string) => {
    const urlToFetch = overrideUrl || sheetUrl;
    setSyncing(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    setPreviewStationed(null);
    setPreviewVirtual(null);

    if (onUpdateSheetUrl) {
      onUpdateSheetUrl(urlToFetch);
    }

    try {
      const syncResult = await syncAllSheetsData(urlToFetch);

      if (!syncResult.success) {
        throw new Error(syncResult.error || 'Failed to fetch Google Sheet data.');
      }

      const allStationed = syncResult.stationed;
      const allVirtual = syncResult.virtual;

      if (allStationed.length > 0 && allVirtual.length > 0) {
        setPreviewStationed(allStationed);
        setPreviewVirtual(allVirtual);
        setSuccessMsg(`Successfully connected & parsed ${allStationed.length} Stationed Advisors & ${allVirtual.length} Virtual Advisors!`);
      } else if (allVirtual.length > 0) {
        setPreviewVirtual(allVirtual);
        setPreviewStationed(null);
        setSuccessMsg(`Successfully connected & parsed ${allVirtual.length} Virtual Advisors!`);
      } else if (allStationed.length > 0) {
        setPreviewStationed(allStationed);
        setPreviewVirtual(null);
        setSuccessMsg(`Successfully connected & parsed ${allStationed.length} Stationed Advisors!`);
      } else {
        setErrorMsg('Connected sheet URL, but no valid advisor rows were detected. If this sheet is private, copy cells and paste in "Paste Sheet Cells".');
      }

      setSyncing(false);
    } catch (err: any) {
      console.warn('Sheets proxy warning:', err);
      setErrorMsg(err?.message || 'Failed to fetch sheet data.');
      setSyncing(false);
    }
  };

  const handleParsePastedText = async () => {
    if (!pastedText.trim()) {
      setErrorMsg('Please paste text copied directly from your Google Sheet or Excel.');
      return;
    }

    setSyncing(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    const parsed = await parseCsvText(pastedText, targetTeam);

    if (parsed.stationed.length > 0 && parsed.virtual.length > 0) {
      setPreviewStationed(parsed.stationed);
      setPreviewVirtual(parsed.virtual);
      setSuccessMsg(`Parsed ${parsed.stationed.length} Stationed Advisors & ${parsed.virtual.length} Virtual Advisors!`);
    } else if (parsed.virtual.length > 0) {
      setPreviewVirtual(parsed.virtual);
      setPreviewStationed(null);
      setSuccessMsg(`Parsed ${parsed.virtual.length} Virtual Advisors!`);
    } else if (parsed.stationed.length > 0) {
      setPreviewStationed(parsed.stationed);
      setPreviewVirtual(null);
      setSuccessMsg(`Parsed ${parsed.stationed.length} Stationed Advisors!`);
    } else {
      setErrorMsg(parsed.error || 'Failed to detect valid advisor columns in pasted text.');
    }

    setSyncing(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSyncing(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const parsed = await parseCsvText(text, targetTeam);

      if (parsed.stationed.length > 0 && parsed.virtual.length > 0) {
        setPreviewStationed(parsed.stationed);
        setPreviewVirtual(parsed.virtual);
        setSuccessMsg(`Parsed ${parsed.stationed.length} Stationed Advisors & ${parsed.virtual.length} Virtual Advisors from file!`);
      } else if (parsed.virtual.length > 0) {
        setPreviewVirtual(parsed.virtual);
        setPreviewStationed(null);
        setSuccessMsg(`Parsed ${parsed.virtual.length} Virtual Advisors from file!`);
      } else if (parsed.stationed.length > 0) {
        setPreviewStationed(parsed.stationed);
        setPreviewVirtual(null);
        setSuccessMsg(`Parsed ${parsed.stationed.length} Stationed Advisors from file!`);
      } else {
        setErrorMsg(parsed.error || 'Failed to detect valid advisor columns in file.');
      }

      setSyncing(false);
    };
    reader.readAsText(file);
  };

  const handleApplyImport = () => {
    const isReplace = importOption === 'replace';
    let applied = false;

    if (previewStationed && previewStationed.length > 0) {
      onImportStationedData(previewStationed, isReplace);
      applied = true;
    }
    
    if (previewVirtual && previewVirtual.length > 0) {
      onImportVirtualData(previewVirtual, isReplace);
      applied = true;
    }

    if (applied) {
      onClose();
    } else {
      setErrorMsg('No parsed advisor data to apply.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-900/50 dark:bg-slate-950/75 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto text-slate-900 dark:text-slate-100"
          >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <KaizenLogo size="sm" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Sync Data from Google Sheets</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Kaizen Team Live Metrics &amp; Advisory Performance Sync</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Target Team & Sync Method Tabs */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-200 dark:border-slate-700/80">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">Target Advisory Team:</span>
            <div className="flex items-center gap-1 text-xs">
              <button
                type="button"
                onClick={() => setTargetTeam('auto')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  targetTeam === 'auto'
                    ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 border border-slate-200 dark:border-slate-700 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Auto Detect
              </button>
              <button
                type="button"
                onClick={() => setTargetTeam('stationed')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  targetTeam === 'stationed'
                    ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 border border-slate-200 dark:border-slate-700 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Stationed Team
              </button>
              <button
                type="button"
                onClick={() => setTargetTeam('virtual')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  targetTeam === 'virtual'
                    ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 border border-slate-200 dark:border-slate-700 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Virtual Team
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <button
              onClick={() => setSyncMode('paste')}
              className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                syncMode === 'paste'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs border border-slate-200 dark:border-slate-700'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Clipboard className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Paste Sheet Cells (Ctrl+C)</span>
            </button>
            <button
              onClick={() => setSyncMode('url')}
              className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                syncMode === 'url'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs border border-slate-200 dark:border-slate-700'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Sheet Link URL</span>
            </button>
            <button
              onClick={() => setSyncMode('upload')}
              className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                syncMode === 'upload'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs border border-slate-200 dark:border-slate-700'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Upload CSV</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Sheet URL */}
        {syncMode === 'url' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-900 dark:text-white">Google Sheet Shareable URL</label>
              <span className="text-[10px] text-sky-600 dark:text-sky-400 font-mono font-bold">Select preset or paste URL</span>
            </div>

            {/* Quick Sheet Link Presets */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Available Connected Sheets:</span>
              <div className="grid grid-cols-1 gap-1.5">
                {sheetPresets.map((preset) => {
                  const isSelected = sheetUrl.includes(preset.url.split('/d/')[1]?.substring(0, 15) || '');
                  return (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => {
                        setSheetUrl(preset.url);
                        handleFetchSheet(preset.url);
                      }}
                      className={`text-left p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all text-xs cursor-pointer ${
                        isSelected 
                          ? 'bg-sky-50/80 border-sky-500 text-sky-700 dark:bg-sky-950/50 dark:border-sky-500 dark:text-sky-300 ring-1 ring-sky-500/30' 
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-100 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileSpreadsheet className={`w-4 h-4 shrink-0 ${isSelected ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400'}`} />
                        <span className="font-bold truncate">{preset.name}</span>
                      </div>
                      <span className={`text-[9px] px-2 py-0.5 rounded-md font-bold shrink-0 ${
                        isSelected
                          ? 'bg-[var(--brand-primary)] text-white'
                          : 'bg-white border border-slate-200 text-slate-600 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400'
                      }`}>
                        {preset.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <input
                type="text"
                value={sheetUrl}
                onChange={(e) => setSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="w-full bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-sky-500"
              />
              <button
                onClick={() => handleFetchSheet()}
                disabled={syncing}
                className="bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 whitespace-nowrap shadow-xs transition-all shrink-0 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>Fetch Sheet</span>
              </button>
            </div>
            <div className="flex items-start gap-2 bg-sky-50/70 dark:bg-sky-950/40 p-2.5 rounded-lg border border-sky-200 dark:border-sky-800/60 text-[11px] text-slate-800 dark:text-slate-200">
              <HelpCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <span>Ensure your Google Sheet link is set to <strong>&ldquo;Anyone with the link can view&rdquo;</strong>. If your sheet is internal/private, switch to the <strong>&ldquo;Paste Sheet Cells&rdquo;</strong> tab to copy-paste rows in 1 click!</span>
            </div>
          </div>
        )}

        {/* Tab 2: Direct Paste TSV/CSV */}
        {syncMode === 'paste' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-900 dark:text-white">Copy &amp; Paste Google Sheet Data</label>
              <span className="text-[10px] text-sky-600 dark:text-sky-400 font-mono font-bold">Select cells in Google Sheets -&gt; Ctrl+C -&gt; Paste below</span>
            </div>
            <textarea
              rows={5}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste header row and data rows here directly from Google Sheets or Excel...
Example:
Station Advisor	Avg Reach	Avg Talktime	CE Count	Avg Exam Mark	Final Sales Data
Tariqul Islam	142	03:45:20	28	92.5	245000"
              className="w-full bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 font-mono focus:outline-none focus:border-sky-500"
            />
            <button
              onClick={handleParsePastedText}
              disabled={syncing || !pastedText.trim()}
              className="w-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Parse &amp; Process Copied Rows</span>
            </button>
          </div>
        )}

        {/* Tab 3: CSV File Upload */}
        {syncMode === 'upload' && (
          <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-sky-500 dark:hover:border-sky-400 rounded-xl p-6 text-center bg-slate-50 dark:bg-slate-800/40 transition-colors space-y-2">
            <Upload className="w-8 h-8 text-sky-600 dark:text-sky-400 mx-auto" />
            <p className="text-xs font-semibold text-slate-900 dark:text-white">Upload CSV File directly</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Supports exported .csv sheets matching Kaizen Team column names</p>
            <label className="mt-2 inline-block bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-sky-700 dark:text-sky-300 border border-slate-200 dark:border-slate-700 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer transition-all shadow-xs">
              Browse CSV File
              <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        )}

        {/* Import Mode Selection */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
            <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Dashboard Sync Strategy:</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-800 dark:text-slate-200">
              <input
                type="radio"
                name="importOption"
                checked={importOption === 'replace'}
                onChange={() => setImportOption('replace')}
                className="accent-sky-600"
              />
              <span className="font-medium">Replace Existing Records</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-800 dark:text-slate-200">
              <input
                type="radio"
                name="importOption"
                checked={importOption === 'append'}
                onChange={() => setImportOption('append')}
                className="accent-sky-600"
              />
              <span className="font-medium">Append to Current Table</span>
            </label>
          </div>
        </div>

        {/* Notifications */}
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-200 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <div className="space-y-1">
              <p className="font-semibold">{errorMsg}</p>
            </div>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="font-medium">{successMsg}</span>
          </div>
        )}

        {/* Live Parsed Preview Table */}
        {(previewStationed || previewVirtual) && (
          <div className="space-y-2 border border-slate-200 dark:border-slate-700 rounded-xl p-3 bg-slate-50 dark:bg-slate-800/50">
            <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white pb-1 border-b border-slate-200 dark:border-slate-700">
              <span className="flex items-center gap-1.5 text-sky-700 dark:text-sky-400">
                <Eye className="w-3.5 h-3.5" />
                <span>Parsed Data Preview ({previewStationed ? 'Stationed Team' : 'Virtual Team'})</span>
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                {previewStationed ? `${previewStationed.length} rows` : `${previewVirtual?.length} rows`}
              </span>
            </div>

            <div className="max-h-40 overflow-y-auto space-y-1">
              {previewStationed && previewStationed.map((s, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-white">{s.advisorName}</span>
                  <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                    <span>Reach: <strong className="text-slate-900 dark:text-white">{s.avgReach}</strong></span>
                    <span>Talktime: <strong className="text-slate-900 dark:text-white">{s.avgTalktime}</strong></span>
                    <span>Sales: <strong className="text-emerald-700 dark:text-emerald-400">৳{s.finalSalesData.toLocaleString()}</strong></span>
                    <span>KPI: <strong className="text-sky-700 dark:text-sky-400">{formatKpiDisplay(s.totalKpiScore)} ({s.kpiGrade})</strong></span>
                  </div>
                </div>
              ))}

              {previewVirtual && previewVirtual.map((v, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-white">{v.advisorName}</span>
                  <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                    <span>Reach: <strong className="text-slate-900 dark:text-white">{v.reachCall}</strong></span>
                    <span>Sales: <strong className="text-emerald-700 dark:text-emerald-400">৳{v.finalSales.toLocaleString()}</strong></span>
                    <span>Salary: <strong className="text-amber-700 dark:text-amber-400">৳{v.totalSalary.toLocaleString()}</strong></span>
                    <span>KPI: <strong className="text-sky-700 dark:text-sky-400">{formatKpiDisplay(v.overallKpi)}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between items-center pt-2">
          <button
            onClick={onClose}
            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold px-4 py-2 rounded-xl text-xs cursor-pointer"
          >
            Cancel
          </button>

          {(previewStationed || previewVirtual) && (
            <button
              onClick={handleApplyImport}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Apply Data to Kaizen Dashboard</span>
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
  );
};

