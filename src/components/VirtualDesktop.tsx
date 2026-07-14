import { useState, useEffect } from 'react';
import { Chrome, Search, Video, Volume2, Maximize2, Minimize2, Play, Pause, Square, Music, Compass, ChevronRight, CornerDownRight, Scroll, Cpu, FileText, FolderOpen, ArrowLeft, RefreshCw, Plus, Trash2, FileSpreadsheet, Presentation, Mail, Calendar, Users, Send, Clock, Sparkles, Smartphone, Wifi, Camera } from 'lucide-react';
import { DesktopCommand } from '../types';

interface VirtualDesktopProps {
  latestCommand: DesktopCommand | null;
  volume: number;
  setVolume: (v: number) => void;
  onSendAdbCommand?: (action: any, params?: any) => void;
  companionConnected: boolean;
  companionDevices: any[];
  mobileConnected: boolean;
  mobileDevices: any[];
}

export default function VirtualDesktop({ 
  latestCommand, 
  volume, 
  setVolume, 
  onSendAdbCommand,
  companionConnected,
  companionDevices,
  mobileConnected,
  mobileDevices
}: VirtualDesktopProps) {
  // OS Simulator States
  const [activeApp, setActiveApp] = useState<'none' | 'chrome' | 'spotify' | 'terminal' | 'notes' | 'sysmon' | 'files' | 'excel' | 'word' | 'slides' | 'outlook' | 'crm' | 'mobile'>('none');
  const [chromeTab, setChromeTab] = useState<'google' | 'youtube'>('google');

  // PowerPoint Slides States
  const [slides, setSlides] = useState<{ title: string; subtitle: string; bullets: string[]; layout: 'title' | 'split' | 'tech' }[]>(() => [
    { 
      title: 'CIPHER AI WORKFLOW AUTOMATION', 
      subtitle: 'The Next Generation of Office Productivity', 
      bullets: [
        'Voice-driven autonomous execution loop',
        'Direct browser, file system, and Excel control',
        'Empowering modern workforces with instant operations'
      ],
      layout: 'title'
    },
    { 
      title: 'Enterprise Workflow Friction', 
      subtitle: 'The Cost of Manual Alignment', 
      bullets: [
        '40% of time wasted in tedious report and spreadsheet typing',
        'Human transcription errors cost businesses billions annually',
        'Complex UI navigation causes continuous context-switching'
      ],
      layout: 'split'
    },
    { 
      title: 'Technical Implementation Paradigm', 
      subtitle: 'Secure Multi-Threaded Local Control', 
      bullets: [
        'Built on Google Gemini 3.5 live grounding APIs',
        'Encrypted local storage nodes & dynamic canvas rendering',
        'Failsafe self-healing background automation script routines'
      ],
      layout: 'tech'
    }
  ]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  // Outlook Email & Calendar States
  const [emails, setEmails] = useState<{ id: string; from: string; subject: string; body: string; date: string; unread: boolean }[]>(() => [
    {
      id: 'e1',
      from: 'alexander.mercer@innovate.io',
      subject: 'URGENT: Automated Spreadsheet Approval Needed',
      body: `Hi Team,\n\nI just updated the Q1 actual values inside the Cipher Excel sheet. Total revenue variance is calculated using the real cell-evaluator node. Please review and confirm so we can export the Word proposal format.\n\nBest,\nAlexander Mercer`,
      date: '09:42 AM',
      unread: true
    },
    {
      id: 'e2',
      from: 'sarah.jenkins@ventures.co',
      subject: 'Interview Schedule & Coding Assessment Feedback',
      body: `Hello hlkotagiri,\n\nOur team is extremely impressed by your "Cipher" Assistant project. The spreadsheet formula parsing and real-time Word template automation are outstanding achievements that demonstrate top-tier architecture. Let's schedule a call this Wednesday.\n\nWarm regards,\nSarah Jenkins`,
      date: 'Yesterday',
      unread: false
    }
  ]);
  const [activeEmailId, setActiveEmailId] = useState<string>('e1');
  const [calendarEvents, setCalendarEvents] = useState<{ id: string; title: string; date: string; time: string; location: string }[]>(() => [
    { id: 'ev1', title: 'Cipher Architecture Pitch', date: '2026-07-15', time: '10:00 AM', location: 'Boardroom A / Google Meet' },
    { id: 'ev2', title: 'Q1 Review with Venture Partners', date: '2026-07-16', time: '02:30 PM', location: 'Executive Suite' }
  ]);

  // CRM Database Pipeline States
  const [crmLeads, setCrmLeads] = useState<{ id: string; name: string; company: string; dealValue: number; stage: 'Lead' | 'Contacted' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost'; email: string }[]>(() => [
    { id: 'l1', name: 'James Carter', company: 'Apex Global Logistics', dealValue: 85000, stage: 'Proposal', email: 'jcarter@apexlog.com' },
    { id: 'l2', name: 'Sophia Chen', company: 'NextGen Financials', dealValue: 120000, stage: 'Negotiation', email: 's.chen@nextgen.io' },
    { id: 'l3', name: 'Marcus Sterling', company: 'Vanguard Health Systems', dealValue: 45000, stage: 'Contacted', email: 'm.sterling@vanguard.org' },
    { id: 'l4', name: 'Elena Rostova', company: 'Synergy AI Tech', dealValue: 210000, stage: 'Won', email: 'elena@synergyai.io' }
  ]);
  const [crmSearch, setCrmSearch] = useState('');
  
  // Advanced Excel States
  const [excelData, setExcelData] = useState<string[][]>(() => [
    ['Product/Task', 'Q1 Target', 'Q1 Actual', 'Variance', 'Status', 'F', 'G', 'H'],
    ['AI Agent Integration', '50000', '58500', '=C2-B2', 'Completed', '', '', ''],
    ['Security Audit Core', '12000', '11800', '=C3-B3', 'Pending', '', '', ''],
    ['Recruiter CRM Database', '35000', '41200', '=C4-B4', 'Completed', '', '', ''],
    ['Workflow Engine Beta', '20000', '23000', '=C5-B5', 'Completed', '', '', ''],
    ['Total Revenue', '=SUM(B2:B5)', '=SUM(C2:C5)', '=C6-B6', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
    ['', '', '', '', '', '', '', ''],
  ]);
  const [excelActiveCell, setExcelActiveCell] = useState<{row: number, col: number} | null>({row: 1, col: 1});
  const [excelFormulaBar, setExcelFormulaBar] = useState('');

  // Advanced Word States
  const [wordDocTitle, setWordDocTitle] = useState('Recruiter Pitch & Capabilities Proposal');
  const [wordDocContent, setWordDocContent] = useState(() => `# executive proposal: cipher voice-assistant intelligence

## 1. product overview
cipher is a leading-edge cybernetic virtual companion executing local desktop automation workflows. built for enterprise efficiency and fast client-side audio/visual synthesis.

## 2. core competitive advantages
- **zero-latency control loop**: integrates multiple api backends with failsafe modes.
- **advanced file & notes automation**: edits local file nodes and compiles rich memos on-demand.
- **multi-threaded spreadsheet & doc synthesis**: operates live spreadsheets and beautiful documents.

## 3. market validation
modern corporations struggle with routine workflows. cipher bridges the gap by automating spreadsheet editing, formula evaluation, dynamic charting, and document generation via spoken speech.`);
  const [wordFormatting, setWordFormatting] = useState<'normal' | 'elegant' | 'clean'>('elegant');

  // Wireless Mobile Link States
  const [mobileIp, setMobileIp] = useState('192.168.1.188');
  const [mobileDeviceName, setMobileDeviceName] = useState('Pixel 9 Pro');
  const [mobileBattery, setMobileBattery] = useState(88);
  const [mobileMessages, setMobileMessages] = useState<{ id: string; sender: string; text: string; time: string; self: boolean }[]>([
    { id: 'm1', sender: 'Alexander Mercer', text: 'Hey, is the workflow model ready yet?', time: '09:12 AM', self: false },
    { id: 'm2', sender: 'Me', text: 'Yes, just running it inside the Cipher simulator sandbox!', time: '09:15 AM', self: true },
    { id: 'm3', sender: 'Sarah Jenkins', text: 'Please review the slide presentation.', time: '10:04 AM', self: false }
  ]);
  const [mobileNewSmsTarget, setMobileNewSmsTarget] = useState('');
  const [mobileNewSmsBody, setMobileNewSmsBody] = useState('');
  const [mobileScreen, setMobileScreen] = useState<'home' | 'sms' | 'camera' | 'maps'>('home');
  const [mobileCameraActive, setMobileCameraActive] = useState(false);
  const [mobileCameraFilter, setMobileCameraFilter] = useState<'normal' | 'cyberpunk' | 'matrix' | 'infrared'>('normal');
  const [mobileCameraZoom, setMobileCameraZoom] = useState<number>(1);
  const [customAdbCommand, setCustomAdbCommand] = useState('');
  const [mobileStatusLogs, setMobileStatusLogs] = useState<string[]>([
    'Wireless debugger connected via ADB-over-WiFi on port 5555',
    'Broadcasting touch input channels: READY',
    'Sensors telemetry stream online'
  ]);

  // Excel real formula calculation evaluator
  const evaluateCell = (rowIdx: number, colIdx: number, val: string, grid: string[][]): string => {
    if (!val || !val.startsWith('=')) return val;
    try {
      const formula = val.substring(1).toUpperCase().trim();
      
      // Handle simple math subtraction/addition, e.g., C2-B2
      const mathMatch = formula.match(/^([A-H])([0-9]+)\s*([-+*\/])\s*([A-H])([0-9]+)$/);
      if (mathMatch) {
        const [, col1, row1, op, col2, row2] = mathMatch;
        const c1Idx = col1.charCodeAt(0) - 65; // A=0, B=1, ...
        const r1Idx = parseInt(row1) - 1;
        const c2Idx = col2.charCodeAt(0) - 65;
        const r2Idx = parseInt(row2) - 1;
        
        const val1Raw = grid[r1Idx]?.[c1Idx] || '0';
        const val2Raw = grid[r2Idx]?.[c2Idx] || '0';
        
        const val1 = parseFloat(evaluateCell(r1Idx, c1Idx, val1Raw, grid)) || 0;
        const val2 = parseFloat(evaluateCell(r2Idx, c2Idx, val2Raw, grid)) || 0;
        
        if (op === '-') return (val1 - val2).toString();
        if (op === '+') return (val1 + val2).toString();
        if (op === '*') return (val1 * val2).toString();
        if (op === '/') return val2 !== 0 ? (val1 / val2).toString() : 'DIV/0';
      }

      // Handle SUM, e.g. SUM(B2:B5)
      const sumMatch = formula.match(/^SUM\(([A-H])([0-9]+):([A-H])([0-9]+)\)$/);
      if (sumMatch) {
        const [, startCol, startRow, endCol, endRow] = sumMatch;
        const scIdx = startCol.charCodeAt(0) - 65;
        const srIdx = parseInt(startRow) - 1;
        const ecIdx = endCol.charCodeAt(0) - 65;
        const erIdx = parseInt(endRow) - 1;
        
        let sum = 0;
        for (let r = srIdx; r <= erIdx; r++) {
          for (let c = scIdx; c <= ecIdx; c++) {
            const rawCell = grid[r]?.[c] || '0';
            const cellVal = parseFloat(evaluateCell(r, c, rawCell, grid)) || 0;
            sum += cellVal;
          }
        }
        return sum.toString();
      }

      // Handle AVERAGE, e.g. AVERAGE(B2:B5)
      const avgMatch = formula.match(/^AVERAGE\(([A-H])([0-9]+):([A-H])([0-9]+)\)$/);
      if (avgMatch) {
        const [, startCol, startRow, endCol, endRow] = avgMatch;
        const scIdx = startCol.charCodeAt(0) - 65;
        const srIdx = parseInt(startRow) - 1;
        const ecIdx = endCol.charCodeAt(0) - 65;
        const erIdx = parseInt(endRow) - 1;
        
        let sum = 0;
        let count = 0;
        for (let r = srIdx; r <= erIdx; r++) {
          for (let c = scIdx; c <= ecIdx; c++) {
            const rawCell = grid[r]?.[c] || '0';
            const cellVal = parseFloat(evaluateCell(r, c, rawCell, grid)) || 0;
            sum += cellVal;
            count++;
          }
        }
        return count > 0 ? (sum / count).toFixed(2) : '0';
      }

    } catch (err) {
      return '#ERROR!';
    }
    return val;
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [youtubeSearchQuery, setYoutubeSearchQuery] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState('Select a song or use voice assistant');
  const [scrollOffset, setScrollOffset] = useState(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>(['[OS] Initialised Virtual Kernel v2.5', '[OS] Sandbox networking active', '[OS] Awaiting assistant commands...']);

  // Proxy Web browser states
  const [activeUrl, setActiveUrl] = useState<string>('');
  const [isProxyLoading, setIsProxyLoading] = useState(false);
  const [proxyHtml, setProxyHtml] = useState<string>('');
  const [historyStack, setHistoryStack] = useState<string[]>([]);

  // Notes application states
  const [notes, setNotes] = useState<{ id: string; title: string; content: string; date: string }[]>(() => {
    const saved = localStorage.getItem('virtual_os_notes');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'System Directive', content: 'Support the user with advanced cybernetic audio visualization and real-time simulator control. Tap the mic to begin voice sync.', date: '2026-07-13' },
      { id: '2', title: 'Memory Log #104', content: 'Cognitive parser upgraded to Gemini 3.5. Direct web crawling and secure proxy browser modules are nominal.', date: '2026-07-13' }
    ];
  });
  const [activeNoteId, setActiveNoteId] = useState<string>('1');
  const [noteTitleInput, setNoteTitleInput] = useState('System Directive');
  const [noteContentInput, setNoteContentInput] = useState('Support the user with advanced cybernetic audio visualization and real-time simulator control. Tap the mic to begin voice sync.');

  // System Monitor stats
  const [sysCpu, setSysCpu] = useState(24);
  const [sysRam, setSysRam] = useState(42);
  const [sysNetwork, setSysNetwork] = useState(1.4);

  // File explorer states
  const [virtualFiles] = useState([
    { name: 'system_core.bin', size: '2.4 MB', type: 'system', content: 'BINARY_STREAM_X86_64: [0x4F, 0x99, 0xAB, 0x33, 0xFF, 0x00, 0x12, 0x9A, 0xBC, 0xDE]' },
    { name: 'vocal_synthesizer.cfg', size: '12 KB', type: 'config', content: 'synth_rate=22050\npitch_shift=1.1\nlip_sync_multiplier=1.2\nfallback_voice=en-US\neleven_labs_sync=true' },
    { name: 'sung_jin_woo_specs.md', size: '4 KB', type: 'document', content: '# Sung Jin-Woo Avatar Specification\n\n- Class: Monarch of Shadows\n- Shadow Soldiers: Igris, Beru, Bellion\n- Primary Video: Loop MP4 (Tenor Ad)\n- Fallback URL: GIF High-Quality\n- Active Cognition Lip Syncing: enabled' },
    { name: 'user_profile.json', size: '1 KB', type: 'data', content: '{\n  "status": "Elite Cybernetic Operator",\n  "voice_activation": "enabled",\n  "current_time": "2026-07-13",\n  "secure_key_sync": "active"\n}' }
  ]);
  const [selectedFileName, setSelectedFileName] = useState<string>('sung_jin_woo_specs.md');

  // Real API states
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [youtubeResults, setYoutubeResults] = useState<any[]>([]);
  const [activeVideoId, setActiveVideoId] = useState<string>('dQw4w9WgXcQ'); // Rick Astley by default
  const [isSearchingWeb, setIsSearchingWeb] = useState(false);
  const [isSearchingYoutube, setIsSearchingYoutube] = useState(false);

  // Dynamic stats timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSysCpu(prev => {
        const diff = Math.floor(Math.random() * 15) - 7;
        return Math.max(5, Math.min(95, prev + diff));
      });
      setSysRam(prev => {
        const diff = Math.floor(Math.random() * 5) - 2;
        return Math.max(35, Math.min(85, prev + diff));
      });
      setSysNetwork(prev => {
        const diff = (Math.random() * 1.2) - 0.6;
        return Math.max(0.1, Math.min(12.5, Number((prev + diff).toFixed(1))));
      });
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Proxy Web HTML
  const fetchWebProxy = async (url: string) => {
    if (!url) return;
    setIsProxyLoading(true);
    setProxyHtml('');
    addTerminalLog(`[PROXY] Initializing secure proxy render tunnel: "${url}"`);
    try {
      let cleanUrl = url.trim();
      if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
        cleanUrl = 'https://' + cleanUrl;
      }
      
      const response = await fetch(`/api/proxy-web?url=${encodeURIComponent(cleanUrl)}`);
      if (response.ok) {
        const data = await response.json();
        setProxyHtml(data.html);
        addTerminalLog(`[PROXY] Domain "${new URL(cleanUrl).hostname}" successfully compiled on server`);
      } else {
        throw new Error("Proxy node offline");
      }
    } catch (err: any) {
      setProxyHtml(`
        <div class="p-6 text-slate-100 font-sans max-w-full space-y-4 bg-slate-900 border border-slate-800 rounded-xl">
          <div class="border-b border-slate-800 pb-2">
            <span class="text-xs text-rose-400 font-mono">CONNECTION_FAIL</span>
            <h3 class="text-sm font-bold mt-1">Simulated Proxy Failed</h3>
          </div>
          <p class="text-xs text-slate-300">Could not resolve DNS parameters for: <strong>${url}</strong></p>
          <p class="text-[10px] text-slate-500">Error: ${err.message || err}</p>
        </div>
      `);
      addTerminalLog(`[ERR] Web proxy tunnel error: ${err.message || err}`);
    } finally {
      setIsProxyLoading(false);
    }
  };

  // Fetch live search results from backend
  const fetchSearchResults = async (query: string) => {
    if (!query) return;
    setIsSearchingWeb(true);
    addTerminalLog(`[API] Querying search-web: "${query}"`);
    try {
      const response = await fetch(`/api/search-web?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results || []);
        addTerminalLog(`[API] Successfully retrieved ${data.results?.length || 0} Google search results`);
      } else {
        throw new Error("API responded with error");
      }
    } catch (err: any) {
      addTerminalLog(`[ERR] Web search API error: ${err.message || err}`);
    } finally {
      setIsSearchingWeb(false);
    }
  };

  // Fetch live YouTube results and optionally autoplay first match
  const fetchYoutubeResults = async (query: string, autoPlayFirst: boolean = false) => {
    if (!query) return;
    setIsSearchingYoutube(true);
    addTerminalLog(`[API] Querying search-youtube: "${query}"`);
    try {
      const response = await fetch(`/api/search-youtube?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        const results = data.results || [];
        setYoutubeResults(results);
        addTerminalLog(`[API] Successfully retrieved ${results.length} YouTube results`);
        if (autoPlayFirst && results.length > 0) {
          setActiveVideoId(results[0].id);
          setIsPlaying(true);
          setCurrentSong(results[0].title);
          addTerminalLog(`[SYS] Autoplay initiated: "${results[0].title}" (${results[0].id})`);
        }
      } else {
        throw new Error("API responded with error");
      }
    } catch (err: any) {
      addTerminalLog(`[ERR] YouTube search API error: ${err.message || err}`);
    } finally {
      setIsSearchingYoutube(false);
    }
  };

  // Handle incoming voice assistant commands
  useEffect(() => {
    if (!latestCommand) return;

    const timestamp = new Date().toLocaleTimeString();
    addTerminalLog(`[CMD] Received ${latestCommand.action.toUpperCase()} - timestamp: ${timestamp}`);

    if (latestCommand.action === 'open_chrome') {
      setActiveApp('chrome');
      setChromeTab('google');
      const targetUrl = latestCommand.params.url || '';
      if (targetUrl) {
        setActiveUrl(targetUrl);
        setSearchQuery(targetUrl);
        fetchWebProxy(targetUrl);
      } else {
        setActiveUrl('');
        setSearchQuery('');
        setSearchResults([]);
      }
      addTerminalLog(`[SYS] Opening Virtual Chrome Browser`);
    }

    if (latestCommand.action === 'search_web') {
      setActiveApp('chrome');
      setChromeTab('google');
      const q = latestCommand.params.query || '';
      setSearchQuery(q);
      setActiveUrl('');
      addTerminalLog(`[SYS] Searching Google for: "${q}"`);
      fetchSearchResults(q);
    }

    if (latestCommand.action === 'search_youtube') {
      setActiveApp('chrome');
      setChromeTab('youtube');
      const q = latestCommand.params.query || '';
      setYoutubeSearchQuery(q);
      addTerminalLog(`[SYS] Searching YouTube for: "${q}"`);
      fetchYoutubeResults(q, true);
    }

    if (latestCommand.action === 'media_play_pause') {
      setIsPlaying(prev => !prev);
      addTerminalLog(`[SYS] Toggling play/pause state`);
    }

    if (latestCommand.action === 'change_volume') {
      const dir = latestCommand.params.direction || 'up';
      setVolume(dir === 'up' ? Math.min(100, volume + 15) : Math.max(0, volume - 15));
      addTerminalLog(`[SYS] Adjusting volume ${dir.toUpperCase()}`);
    }

    if (latestCommand.action === 'scroll') {
      const dir = latestCommand.params.direction || 'down';
      setScrollOffset(prev => dir === 'down' ? prev + 120 : Math.max(0, prev - 120));
      addTerminalLog(`[SYS] Scrolling mock view ${dir.toUpperCase()}`);
    }

    if (latestCommand.action === 'play_song') {
      const song = latestCommand.params.song || '';
      // Support flexible streaming: route to Chrome YouTube for video & audio play
      setActiveApp('chrome');
      setChromeTab('youtube');
      setYoutubeSearchQuery(song);
      setCurrentSong(song);
      addTerminalLog(`[SYS] Launching live YouTube stream for track: "${song}"`);
      fetchYoutubeResults(song, true);
    }

    if (latestCommand.action === 'open_sysmon') {
      setActiveApp('sysmon');
      addTerminalLog(`[SYS] Launching Resource Monitor`);
    }

    if (latestCommand.action === 'open_notes') {
      setActiveApp('notes');
      addTerminalLog(`[SYS] Launching Notes Engine`);
    }

    if (latestCommand.action === 'open_files') {
      setActiveApp('files');
      addTerminalLog(`[SYS] Launching File Explorer`);
    }

    if (latestCommand.action === 'create_note') {
      const title = latestCommand.params.title || 'Untitled Note';
      const content = latestCommand.params.content || '';
      const newNote = {
        id: Math.random().toString(36).substring(2, 9),
        title,
        content,
        date: new Date().toISOString().split('T')[0]
      };
      setNotes(prev => {
        const updated = [newNote, ...prev];
        localStorage.setItem('virtual_os_notes', JSON.stringify(updated));
        return updated;
      });
      setActiveNoteId(newNote.id);
      setNoteTitleInput(title);
      setNoteContentInput(content);
      setActiveApp('notes');
      addTerminalLog(`[SYS] Note successfully compiled: "${title}"`);
    }

    if (latestCommand.action === 'open_excel') {
      setActiveApp('excel');
      addTerminalLog(`[SYS] Opening Excel Spreadsheet Simulator`);
    }

    if (latestCommand.action === 'excel_edit_cell') {
      const rowStr = String(latestCommand.params.row || '1');
      const colStr = String(latestCommand.params.col || 'A').toUpperCase();
      const val = String(latestCommand.params.value || '');
      
      const rIdx = parseInt(rowStr) - 1;
      const cIdx = colStr.charCodeAt(0) - 65;
      
      if (rIdx >= 0 && rIdx < 15 && cIdx >= 0 && cIdx < 8) {
        setExcelData(prev => {
          const updated = prev.map(row => [...row]);
          updated[rIdx][cIdx] = val;
          return updated;
        });
        setExcelActiveCell({ row: rIdx, col: cIdx });
        setExcelFormulaBar(val);
        setActiveApp('excel');
        addTerminalLog(`[EXCEL] Edited cell ${colStr}${rowStr} value to "${val}"`);
      }
    }

    if (latestCommand.action === 'excel_generate_mock_data') {
      const template = String(latestCommand.params.template || 'sales');
      setActiveApp('excel');
      if (template === 'recruitment' || template === 'recruiting') {
        setExcelData([
          ['Candidate', 'Role/Position', 'Technical Score', 'HR Fit', 'Status', 'Rating', 'G', 'H'],
          ['Alexander Mercer', 'AI Architect', '94', '90', 'Offer Sent', '5', '', ''],
          ['Elena Rostova', 'React Engineer', '88', '92', 'Interviewing', '4', '', ''],
          ['Kenji Takahashi', 'DevOps Lead', '85', '80', 'Technical Check', '4', '', ''],
          ['Sarah Jenkins', 'Product Owner', '75', '95', 'HR Round', '3', '', ''],
          ['Average Fit', '=AVERAGE(C2:C5)', '=AVERAGE(D2:D5)', '', '', '', '', ''],
          ['', '', '', '', '', '', '', ''],
          ['', '', '', '', '', '', '', ''],
        ]);
        addTerminalLog(`[EXCEL] Generated Recruitment tracking spreadsheet template`);
      } else if (template === 'sales' || template === 'revenue') {
        setExcelData([
          ['Product/Task', 'Q1 Target', 'Q1 Actual', 'Variance', 'Status', 'F', 'G', 'H'],
          ['AI Agent Integration', '50000', '58500', '=C2-B2', 'Completed', '', '', ''],
          ['Security Audit Core', '12000', '11800', '=C3-B3', 'Pending', '', '', ''],
          ['Recruiter CRM Database', '35000', '41200', '=C4-B4', 'Completed', '', '', ''],
          ['Workflow Engine Beta', '20000', '23000', '=C5-B5', 'Completed', '', '', ''],
          ['Total Revenue', '=SUM(B2:B5)', '=SUM(C2:C5)', '=C6-B6', '', '', '', ''],
          ['', '', '', '', '', '', '', ''],
          ['', '', '', '', '', '', '', ''],
        ]);
        addTerminalLog(`[EXCEL] Generated Corporate Sales Forecast template`);
      } else {
        setExcelData([
          ['Item', 'Budgeted Cost', 'Actual Cost', 'Over/Under', 'E', 'F', 'G', 'H'],
          ['Hosting Cloud Run', '1200', '1100', '=B2-C2', '', '', '', ''],
          ['API Usage Tokens', '4500', '4900', '=B3-C3', '', '', '', ''],
          ['Hardware Workspace', '800', '800', '=B4-C4', '', '', '', ''],
          ['Total Sandbox', '=SUM(B2:B4)', '=SUM(C2:C4)', '=B5-C5', '', '', '', ''],
          ['', '', '', '', '', '', '', ''],
          ['', '', '', '', '', '', '', ''],
        ]);
        addTerminalLog(`[EXCEL] Generated General Budget forecast template`);
      }
    }

    if (latestCommand.action === 'open_word') {
      setActiveApp('word');
      addTerminalLog(`[SYS] Opening Word Document Processing Module`);
    }

    if (latestCommand.action === 'word_edit_document') {
      const title = String(latestCommand.params.title || 'Draft Document');
      const content = String(latestCommand.params.content || '');
      setWordDocTitle(title);
      setWordDocContent(content);
      setActiveApp('word');
      addTerminalLog(`[WORD] Updated active document title to "${title}"`);
    }

    if (latestCommand.action === 'word_generate_template') {
      const type = String(latestCommand.params.type || 'resume');
      setActiveApp('word');
      if (type === 'resume' || type === 'cv') {
        setWordDocTitle('Executive Resume - Cybernetic AI Specialist');
        setWordDocContent(`# curriculum vitae: alexander mercer
**Senior Artificial Intelligence & Workflow Architect**
*Email: contact@sandbox-kernel.io | Tel: +1 (555) 019-2830*

## profile summary
high-performing full-stack engineer and expert ai workflow builder. designed "cipher", an industry-first voice-controlled desktop agent executing reliable office automations, local spreadsheets, and document streams.

## core skills
- **ai engineering**: gemini 3.5, tool-grounding, speech-to-text.
- **office automation**: real-time excel formula synthesis, high-impact pdf generation, virtual desktop sandboxes.
- **modern web**: react, vite, typescript, tailwind css.

## key achievements
- built cipher to automate routine human actions, reducing average report compilation times from 4 hours to 8 seconds.`);
        addTerminalLog(`[WORD] Generated executive resume template`);
      } else if (type === 'proposal' || type === 'contract') {
        setWordDocTitle('Strategic Business Operations Automation Proposal');
        setWordDocContent(`# Strategic Proposal: Autonomous Workspace Operations

## Executive Summary
This proposal outlines the implementation of Cipher virtual workspace assistants to streamline high-volume operations including Excel computations, report drafting, and system monitoring.

## Problem Statement
Legacy organizations waste over 40% of standard work hours manually keying spreadsheet cells, verifying formulas, and copy-pasting document layouts.

## Proposed Solution
Deploy Cipher voice and automation bots. These agents process instructions instantly, construct real-time Excel sheets, and compile reports.

## Expected Outcomes
- **99.8% Error Reduction** in complex arithmetic formulas.
- **Zero Latency** in cross-device file synchronization.`);
        addTerminalLog(`[WORD] Generated strategic business proposal template`);
      } else {
        setWordDocTitle('Standard Project Specifications Sheet');
        setWordDocContent(`# Project Specifications: Cipher Core Build v3.0

## 1. System Requirements
- Node.js runtime environment v18+
- React 19 interface with Tailwind styling
- Google Gemini API key configured server-side

## 2. Desktop Simulation Specs
- Integrated Google Search grounding nodes
- YouTube video player stream client with master volume controls
- Active Excel Spreadsheet simulation with real formulas
- Live Word Document template editor with instant export preview`);
        addTerminalLog(`[WORD] Generated generic specifications template`);
      }
    }

    if (latestCommand.action === 'open_slides') {
      setActiveApp('slides');
      addTerminalLog(`[SYS] Opening Slides Presentation Designer`);
    }

    if (latestCommand.action === 'slides_edit') {
      setActiveApp('slides');
      const idx = latestCommand.params.index !== undefined ? parseInt(String(latestCommand.params.index)) : activeSlideIdx;
      if (idx >= 0 && idx < slides.length) {
        setSlides(prev => {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            title: latestCommand.params.title || updated[idx].title,
            subtitle: latestCommand.params.subtitle || updated[idx].subtitle,
            bullets: latestCommand.params.bullets 
              ? (Array.isArray(latestCommand.params.bullets) ? latestCommand.params.bullets : String(latestCommand.params.bullets).split(',').map(s => s.trim()))
              : updated[idx].bullets
          };
          return updated;
        });
        setActiveSlideIdx(idx);
        addTerminalLog(`[SLIDES] Updated slide ${idx + 1}: "${latestCommand.params.title || 'untitled'}"`);
      }
    }

    if (latestCommand.action === 'slides_generate') {
      setActiveApp('slides');
      const topic = String(latestCommand.params.topic || 'pitch').toLowerCase();
      if (topic === 'pitch' || topic === 'funding') {
        setSlides([
          { title: 'CIPHER AI WORKSPACE CO-PILOT', subtitle: 'Disrupting Enterprise Operations with Voice Control', bullets: ['Eliminating overhead by 80%', 'Direct, multi-app background command dispatching', 'Ready-to-deploy enterprise integration'], layout: 'title' },
          { title: 'The Problem & Market Gap', subtitle: 'The Enterprise Friction Layer', bullets: ['Millions of hours lost navigating nested enterprise tabs', 'Spreadsheet and contract formatting is slow and error-prone', 'Siloed tools restrict cross-app intelligence loops'], layout: 'split' },
          { title: 'Business Model & Trajectory', subtitle: 'Scale & Value Paradigm', bullets: ['SaaS Seat-based model for modern workspaces', 'Zero hardware footprint; secure sandbox execution', 'Unlocking billions in developer productivity metrics'], layout: 'tech' }
        ]);
        setActiveSlideIdx(0);
        addTerminalLog(`[SLIDES] Generated Pitch Deck slides template`);
      } else if (topic === 'report' || topic === 'performance') {
        setSlides([
          { title: 'Q1 BUSINESS PERFORMANCE REPORT', subtitle: 'Autonomous AI Operations Validation Metrics', bullets: ['Performance indicators exceeded by 38%', 'Active database integration completes successfully', 'Word & Excel compilation latency reduced'], layout: 'title' },
          { title: 'Key Growth Metrics', subtitle: 'Sustained Operational Efficiency', bullets: ['12,400 automated reports prepared', 'Formula integrity kept at 100% accuracy', 'Customer pipeline deal value up to $460K'], layout: 'split' },
          { title: 'Core Objectives Q2', subtitle: 'Expansion Vectors & Direct Grounding', bullets: ['Integrate dynamic Outlook calendars with team schedules', 'Roll out high-speed PDF rendering pipelines', 'Enhance multi-language support in companion kernels'], layout: 'tech' }
        ]);
        setActiveSlideIdx(0);
        addTerminalLog(`[SLIDES] Generated Corporate Performance Report template`);
      } else {
        setSlides([
          { title: 'MARKETING CAMPAIGN BRIEF', subtitle: 'Digital Growth Strategy & Audience Grounding', bullets: ['Omnichannel voice agent awareness brand push', 'Targeting decision-making CTOs and HR leaders', 'Highlighting reliability and speed of operations'], layout: 'title' },
          { title: 'Target Acquisition Vectors', subtitle: 'Conversion funnels & reach', bullets: ['Organic developer community advocacy channels', 'Interactive web sandbox live simulator trials', 'Direct sales presentation to Fortune 500 decision-makers'], layout: 'split' },
          { title: 'KPI Benchmarks', subtitle: 'Campaign success metrics', bullets: ['Average user session duration over 15 minutes', '75% conversion rate on sandbox play trials', 'Net Promoter Score (NPS) target of 82+'], layout: 'tech' }
        ]);
        setActiveSlideIdx(0);
        addTerminalLog(`[SLIDES] Generated Campaign Brief template`);
      }
    }

    if (latestCommand.action === 'open_outlook') {
      setActiveApp('outlook');
      addTerminalLog(`[SYS] Opening Outlook Email & Calendar Module`);
    }

    if (latestCommand.action === 'outlook_send_email') {
      setActiveApp('outlook');
      const to = String(latestCommand.params.to || 'sarah.jenkins@ventures.co');
      const subject = String(latestCommand.params.subject || 'Follow-up: Cipher Automation Update');
      const body = String(latestCommand.params.body || 'Hi Sarah,\n\nI have successfully executed the system update and automation. Looking forward to our discussion.');
      
      setEmails(prev => [
        {
          id: 'sent-' + Date.now(),
          from: 'Me (To: ' + to + ')',
          subject: subject,
          body: body,
          date: 'Just Now',
          unread: false
        },
        ...prev
      ]);
      addTerminalLog(`[OUTLOOK] Outbound email dispatched successfully to ${to}`);
    }

    if (latestCommand.action === 'outlook_add_event') {
      setActiveApp('outlook');
      const title = String(latestCommand.params.title || 'New Event');
      const date = String(latestCommand.params.date || '2026-07-15');
      const time = String(latestCommand.params.time || '11:00 AM');
      const location = String(latestCommand.params.location || 'Virtual Sandbox Room');
      
      setCalendarEvents(prev => [
        ...prev,
        {
          id: 'ev-' + Date.now(),
          title,
          date,
          time,
          location
        }
      ]);
      addTerminalLog(`[OUTLOOK] Scheduled calendar event: "${title}" on ${date} at ${time}`);
    }

    if (latestCommand.action === 'open_crm') {
      setActiveApp('crm');
      addTerminalLog(`[SYS] Opening CRM Pipeline Database`);
    }

    if (latestCommand.action === 'crm_add_lead') {
      setActiveApp('crm');
      const name = String(latestCommand.params.name || 'New Client');
      const company = String(latestCommand.params.company || 'Enterprise Inc');
      const dealValue = parseFloat(String(latestCommand.params.dealValue || '50000')) || 50000;
      const stage = (latestCommand.params.stage || 'Lead') as any;
      const email = String(latestCommand.params.email || 'contact@enterprise.com');
      
      setCrmLeads(prev => [
        {
          id: 'lead-' + Date.now(),
          name,
          company,
          dealValue,
          stage,
          email
        },
        ...prev
      ]);
      addTerminalLog(`[CRM] Appended lead "${name}" (${company}) with deal value $${dealValue.toLocaleString()}`);
    }

    if (latestCommand.action === 'open_mobile_link') {
      setActiveApp('mobile');
      addTerminalLog(`[SYS] Initializing Wireless Mobile Link pipeline...`);
    }

    if (latestCommand.action === 'mobile_connect') {
      setActiveApp('mobile');
      const ip = String(latestCommand.params.ip || '192.168.1.188');
      const devName = String(latestCommand.params.deviceName || 'Pixel 9 Pro');
      setMobileIp(ip);
      setMobileDeviceName(devName);
      setMobileBattery(94);
      setMobileStatusLogs(prev => [
        `Established secure ADB handshake with ${devName} @ ${ip}:5555`,
        `Direct visual stream: STABLE`,
        ...prev
      ]);
      addTerminalLog(`[MOBILE] Successfully paired wireless device: ${devName} via IP: ${ip}`);
    }

    if (latestCommand.action === 'mobile_send_sms') {
      setActiveApp('mobile');
      const to = String(latestCommand.params.to || 'Sarah Jenkins');
      const msg = String(latestCommand.params.message || 'Cipher update confirmed.');
      setMobileMessages(prev => [
        ...prev,
        {
          id: 'msg-' + Date.now(),
          sender: to,
          text: msg,
          time: 'Just Now',
          self: true
        }
      ]);
      setMobileStatusLogs(prev => [
        `Dispatched outbound cellular packet target "${to}" via link cellular payload`,
        ...prev
      ]);
      addTerminalLog(`[MOBILE] Sent SMS via paired smartphone: "${msg}" to ${to}`);
    }

    if (latestCommand.action === 'mobile_trigger_app' || latestCommand.action === 'mobile_open_app') {
      setActiveApp('mobile');
      const app = String(latestCommand.params.appName || 'home').toLowerCase();
      if (app === 'camera') {
        setMobileScreen('camera');
        setMobileCameraActive(true);
        addTerminalLog(`[MOBILE] Remotely opened Smartphone Camera feed`);
      } else if (app === 'maps' || app === 'navigation') {
        setMobileScreen('maps');
        addTerminalLog(`[MOBILE] Launched Smartphone GPS Navigation engine`);
      } else if (app === 'sms' || app === 'messages') {
        setMobileScreen('sms');
        addTerminalLog(`[MOBILE] Remotely opened Smartphone SMS Conversation thread`);
      } else {
        setMobileScreen('home');
        setMobileCameraActive(false);
        addTerminalLog(`[MOBILE] Remotely launched: "${app.toUpperCase()}" on physical device`);
      }
      setMobileStatusLogs(prev => [
        `Executed ADB command: am start -n (${app})`,
        ...prev
      ]);
    }

    if (latestCommand.action === 'mobile_scroll') {
      setActiveApp('mobile');
      const direction = String(latestCommand.params.direction || 'down').toLowerCase();
      const amount = Number(latestCommand.params.amount || 1);
      addTerminalLog(`[MOBILE] Executed scrolling gesture: ${direction.toUpperCase()} (${amount}x)`);
      setMobileStatusLogs(prev => [
        `Dispatched drag coordinates for physical scroll ${direction.toUpperCase()} (${amount}x)`,
        ...prev
      ]);
    }

    if (latestCommand.action === 'mobile_keyevent') {
      setActiveApp('mobile');
      const key = String(latestCommand.params.key || 'home').toLowerCase();
      addTerminalLog(`[MOBILE] Injected mechanical physical keyevent: ${key.toUpperCase()}`);
      setMobileStatusLogs(prev => [
        `Dispatched ADB input keyevent for: ${key.toUpperCase()}`,
        ...prev
      ]);
    }

    if (latestCommand.action === 'mobile_type_text') {
      setActiveApp('mobile');
      const text = String(latestCommand.params.text || '');
      addTerminalLog(`[MOBILE] Injected keyboard text sequence: "${text}"`);
      setMobileStatusLogs(prev => [
        `Injected keystroke string payload: "${text}"`,
        ...prev
      ]);
    }

    if (latestCommand.action === 'mobile_tap') {
      setActiveApp('mobile');
      const x = Number(latestCommand.params.x || 0);
      const y = Number(latestCommand.params.y || 0);
      addTerminalLog(`[MOBILE] Executed physical screen tap at coordinates: [X:${x}, Y:${y}]`);
      setMobileStatusLogs(prev => [
        `Dispatched input tap coords: [X:${x}, Y:${y}]`,
        ...prev
      ]);
    }

    if (latestCommand.action === 'mobile_vibrate') {
      setActiveApp('mobile');
      const duration = Number(latestCommand.params.duration || 350);
      addTerminalLog(`[MOBILE] Triggered haptic vibration sequence: ${duration}ms`);
      setMobileStatusLogs(prev => [
        `Dispatched ADB haptic pulse packet: ${duration}ms`,
        ...prev
      ]);
    }

  }, [latestCommand]);

  const addTerminalLog = (log: string) => {
    setTerminalLogs(prev => [...prev.slice(-30), log]);
  };

  return (
    <div id="virtual-desktop-root" className="relative w-full h-[540px] bg-slate-950 border border-indigo-500/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col font-sans">
      
      {/* Top Menu Bar */}
      <div className="h-6 bg-slate-900/90 border-b border-slate-800/40 px-4 flex items-center justify-between text-[11px] font-mono text-slate-400 select-none relative z-30">
        <div className="flex items-center gap-3">
          <span className="text-slate-200 font-bold">VirtualOS</span>
          <span>Finder</span>
          <span>CommandCenter</span>
        </div>
        
        {activeApp !== 'none' && (
          <button 
            onClick={() => {
              setActiveApp('none');
              setActiveUrl('');
              setSearchQuery('');
              setYoutubeSearchQuery('');
              addTerminalLog('[SYS] Forced master system reset. Returned to Home Desktop.');
            }}
            className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/40 hover:text-white transition-all cursor-pointer text-[9px] flex items-center gap-1 animate-pulse font-bold uppercase tracking-wider"
            title="Reset to Home Screen"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block animate-ping" />
            Reset Home
          </button>
        )}

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Volume2 className="w-3.5 h-3.5 text-slate-400" />
            <span>{volume}%</span>
          </div>
          <span>Wi-Fi</span>
          <span>100% 🔋</span>
          <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      {/* Main Desktop Stage */}
      <div className="flex-1 relative bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950/20 p-4 overflow-hidden">
        
        {/* Desktop Grid Icons */}
        <div className="absolute left-4 top-4 flex flex-col gap-4 select-none z-10 max-h-[460px] overflow-y-auto pr-2">
          <button onClick={() => { setActiveApp('chrome'); setChromeTab('google'); }} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-indigo-500/30 transition-all shadow-md">
              <Chrome className="w-6 h-6 text-cyan-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Chrome</span>
          </button>

          <button onClick={() => { setActiveApp('spotify'); }} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-emerald-500/30 transition-all shadow-md">
              <Music className="w-6 h-6 text-emerald-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Spotify</span>
          </button>

          <button onClick={() => setActiveApp('notes')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-amber-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-amber-500/30 transition-all shadow-md">
              <FileText className="w-6 h-6 text-amber-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Notes</span>
          </button>

          <button onClick={() => setActiveApp('sysmon')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-indigo-500/30 transition-all shadow-md">
              <Cpu className="w-6 h-6 text-indigo-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Resources</span>
          </button>

          <button onClick={() => setActiveApp('files')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-teal-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-teal-500/30 transition-all shadow-md">
              <FolderOpen className="w-6 h-6 text-teal-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Files</span>
          </button>

          <button onClick={() => setActiveApp('terminal')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-indigo-500/30 transition-all shadow-md">
              <span className="font-mono text-xs text-indigo-300 font-bold">&gt;_</span>
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Console</span>
          </button>

          <button onClick={() => setActiveApp('excel')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-emerald-500/30 transition-all shadow-md">
              <FileSpreadsheet className="w-6 h-6 text-emerald-500" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Excel</span>
          </button>

          <button onClick={() => setActiveApp('word')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-blue-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-blue-500/30 transition-all shadow-md">
              <FileText className="w-6 h-6 text-blue-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Word</span>
          </button>

          <button onClick={() => setActiveApp('slides')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-orange-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-orange-500/30 transition-all shadow-md">
              <Presentation className="w-6 h-6 text-orange-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Slides</span>
          </button>

          <button onClick={() => setActiveApp('outlook')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-sky-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-sky-500/30 transition-all shadow-md">
              <Mail className="w-6 h-6 text-sky-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Outlook</span>
          </button>

          <button onClick={() => setActiveApp('crm')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-violet-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-violet-500/30 transition-all shadow-md">
              <Users className="w-6 h-6 text-violet-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">CRM Leads</span>
          </button>

          <button onClick={() => setActiveApp('mobile')} className="flex flex-col items-center gap-1.5 w-16 group">
            <div className="w-11 h-11 rounded-xl bg-slate-900/80 border border-slate-700/30 flex items-center justify-center text-teal-400 group-hover:scale-105 group-hover:bg-slate-800 group-hover:border-teal-500/30 transition-all shadow-md">
              <Smartphone className="w-6 h-6 text-teal-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 tracking-wide text-center truncate w-full drop-shadow-sm">Mobile Link</span>
          </button>
        </div>

        {/* Dynamic App Window Rendering */}
        {activeApp === 'chrome' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20">
            {/* Window Header */}
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => { setActiveApp('none'); setActiveUrl(''); }} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors" />
                <button onClick={() => { setActiveApp('none'); }} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>

              {/* Browser Navigation Controls */}
              <div className="flex items-center gap-2 ml-4 shrink-0">
                <button 
                  onClick={() => {
                    if (activeUrl) {
                      setActiveUrl('');
                      setSearchQuery('');
                      addTerminalLog('[SYS] Navigating back to Search Engine');
                    }
                  }}
                  disabled={!activeUrl}
                  className={`p-1 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all ${!activeUrl ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
                  title="Back to Search"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => {
                    if (activeUrl) {
                      fetchWebProxy(activeUrl);
                    } else if (chromeTab === 'google') {
                      fetchSearchResults(searchQuery);
                    } else {
                      fetchYoutubeResults(youtubeSearchQuery, true);
                    }
                  }}
                  className="p-1 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all cursor-pointer"
                  title="Refresh view"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${(isProxyLoading || isSearchingWeb || isSearchingYoutube) ? 'animate-spin text-indigo-400' : ''}`} />
                </button>

                <button 
                  onClick={() => {
                    setActiveApp('none');
                    setActiveUrl('');
                    setSearchQuery('');
                    setYoutubeSearchQuery('');
                    addTerminalLog('[SYS] Reset simulation state to home screen');
                  }}
                  className="px-2.5 py-1 rounded bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25 hover:text-rose-100 transition-all cursor-pointer flex items-center gap-1.5 font-mono text-[10px] font-bold"
                  title="Return to Desktop Home"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <span>Reset Home</span>
                </button>
              </div>
              
              {/* Browser Address Bar - Interactive! */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const target = searchQuery.trim();
                  if (!target) return;
                  
                  const isUrl = target.includes('.') && !target.includes(' ');
                  if (isUrl) {
                    setActiveUrl(target);
                    fetchWebProxy(target);
                  } else {
                    setActiveUrl('');
                    if (chromeTab === 'google') {
                      fetchSearchResults(target);
                    } else {
                      setYoutubeSearchQuery(target);
                      fetchYoutubeResults(target, true);
                    }
                  }
                }}
                className="flex-1 max-w-md mx-4"
              >
                <div className="bg-slate-900 border border-slate-800/80 rounded-lg px-3 py-1 flex items-center gap-2 text-xs text-slate-300 font-mono">
                  <Chrome className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={activeUrl ? activeUrl : (chromeTab === 'google' ? searchQuery : youtubeSearchQuery)}
                    onChange={(e) => {
                      if (activeUrl) {
                        setActiveUrl(e.target.value);
                      }
                      if (chromeTab === 'google') {
                        setSearchQuery(e.target.value);
                      } else {
                        setYoutubeSearchQuery(e.target.value);
                      }
                    }}
                    placeholder={chromeTab === 'google' ? "Search Google or type URL..." : "Search YouTube..."}
                    className="w-full bg-transparent border-none outline-none text-slate-100 font-mono placeholder-slate-500 text-xs"
                  />
                  <button type="submit" className="text-[10px] text-slate-500 hover:text-indigo-400 font-mono flex items-center cursor-pointer">
                    <CornerDownRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
              <div className="w-12" />
            </div>

            {/* Window Body */}
            <div className="flex-1 flex flex-col bg-slate-950 overflow-y-auto" style={{ scrollBehavior: 'smooth' }}>
              
              {/* Chrome Sub-Tabs Navigation (Hidden when viewing a proxy URL) */}
              {!activeUrl && (
                <div className="flex bg-slate-900 border-b border-slate-800 px-2 text-xs shrink-0 select-none">
                  <button 
                    onClick={() => { setChromeTab('google'); setActiveUrl(''); }} 
                    className={`px-4 py-2 border-b-2 font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${chromeTab === 'google' ? 'border-indigo-500 text-indigo-400 bg-slate-950' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                  >
                    <Search className="w-3.5 h-3.5" /> Google Search
                  </button>
                  <button 
                    onClick={() => { setChromeTab('youtube'); setActiveUrl(''); }} 
                    className={`px-4 py-2 border-b-2 font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${chromeTab === 'youtube' ? 'border-indigo-500 text-indigo-400 bg-slate-950' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                  >
                    <Video className="w-3.5 h-3.5" /> YouTube Client
                  </button>
                </div>
              )}

              {/* View Content based on selection */}
              <div className="flex-1 p-4 overflow-y-auto max-h-[360px]" style={{ transform: `translateY(-${scrollOffset % 300}px)`, transition: 'transform 0.4s ease-out' }}>
                {activeUrl ? (
                  /* Render Web Proxy / Simulated Site Page inside the Simulator */
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2 font-mono text-[10px] text-slate-500">
                      <span>SECURE PROXY PORT 3000 / TUNNEL ACTIVE</span>
                      <span className="text-emerald-400 font-bold">100% SECURE_RENDER</span>
                    </div>
                    {isProxyLoading ? (
                      <div className="flex flex-col items-center justify-center py-20 text-slate-400 text-xs font-mono space-y-3">
                        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        <span>Compiling web viewport on server...</span>
                      </div>
                    ) : (
                      <div 
                        className="prose prose-invert max-w-none text-slate-200 text-xs text-left" 
                        dangerouslySetInnerHTML={{ __html: proxyHtml }} 
                      />
                    )}
                  </div>
                ) : chromeTab === 'google' ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
                      <div className="w-8 h-8 rounded bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold">G</div>
                      <div>
                        <h4 className="text-xs text-slate-400 font-mono">Google Web Search Results</h4>
                        <p className="text-xs font-semibold text-slate-200">Query: {searchQuery || 'Awaiting query...'}</p>
                      </div>
                    </div>

                    {isSearchingWeb ? (
                      <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-xs font-mono space-y-3">
                        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        <span>Querying real search nodes...</span>
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="space-y-3.5 font-sans">
                        {searchResults.map((res, index) => (
                          <div key={index} className="bg-slate-900/60 p-4 border border-slate-800 rounded-xl space-y-1 hover:border-indigo-500/20 transition-colors text-left">
                            <span className="text-[10px] text-indigo-400 font-mono block truncate">{res.url}</span>
                            <button 
                              onClick={() => {
                                // Redirection to YouTube player if url is youtube
                                if (res.url.includes('youtube.com') || res.url.includes('youtu.be')) {
                                  setChromeTab('youtube');
                                  setYoutubeSearchQuery(res.title);
                                  fetchYoutubeResults(res.title, true);
                                } else {
                                  setActiveUrl(res.url);
                                  fetchWebProxy(res.url);
                                }
                              }} 
                              className="text-xs font-semibold text-slate-100 hover:underline cursor-pointer text-left block"
                            >
                              {res.title}
                            </button>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              {res.snippet}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : searchQuery ? (
                      <div className="bg-slate-900/60 p-4 border border-slate-800 rounded-xl space-y-1 text-left">
                        <span className="text-[10px] text-indigo-400 font-mono">https://www.google.com</span>
                        <h5 className="text-xs font-semibold text-slate-100">Live results for: {searchQuery}</h5>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          No structured results found, but search indexed successfully. Try triggering web search via voice.
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10 text-slate-500 text-xs font-mono space-y-2">
                        <Search className="w-10 h-10 text-slate-600 animate-pulse" />
                        <span>Core awaiting voice web search commands...</span>
                        <span className="text-[10px] text-slate-600 text-center">Try saying "Search the web for Quantum Computing"</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
                      <div className="w-8 h-8 rounded bg-rose-500/10 flex items-center justify-center text-rose-500 font-bold">Y</div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs text-slate-400 font-mono">YouTube Stream Client (Volume: {volume}%)</h4>
                        <p className="text-xs font-semibold text-slate-200 truncate">{currentSong || 'Featured Autoplay'}</p>
                      </div>
                    </div>

                    {/* YouTube Video Player (Iframe Embed) */}
                    <div className="aspect-video w-full max-w-lg mx-auto bg-slate-950 border border-slate-800 rounded-xl overflow-hidden relative shadow-2xl">
                      {isPlaying && activeVideoId ? (
                        <iframe
                          id="youtube-player-iframe"
                          src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1&enablejsapi=1&volume=${volume}`}
                          title="YouTube video player"
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-center space-y-3 p-4 bg-slate-900">
                          <button 
                            onClick={() => {
                              setIsPlaying(true);
                              if (!activeVideoId && youtubeResults.length > 0) {
                                setActiveVideoId(youtubeResults[0].id);
                                setCurrentSong(youtubeResults[0].title);
                              }
                            }} 
                            className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-700 hover:scale-105 active:scale-95 transition-all flex items-center justify-center shadow-lg cursor-pointer"
                          >
                            <Play className="w-7 h-7 text-white fill-white ml-1" />
                          </button>
                          <div>
                            <p className="text-sm font-semibold text-slate-100">Ready to Stream Song</p>
                            <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
                              {youtubeSearchQuery ? `Play: "${youtubeSearchQuery}"` : "Click to initialize real-time audio and video streaming feed"}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* YouTube Search Results & Feed */}
                    <div className="space-y-2">
                      <h5 className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">
                        {isSearchingYoutube ? 'Searching YouTube...' : 'Real YouTube Matches'}
                      </h5>
                      
                      {isSearchingYoutube ? (
                        <div className="flex items-center justify-center py-6 gap-2 text-slate-400 text-xs font-mono">
                          <div className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                          <span>Streaming real-time catalog...</span>
                        </div>
                      ) : youtubeResults.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
                          {youtubeResults.map((video) => (
                            <button
                              key={video.id}
                              onClick={() => {
                                setActiveVideoId(video.id);
                                setIsPlaying(true);
                                setCurrentSong(video.title);
                                addTerminalLog(`[PLAY] User clicked to stream video: ${video.title}`);
                              }}
                              className={`flex gap-2.5 p-1.5 rounded-lg border text-left transition-all hover:bg-slate-900/80 cursor-pointer ${
                                activeVideoId === video.id
                                  ? 'bg-rose-950/20 border-rose-500/40'
                                  : 'bg-slate-900/30 border-slate-800/40'
                              }`}
                            >
                              <img
                                src={video.thumbnail}
                                alt={video.title}
                                referrerPolicy="no-referrer"
                                className="w-16 h-10 object-cover rounded border border-slate-800 shrink-0"
                              />
                              <div className="flex-1 min-w-0 flex flex-col justify-between">
                                <p className="text-[10px] font-semibold text-slate-200 truncate line-clamp-2 leading-tight">
                                  {video.title}
                                </p>
                                <div className="flex items-center justify-between text-[8px] text-slate-400 font-mono mt-0.5">
                                  <span className="truncate max-w-[65px]">{video.channel}</span>
                                  <span>{video.views}</span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4 text-[10px] text-slate-500 font-mono">
                          No videos active. Speak to play any song or video.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeApp === 'spotify' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-sans">
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-1.5">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1">
                <Music className="w-3.5 h-3.5 text-emerald-400" /> Spotify Music Live
              </span>
              <div className="w-12" />
            </div>

            <div className="flex-1 bg-gradient-to-b from-emerald-950/40 via-slate-950 to-slate-950 p-6 flex flex-col md:flex-row items-center gap-6 justify-center overflow-y-auto">
              
              {/* Synergized Spotify Artwork / real-time player */}
              <div className="w-48 h-48 md:w-56 md:h-56 rounded-xl bg-black border border-emerald-500/20 shadow-2xl overflow-hidden relative flex items-center justify-center shrink-0">
                {isPlaying && activeVideoId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1&enablejsapi=1&volume=${volume}`}
                    title="Spotify Stream Sync"
                    className="w-full h-full border-0"
                    allow="autoplay; encrypted-media"
                  />
                ) : (
                  <div className="text-center p-4 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-2.5 animate-pulse">
                      <Music className="w-8 h-8" />
                    </div>
                    <span className="text-xs text-slate-400">Stream Paused</span>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-4 text-center md:text-left max-w-xs">
                <div>
                  <span className="text-[9px] uppercase font-bold tracking-widest text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    LIVE STREAM TUNNEL
                  </span>
                  <h4 className="text-base font-bold text-slate-100 truncate mt-2">{currentSong}</h4>
                  <p className="text-xs text-slate-400">Synced to real-time YouTube stream</p>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-1000" 
                      style={{ width: isPlaying ? '68%' : '20%' }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                    <span>{isPlaying ? '02:14' : '00:00'}</span>
                    <span>04:15</span>
                  </div>
                </div>

                <div className="flex items-center justify-center md:justify-start gap-4">
                  <button 
                    onClick={() => {
                      setIsPlaying(!isPlaying);
                      addTerminalLog(`[SYS] User toggled Spotify play state: ${!isPlaying ? 'PLAY' : 'PAUSE'}`);
                    }} 
                    className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg font-bold cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-5 h-5 fill-black text-black" /> : <Play className="w-5 h-5 fill-black text-black ml-0.5" />}
                  </button>
                  <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg text-xs text-slate-300 font-mono">
                    <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{volume}%</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {activeApp === 'terminal' && (
          <div className="absolute inset-6 bg-slate-950/95 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden font-mono z-20">
            <div className="h-8 bg-slate-900 px-4 flex items-center justify-between border-b border-slate-800 select-none">
              <span className="text-xs text-indigo-400 font-bold">&gt;_ Kernel Virtual Console</span>
              <button onClick={() => setActiveApp('none')} className="text-slate-500 hover:text-slate-200 cursor-pointer"><Square className="w-3 h-3" /></button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto text-xs text-indigo-300 space-y-1 font-mono">
              {terminalLogs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <ChevronRight className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                  <span className="leading-relaxed whitespace-pre-wrap text-left">{log}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeApp === 'notes' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-sans">
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-400" /> Notes System Core
              </span>
              <button 
                onClick={() => {
                  const newNote = {
                    id: Math.random().toString(36).substring(2, 9),
                    title: 'New Secure Note',
                    content: 'Write here...',
                    date: new Date().toISOString().split('T')[0]
                  };
                  const updated = [newNote, ...notes];
                  setNotes(updated);
                  localStorage.setItem('virtual_os_notes', JSON.stringify(updated));
                  setActiveNoteId(newNote.id);
                  setNoteTitleInput(newNote.title);
                  setNoteContentInput(newNote.content);
                  addTerminalLog('[SYS] New memo allocated');
                }}
                className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-slate-100 text-[10px] px-2 py-1 rounded font-mono font-bold cursor-pointer transition-all"
              >
                <Plus className="w-3 h-3" /> NEW_MEMO
              </button>
            </div>

            <div className="flex-1 flex overflow-hidden">
              {/* Notes Sidebar */}
              <div className="w-1/3 border-r border-slate-800 bg-slate-950/40 overflow-y-auto p-2 space-y-1">
                {notes.map(note => (
                  <button
                    key={note.id}
                    onClick={() => {
                      setActiveNoteId(note.id);
                      setNoteTitleInput(note.title);
                      setNoteContentInput(note.content);
                    }}
                    className={`w-full p-2 rounded-lg text-left transition-all flex flex-col gap-0.5 cursor-pointer ${
                      activeNoteId === note.id ? 'bg-indigo-500/10 border border-indigo-500/30' : 'border border-transparent hover:bg-slate-900/60'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-200 truncate">{note.title}</span>
                    <span className="text-[9px] text-slate-500 font-mono">{note.date}</span>
                  </button>
                ))}
              </div>

              {/* Note Editor Pane */}
              <div className="flex-1 bg-slate-950/20 p-4 flex flex-col gap-3">
                {notes.find(n => n.id === activeNoteId) ? (
                  <>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2 shrink-0">
                      <input
                        type="text"
                        value={noteTitleInput}
                        onChange={(e) => {
                          setNoteTitleInput(e.target.value);
                          const updated = notes.map(n => n.id === activeNoteId ? { ...n, title: e.target.value } : n);
                          setNotes(updated);
                          localStorage.setItem('virtual_os_notes', JSON.stringify(updated));
                        }}
                        className="bg-transparent text-slate-100 text-xs font-bold border-none outline-none focus:ring-0 w-full"
                        placeholder="Note Title"
                      />
                      <button
                        onClick={() => {
                          const updated = notes.filter(n => n.id !== activeNoteId);
                          setNotes(updated);
                          localStorage.setItem('virtual_os_notes', JSON.stringify(updated));
                          if (updated.length > 0) {
                            setActiveNoteId(updated[0].id);
                            setNoteTitleInput(updated[0].title);
                            setNoteContentInput(updated[0].content);
                          } else {
                            setActiveNoteId('');
                            setNoteTitleInput('');
                            setNoteContentInput('');
                          }
                          addTerminalLog('[SYS] Memo deleted from disk');
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-slate-900 transition-colors cursor-pointer"
                        title="Delete this note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      value={noteContentInput}
                      onChange={(e) => {
                        setNoteContentInput(e.target.value);
                        const updated = notes.map(n => n.id === activeNoteId ? { ...n, content: e.target.value } : n);
                        setNotes(updated);
                        localStorage.setItem('virtual_os_notes', JSON.stringify(updated));
                      }}
                      className="w-full flex-1 bg-transparent text-slate-300 text-xs border-none outline-none focus:ring-0 resize-none font-mono leading-relaxed"
                      placeholder="Type note body..."
                    />
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-xs font-mono">
                    <FileText className="w-8 h-8 text-slate-700 mb-2" />
                    <span>No active note selected</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeApp === 'sysmon' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-mono text-left">
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none shrink-0">
              <div className="flex items-center gap-1.5">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Resource Performance Monitor
              </span>
              <div className="w-12" />
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-5 bg-slate-950/40">
              {/* Dynamic Progress Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-900/80 border border-slate-800/80 p-3 rounded-xl flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">CPU_USAGE</span>
                    <span className="text-xs font-bold text-indigo-400">{sysCpu}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mt-2.5">
                    <div className="bg-indigo-500 h-full transition-all duration-1000" style={{ width: `${sysCpu}%` }} />
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800/80 p-3 rounded-xl flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">RAM_COMMITTED</span>
                    <span className="text-xs font-bold text-emerald-400">{sysRam}%</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mt-2.5">
                    <div className="bg-emerald-500 h-full transition-all duration-1000" style={{ width: `${sysRam}%` }} />
                  </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800/80 p-3 rounded-xl flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 uppercase font-bold">NET_THROUGHPUT</span>
                    <span className="text-xs font-bold text-cyan-400">{sysNetwork} MB/s</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mt-2.5">
                    <div className="bg-cyan-500 h-full transition-all duration-1000" style={{ width: `${(sysNetwork / 15) * 100}%` }} />
                  </div>
                </div>
              </div>

              {/* Task Process list */}
              <div className="space-y-2">
                <h5 className="text-[10px] uppercase font-bold tracking-wider text-indigo-400">Active Host Sub-Processes</h5>
                <div className="bg-slate-900 border border-slate-800/60 rounded-xl overflow-hidden text-[10px]">
                  <div className="grid grid-cols-4 bg-slate-950 p-2 border-b border-slate-800 text-slate-500 font-bold uppercase">
                    <span>Process Name</span>
                    <span>Status</span>
                    <span className="text-right">CPU</span>
                    <span className="text-right">RAM</span>
                  </div>
                  <div className="divide-y divide-slate-800/40 font-mono text-slate-300">
                    <div className="grid grid-cols-4 p-2">
                      <span className="text-indigo-400 font-semibold">ChromeProxyEngine.sys</span>
                      <span className="text-emerald-400">NOMINAL</span>
                      <span className="text-right">{(sysCpu * 0.35).toFixed(1)}%</span>
                      <span className="text-right">184 MB</span>
                    </div>
                    <div className="grid grid-cols-4 p-2">
                      <span className="text-indigo-400 font-semibold">VocalSynthesizer.exe</span>
                      <span className="text-emerald-400">STANDBY</span>
                      <span className="text-right">0.0%</span>
                      <span className="text-right">42 MB</span>
                    </div>
                    <div className="grid grid-cols-4 p-2">
                      <span className="text-indigo-400 font-semibold">AnimeBoyLipSync.dll</span>
                      <span className="text-emerald-400">SYNCING</span>
                      <span className="text-right">{(sysCpu * 0.15).toFixed(1)}%</span>
                      <span className="text-right">64 MB</span>
                    </div>
                    <div className="grid grid-cols-4 p-2">
                      <span className="text-indigo-400 font-semibold">MasterCommandLoop.bin</span>
                      <span className="text-emerald-400">NOMINAL</span>
                      <span className="text-right">{(sysCpu * 0.08).toFixed(1)}%</span>
                      <span className="text-right">28 MB</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeApp === 'files' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-sans text-left">
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none shrink-0">
              <div className="flex items-center gap-1.5">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-indigo-400" /> Secure Sandbox File System
              </span>
              <div className="w-12" />
            </div>

            <div className="flex-1 flex overflow-hidden">
              {/* Directory structure tree */}
              <div className="w-1/3 border-r border-slate-800 bg-slate-950/40 p-3 text-[11px] font-mono text-slate-400 space-y-3 shrink-0">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Quick Access</span>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-indigo-400 font-semibold">
                    <FolderOpen className="w-3.5 h-3.5" /> /sandbox
                  </div>
                  <div className="pl-4 flex flex-col gap-1.5 border-l border-slate-800">
                    <div className="text-slate-300 flex items-center gap-1 text-left">├─ system</div>
                    <div className="text-slate-300 flex items-center gap-1 text-left">├─ documents</div>
                    <div className="text-slate-300 flex items-center gap-1 text-left">└─ configs</div>
                  </div>
                </div>
              </div>

              {/* Files Viewer */}
              <div className="flex-1 p-4 bg-slate-950/30 overflow-y-auto flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-2 shrink-0">
                  {virtualFiles.map((file, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedFileName(file.name)}
                      className={`p-2.5 rounded-lg border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                        selectedFileName === file.name 
                          ? 'bg-indigo-500/10 border-indigo-500/40 shadow-inner' 
                          : 'bg-slate-900/50 border-slate-800/40 hover:bg-slate-900'
                      }`}
                    >
                      <FileText className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-200 truncate">{file.name}</p>
                        <p className="text-[9px] text-slate-500 font-mono mt-0.5 uppercase">{file.size} • {file.type}</p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* File Contents Reader Panel */}
                <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-3.5 font-mono text-[11px] text-indigo-300 overflow-y-auto select-text leading-relaxed text-left min-h-[140px]">
                  <p className="text-slate-500 border-b border-slate-900 pb-1 mb-2 uppercase text-[9px]">File Buffer Reader // {selectedFileName}</p>
                  <pre className="whitespace-pre-wrap">{virtualFiles.find(f => f.name === selectedFileName)?.content}</pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeApp === 'excel' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-sans">
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors cursor-pointer" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors cursor-pointer" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" /> Excel Spreadsheet Simulator
              </span>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => {
                    setExcelData([
                      ['Product/Task', 'Q1 Target', 'Q1 Actual', 'Variance', 'Status', 'F', 'G', 'H'],
                      ['AI Agent Integration', '50000', '58500', '=C2-B2', 'Completed', '', '', ''],
                      ['Security Audit Core', '12000', '11800', '=C3-B3', 'Pending', '', '', ''],
                      ['Recruiter CRM Database', '35000', '41200', '=C4-B4', 'Completed', '', '', ''],
                      ['Workflow Engine Beta', '20000', '23000', '=C5-B5', 'Completed', '', '', ''],
                      ['Total Revenue', '=SUM(B2:B5)', '=SUM(C2:C5)', '=C6-B6', '', '', '', ''],
                      ['', '', '', '', '', '', '', ''],
                      ['', '', '', '', '', '', '', ''],
                    ]);
                    addTerminalLog('[EXCEL] Reset sheet with corporate sales template');
                  }}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] px-2 py-1 rounded font-mono text-slate-300 hover:text-white cursor-pointer"
                >
                  Template: Sales
                </button>
                <button 
                  onClick={() => {
                    setExcelData([
                      ['Candidate', 'Role/Position', 'Technical Score', 'HR Fit', 'Status', 'Rating', 'G', 'H'],
                      ['Alexander Mercer', 'AI Architect', '94', '90', 'Offer Sent', '5', '', ''],
                      ['Elena Rostova', 'React Engineer', '88', '92', 'Interviewing', '4', '', ''],
                      ['Kenji Takahashi', 'DevOps Lead', '85', '80', 'Technical Check', '4', '', ''],
                      ['Sarah Jenkins', 'Product Owner', '75', '95', 'HR Round', '3', '', ''],
                      ['Average Fit', '=AVERAGE(C2:C5)', '=AVERAGE(D2:D5)', '', '', '', '', ''],
                      ['', '', '', '', '', '', '', ''],
                      ['', '', '', '', '', '', '', ''],
                    ]);
                    addTerminalLog('[EXCEL] Loaded recruiter candidate tracking template');
                  }}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] px-2 py-1 rounded font-mono text-slate-300 hover:text-white cursor-pointer"
                >
                  Template: Recruitment
                </button>
              </div>
            </div>

            {/* Formula Bar */}
            <div className="h-9 bg-slate-950 border-b border-slate-800/80 px-3 flex items-center gap-2 select-none">
              <div className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] font-mono text-indigo-400 font-bold shrink-0 min-w-[44px] text-center">
                {excelActiveCell ? `${String.fromCharCode(65 + excelActiveCell.col)}${excelActiveCell.row + 1}` : 'N/A'}
              </div>
              <div className="text-[11px] font-mono font-semibold text-slate-400 italic shrink-0">
                fx
              </div>
              <input 
                type="text"
                value={excelFormulaBar}
                onChange={(e) => {
                  setExcelFormulaBar(e.target.value);
                  if (excelActiveCell) {
                    setExcelData(prev => {
                      const updated = prev.map(row => [...row]);
                      updated[excelActiveCell.row][excelActiveCell.col] = e.target.value;
                      return updated;
                    });
                  }
                }}
                placeholder="Enter cell value or formula (e.g., =SUM(B2:B5), =C2-B2, =AVERAGE(C2:C5))"
                className="flex-1 bg-slate-900 border border-slate-800/60 rounded px-2.5 py-1 text-xs text-slate-200 outline-none font-mono focus:border-emerald-500/50"
              />
            </div>

            <div className="flex-1 flex overflow-hidden bg-slate-950">
              {/* Spreadsheet Grid */}
              <div className="flex-1 overflow-auto p-2">
                <table className="border-collapse table-fixed w-full text-left text-xs font-mono text-slate-400 border border-slate-800 select-none">
                  <thead>
                    <tr className="bg-slate-900 text-center text-[10px] font-bold">
                      <th className="w-10 border border-slate-800 bg-slate-950 text-slate-600"></th>
                      <th className="border border-slate-800 py-1 text-slate-300">A</th>
                      <th className="border border-slate-800 py-1 text-slate-300">B</th>
                      <th className="border border-slate-800 py-1 text-slate-300">C</th>
                      <th className="border border-slate-800 py-1 text-slate-300">D</th>
                      <th className="border border-slate-800 py-1 text-slate-300">E</th>
                      <th className="border border-slate-800 py-1 text-slate-300">F</th>
                      <th className="border border-slate-800 py-1 text-slate-300">G</th>
                      <th className="border border-slate-800 py-1 text-slate-300">H</th>
                    </tr>
                  </thead>
                  <tbody>
                    {excelData.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-900/30">
                        <td className="bg-slate-900 border border-slate-800 text-center font-bold text-slate-600 text-[10px] h-6">{rIdx + 1}</td>
                        {row.map((cell, cIdx) => {
                          const evaluated = evaluateCell(rIdx, cIdx, cell, excelData);
                          const isActive = excelActiveCell && excelActiveCell.row === rIdx && excelActiveCell.col === cIdx;
                          return (
                            <td 
                              key={cIdx}
                              onClick={() => {
                                setExcelActiveCell({row: rIdx, col: cIdx});
                                setExcelFormulaBar(cell);
                              }}
                              className={`border border-slate-800/80 px-2 py-0.5 truncate relative cursor-text text-left select-text ${
                                isActive ? 'bg-emerald-500/10 ring-1 ring-emerald-500 outline-none text-emerald-300' : 'text-slate-300 hover:bg-slate-800/20'
                              } ${evaluated !== cell ? 'text-indigo-300 font-semibold' : ''}`}
                            >
                              {isActive ? (
                                <input
                                  type="text"
                                  value={cell}
                                  onChange={(e) => {
                                    setExcelFormulaBar(e.target.value);
                                    setExcelData(prev => {
                                      const updated = prev.map(row => [...row]);
                                      updated[rIdx][cIdx] = e.target.value;
                                      return updated;
                                    });
                                  }}
                                  className="absolute inset-0 w-full h-full bg-slate-900 text-slate-100 px-2 font-mono text-xs border-none outline-none focus:ring-0"
                                  autoFocus
                                />
                              ) : (
                                evaluated
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Dynamic Chart Sidebar based on the data */}
              <div className="w-64 border-l border-slate-800 bg-slate-950/40 p-3 flex flex-col gap-3 text-left overflow-y-auto">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Live Analytics Engine</span>
                
                {/* Visual Chart Bars */}
                <div className="bg-slate-900/60 p-3 border border-slate-800/60 rounded-xl space-y-3 shrink-0">
                  <span className="text-[10px] text-emerald-400 font-bold font-mono">DATA VISUALIZATION</span>
                  <div className="space-y-2">
                    {excelData.slice(1, 5).map((row, idx) => {
                      const label = row[0] || `Row ${idx + 2}`;
                      const rawTarget = evaluateCell(idx + 1, 1, row[1], excelData);
                      const rawActual = evaluateCell(idx + 1, 2, row[2], excelData);
                      
                      const targetVal = parseFloat(rawTarget) || 0;
                      const actualVal = parseFloat(rawActual) || 0;
                      
                      const maxVal = Math.max(...excelData.slice(1, 5).map(r => {
                        const target = parseFloat(evaluateCell(0, 1, r[1], excelData)) || 1;
                        const actual = parseFloat(evaluateCell(0, 2, r[2], excelData)) || 1;
                        return Math.max(target, actual, 100);
                      }));
                      
                      const targetPct = maxVal > 0 ? (targetVal / maxVal) * 100 : 0;
                      const actualPct = maxVal > 0 ? (actualVal / maxVal) * 100 : 0;
                      
                      return (
                        <div key={idx} className="space-y-1 font-sans">
                          <div className="flex justify-between text-[10px] text-slate-300 font-medium">
                            <span className="truncate max-w-[120px]">{label}</span>
                            <span className="font-mono text-[9px] text-slate-500">{actualVal.toLocaleString()} / {targetVal.toLocaleString()}</span>
                          </div>
                          <div className="relative h-2 bg-slate-950 rounded-full overflow-hidden flex flex-col justify-center">
                            <div 
                              className="absolute left-0 top-0 h-1 bg-indigo-500 rounded-full transition-all duration-500" 
                              style={{ width: `${targetPct}%` }}
                            />
                            <div 
                              className="absolute left-0 bottom-0 h-1 bg-emerald-400 rounded-full transition-all duration-500" 
                              style={{ width: `${actualPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Automation Log */}
                <div className="bg-slate-900/40 p-3 border border-slate-800/40 rounded-xl font-mono text-[9px] text-slate-400 flex-1 space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 block uppercase">Spreadsheet Calculations</span>
                  <p className="leading-relaxed">
                    - Formulas: <span className="text-emerald-400 font-bold">ACTIVE</span><br />
                    - Recalculation: <span className="text-indigo-400">ON CHANGE</span><br />
                    - Live syncing: <span className="text-emerald-400">ENABLED</span>
                  </p>
                  <div className="border-t border-slate-800/80 pt-2 text-[8px] text-slate-500">
                    Try asking "Cipher, edit actual revenue of AI Agent to 60000" or "Generate recruitment tracking sheet in excel".
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeApp === 'word' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-sans">
            {/* Header */}
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors cursor-pointer" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors cursor-pointer" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-400" /> Word Document Processor
              </span>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => {
                    setWordDocTitle('Professional Executive CV - Alexander Mercer');
                    setWordDocContent(`# CV: Alexander Mercer
**Artificial Intelligence Engineer & Core Architect**

## Contact
Email: contact@cipher-sandbox.net

## Overview
Accomplished software architect specializing in voice agent interface loops and modular desktop automation modules.`);
                    addTerminalLog('[WORD] Loaded CV template');
                  }}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] px-2 py-1 rounded font-mono text-slate-300 hover:text-white cursor-pointer"
                >
                  Template: CV
                </button>
                <button 
                  onClick={() => {
                    setWordDocTitle('Operations automation Business Proposal');
                    setWordDocContent(`# Corporate Operations Proposal

## Context
Manual processes consume over 40% of corporate time.

## Strategy
cipher automates document creation, excel cell editing, and system command scheduling with 100% precision.`);
                    addTerminalLog('[WORD] Loaded Proposal template');
                  }}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] px-2 py-1 rounded font-mono text-slate-300 hover:text-white cursor-pointer"
                >
                  Template: Proposal
                </button>
              </div>
            </div>

            {/* Document Ribbon Controls */}
            <div className="h-11 bg-slate-950 border-b border-slate-800 px-4 flex items-center gap-4 select-none shrink-0 overflow-x-auto">
              <div className="flex items-center gap-1 border-r border-slate-800 pr-3">
                <button 
                  onClick={() => setWordFormatting('elegant')} 
                  className={`px-2.5 py-1 rounded font-mono text-[10px] transition-all cursor-pointer ${wordFormatting === 'elegant' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold' : 'text-slate-400 hover:bg-slate-900'}`}
                >
                  ELEGANT
                </button>
                <button 
                  onClick={() => setWordFormatting('clean')} 
                  className={`px-2.5 py-1 rounded font-mono text-[10px] transition-all cursor-pointer ${wordFormatting === 'clean' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold' : 'text-slate-400 hover:bg-slate-900'}`}
                >
                  CLEAN
                </button>
                <button 
                  onClick={() => setWordFormatting('normal')} 
                  className={`px-2.5 py-1 rounded font-mono text-[10px] transition-all cursor-pointer ${wordFormatting === 'normal' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold' : 'text-slate-400 hover:bg-slate-900'}`}
                >
                  NORMAL
                </button>
              </div>

              <div className="text-[11px] text-slate-400 font-mono flex items-center gap-2">
                <span>Words: <strong className="text-slate-200">{wordDocContent.split(/\s+/).filter(Boolean).length}</strong></span>
                <span>•</span>
                <span>Format: <strong className="text-blue-400 uppercase">{wordFormatting}</strong></span>
              </div>
            </div>

            {/* Document Editor Layout */}
            <div className="flex-1 flex overflow-hidden bg-slate-950/50 p-4 justify-center items-stretch gap-4">
              {/* Document Editor Area */}
              <div className="w-1/2 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono text-left">Document Source editor</span>
                <input 
                  type="text"
                  value={wordDocTitle}
                  onChange={(e) => setWordDocTitle(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded px-3 py-1 text-xs font-bold text-slate-100 outline-none w-full"
                  placeholder="Document Title"
                />
                <textarea 
                  value={wordDocContent}
                  onChange={(e) => setWordDocContent(e.target.value)}
                  className="flex-1 w-full bg-slate-900 border border-slate-800 rounded p-3 font-mono text-xs text-slate-300 outline-none resize-none leading-relaxed"
                  placeholder="Type document content here (Supports standard headers # and bullet points -)..."
                />
              </div>

              {/* Document Live Simulation Page Preview */}
              <div className="w-1/2 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono text-left">A4 PRINT SIMULATED PREVIEW</span>
                <div className="flex-1 bg-white shadow-2xl rounded-lg p-6 overflow-y-auto text-left flex flex-col max-h-[350px]">
                  {/* Word Header style */}
                  <div className="border-b-2 border-slate-300 pb-3 mb-4 shrink-0 text-center select-all">
                    <h1 className={`text-xl font-bold text-slate-800 tracking-wide uppercase ${
                      wordFormatting === 'elegant' ? 'font-serif text-blue-900 tracking-wider' : 'font-sans text-slate-800 font-bold'
                    }`}>
                      {wordDocTitle || 'Untitled Document'}
                    </h1>
                    <div className="text-[9px] text-slate-500 font-mono tracking-widest uppercase mt-1">
                      Cipher Intelligent System Document Output // 2026
                    </div>
                  </div>

                  {/* Body Text */}
                  <div className={`text-xs text-slate-700 flex-1 whitespace-pre-line leading-relaxed select-all ${
                    wordFormatting === 'elegant' ? 'font-serif' : 'font-sans'
                  }`}>
                    {wordDocContent}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeApp === 'slides' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-sans">
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none shrink-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors cursor-pointer" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors cursor-pointer" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <Presentation className="w-3.5 h-3.5 text-orange-500" /> Slides Presentation Builder
              </span>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => {
                    setSlides([
                      { title: 'CIPHER AI WORKSPACE CO-PILOT', subtitle: 'Disrupting Enterprise Operations with Voice Control', bullets: ['Eliminating overhead by 80%', 'Direct, multi-app background command dispatching', 'Ready-to-deploy enterprise integration'], layout: 'title' },
                      { title: 'The Problem & Market Gap', subtitle: 'The Enterprise Friction Layer', bullets: ['Millions of hours lost navigating nested enterprise tabs', 'Spreadsheet and contract formatting is slow and error-prone', 'Siloed tools restrict cross-app intelligence loops'], layout: 'split' },
                      { title: 'Business Model & Trajectory', subtitle: 'Scale & Value Paradigm', bullets: ['SaaS Seat-based model for modern workspaces', 'Zero hardware footprint; secure sandbox execution', 'Unlocking billions in developer productivity metrics'], layout: 'tech' }
                    ]);
                    setActiveSlideIdx(0);
                    addTerminalLog('[SLIDES] Generated Pitch Deck slides template');
                  }}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] px-2 py-1 rounded font-mono text-slate-300 hover:text-white cursor-pointer"
                >
                  Topic: Pitch
                </button>
                <button 
                  onClick={() => {
                    setSlides([
                      { title: 'Q1 BUSINESS PERFORMANCE REPORT', subtitle: 'Autonomous AI Operations Validation Metrics', bullets: ['Performance indicators exceeded by 38%', 'Active database integration completes successfully', 'Word & Excel compilation latency reduced'], layout: 'title' },
                      { title: 'Key Growth Metrics', subtitle: 'Sustained Operational Efficiency', bullets: ['12,400 automated reports prepared', 'Formula integrity kept at 100% accuracy', 'Customer pipeline deal value up to $460K'], layout: 'split' },
                      { title: 'Core Objectives Q2', subtitle: 'Expansion Vectors & Direct Grounding', bullets: ['Integrate dynamic Outlook calendars with team schedules', 'Roll out high-speed PDF rendering pipelines', 'Enhance multi-language support in companion kernels'], layout: 'tech' }
                    ]);
                    setActiveSlideIdx(0);
                    addTerminalLog('[SLIDES] Generated Corporate Performance Report template');
                  }}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] px-2 py-1 rounded font-mono text-slate-300 hover:text-white cursor-pointer"
                >
                  Topic: Report
                </button>
              </div>
            </div>

            {/* Slide Editor Workspace */}
            <div className="flex-1 flex overflow-hidden bg-slate-950/40">
              {/* Left Slide Navigator Sidebar */}
              <div className="w-48 border-r border-slate-800 bg-slate-950/60 p-2 flex flex-col gap-2 overflow-y-auto">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono text-left px-1">Slides Navigator</span>
                <div className="space-y-2 flex-1">
                  {slides.map((slide, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`w-full p-2.5 rounded-lg text-left border transition-all flex flex-col gap-1 cursor-pointer ${
                        activeSlideIdx === idx ? 'bg-orange-500/10 border-orange-500/40' : 'border-slate-800/60 hover:bg-slate-900/60'
                      }`}
                    >
                      <span className="text-[9px] font-mono text-slate-500">SLIDE {idx + 1}</span>
                      <span className="text-[10px] font-bold text-slate-200 truncate">{slide.title || 'Untitled Slide'}</span>
                      <span className="text-[9px] text-slate-400 truncate">{slide.subtitle}</span>
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    setSlides(prev => [
                      ...prev,
                      { title: 'New Slide title', subtitle: 'Enter a crisp subtitle', bullets: ['Point number one', 'Point number two'], layout: 'split' }
                    ]);
                    setActiveSlideIdx(slides.length);
                    addTerminalLog('[SLIDES] Appended a new blank slide');
                  }}
                  className="w-full py-1.5 border border-dashed border-slate-800 hover:border-orange-500/30 text-slate-400 hover:text-orange-400 text-[10px] font-mono rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Slide
                </button>
              </div>

              {/* Active Slide Canvas View */}
              <div className="flex-1 flex flex-col p-4 gap-4 overflow-y-auto">
                {slides[activeSlideIdx] ? (
                  <div className="flex-1 flex flex-col lg:flex-row gap-4 items-stretch justify-center">
                    {/* Visual Slide Rendering */}
                    <div className="flex-1 bg-gradient-to-br from-slate-950 to-indigo-950/20 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden min-h-[220px] select-all">
                      {/* Decorative slide matrix dots */}
                      <div className="absolute top-4 right-4 text-[9px] font-mono text-orange-500/40 uppercase tracking-widest flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-orange-500" /> SLIDE {activeSlideIdx + 1} OF {slides.length}
                      </div>

                      {slides[activeSlideIdx].layout === 'title' ? (
                        <div className="my-auto text-center space-y-3">
                          <h2 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight leading-tight uppercase font-sans">
                            {slides[activeSlideIdx].title || 'Untitled Slide'}
                          </h2>
                          <p className="text-xs text-orange-400/80 font-mono tracking-wider font-semibold">
                            {slides[activeSlideIdx].subtitle}
                          </p>
                        </div>
                      ) : slides[activeSlideIdx].layout === 'tech' ? (
                        <div className="flex-1 flex flex-col justify-between pt-2">
                          <div className="space-y-1">
                            <h2 className="text-md font-bold text-indigo-400 tracking-tight uppercase font-mono">
                              {slides[activeSlideIdx].title}
                            </h2>
                            <p className="text-[10px] text-slate-500 font-mono italic">
                              {slides[activeSlideIdx].subtitle}
                            </p>
                          </div>
                          <div className="mt-4 space-y-1.5 flex-1 flex flex-col justify-center">
                            {slides[activeSlideIdx].bullets.map((b, bIdx) => (
                              <div key={bIdx} className="flex items-start gap-2 text-xs text-slate-300 font-mono bg-slate-900/60 p-2 border border-slate-800/40 rounded-lg">
                                <span className="text-indigo-400">&gt;</span>
                                <span className="text-left leading-relaxed">{b}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col justify-between pt-2">
                          <div className="space-y-1">
                            <h2 className="text-lg font-extrabold text-slate-100 tracking-tight leading-snug uppercase">
                              {slides[activeSlideIdx].title}
                            </h2>
                            <p className="text-xs text-orange-400 font-medium">
                              {slides[activeSlideIdx].subtitle}
                            </p>
                          </div>
                          <ul className="mt-4 space-y-2 list-none flex-1 flex flex-col justify-center">
                            {slides[activeSlideIdx].bullets.map((b, bIdx) => (
                              <li key={bIdx} className="flex items-start gap-2.5 text-[11px] text-slate-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-1.5 shrink-0" />
                                <span className="text-left leading-relaxed">{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Presentation Footer branding */}
                      <div className="border-t border-slate-800/60 pt-3 mt-4 flex justify-between items-center text-[8px] font-mono text-slate-500 uppercase tracking-widest shrink-0 select-none">
                        <span>Cipher Core Intelligence Slide Engine</span>
                        <span>CONFIDENTIAL // ENTERPRISE</span>
                      </div>
                    </div>

                    {/* Inline Content Editor */}
                    <div className="w-full lg:w-72 bg-slate-900/40 p-3 border border-slate-800/60 rounded-2xl flex flex-col gap-3 text-left">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">Content Editor</span>
                      <div className="space-y-2 text-xs">
                        <label className="text-[10px] text-slate-400 font-mono block uppercase">Slide Layout</label>
                        <div className="grid grid-cols-3 gap-1">
                          {(['title', 'split', 'tech'] as const).map(lay => (
                            <button
                              key={lay}
                              onClick={() => setSlides(prev => prev.map((s, i) => i === activeSlideIdx ? { ...s, layout: lay } : s))}
                              className={`py-1 rounded font-mono text-[9px] uppercase border transition-all cursor-pointer ${
                                slides[activeSlideIdx].layout === lay ? 'bg-orange-500/10 text-orange-400 border-orange-500/30' : 'border-slate-800 text-slate-400 hover:bg-slate-900'
                              }`}
                            >
                              {lay}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2 text-xs">
                        <label className="text-[10px] text-slate-400 font-mono block uppercase">Heading Title</label>
                        <input
                          type="text"
                          value={slides[activeSlideIdx].title}
                          onChange={(e) => setSlides(prev => prev.map((s, i) => i === activeSlideIdx ? { ...s, title: e.target.value } : s))}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 outline-none focus:border-orange-500/40"
                          placeholder="Heading Title"
                        />
                      </div>

                      <div className="space-y-2 text-xs">
                        <label className="text-[10px] text-slate-400 font-mono block uppercase">Sub-heading / Caption</label>
                        <input
                          type="text"
                          value={slides[activeSlideIdx].subtitle}
                          onChange={(e) => setSlides(prev => prev.map((s, i) => i === activeSlideIdx ? { ...s, subtitle: e.target.value } : s))}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 outline-none focus:border-orange-500/40"
                          placeholder="Subtitle"
                        />
                      </div>

                      <div className="space-y-2 text-xs flex-1 flex flex-col">
                        <label className="text-[10px] text-slate-400 font-mono block uppercase">Bullet Points (One per line)</label>
                        <textarea
                          value={slides[activeSlideIdx].bullets.join('\n')}
                          onChange={(e) => setSlides(prev => prev.map((s, i) => i === activeSlideIdx ? { ...s, bullets: e.target.value.split('\n') } : s))}
                          className="w-full flex-1 min-h-[80px] bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 font-mono outline-none focus:border-orange-500/40 resize-none"
                          placeholder="Enter bullet points"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-xs font-mono">
                    <Presentation className="w-10 h-10 text-slate-700 mb-2" />
                    <span>Click 'Add Slide' or generate slides to begin.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeApp === 'outlook' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-sans">
            {/* Header */}
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none shrink-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors cursor-pointer" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors cursor-pointer" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-sky-400" /> Outlook Client Simulator
              </span>
              <div className="w-12" />
            </div>

            {/* Outlook Master Panel */}
            <div className="flex-1 flex overflow-hidden bg-slate-950">
              {/* Left outlook sidebar rail */}
              <div className="w-14 bg-slate-950 border-r border-slate-800/80 flex flex-col items-center py-4 gap-4 shrink-0">
                <button 
                  onClick={() => setActiveEmailId('e1')} 
                  className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center transition-all cursor-pointer"
                  title="Inbox Feed"
                >
                  <Mail className="w-5 h-5" />
                </button>
                <div className="w-8 border-t border-slate-800/80" />
                <div className="flex-1 flex flex-col gap-3">
                  <span className="text-[8px] font-bold text-slate-600 font-mono text-center uppercase tracking-wider block">Feed</span>
                  <div className="w-8 h-8 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 text-[10px] font-mono cursor-not-allowed">
                    Drafts
                  </div>
                  <div className="w-8 h-8 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 text-[10px] font-mono cursor-not-allowed">
                    Sent
                  </div>
                </div>
              </div>

              {/* Emails Grid lists & Viewer Split */}
              <div className="flex-1 flex items-stretch">
                {/* Inbox List Area */}
                <div className="w-1/3 border-r border-slate-800 bg-slate-950/20 flex flex-col overflow-hidden">
                  <div className="h-9 px-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
                    <span className="text-[10px] font-bold font-mono text-slate-400 uppercase">Inbox Messages</span>
                    <span className="bg-sky-500/20 text-sky-400 font-mono text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                      {emails.filter(e => e.unread).length} NEW
                    </span>
                  </div>
                  <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
                    {emails.map(email => (
                      <button
                        key={email.id}
                        onClick={() => {
                          setActiveEmailId(email.id);
                          setEmails(prev => prev.map(e => e.id === email.id ? { ...e, unread: false } : e));
                        }}
                        className={`w-full p-2.5 rounded-lg text-left border transition-all flex flex-col gap-1 relative cursor-pointer ${
                          activeEmailId === email.id ? 'bg-sky-500/10 border-sky-500/40' : 'border-transparent hover:bg-slate-900/50'
                        }`}
                      >
                        {email.unread && (
                          <span className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
                        )}
                        <span className="text-[10px] font-bold text-slate-300 truncate max-w-[140px] block">{email.from}</span>
                        <span className="text-[10px] text-slate-200 font-semibold truncate block">{email.subject}</span>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-[9px] text-slate-400 truncate max-w-[140px]">{email.body}</span>
                          <span className="text-[8px] font-mono text-slate-500">{email.date}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Email Reader View Pane */}
                <div className="flex-1 flex flex-col overflow-hidden bg-slate-950/40">
                  {emails.find(e => e.id === activeEmailId) ? (
                    <div className="flex-1 flex flex-col p-4 overflow-y-auto text-left justify-between">
                      <div className="space-y-4">
                        <div className="border-b border-slate-800 pb-3">
                          <span className="text-[9px] font-mono text-slate-500 block uppercase tracking-widest">Active Message View</span>
                          <h2 className="text-sm font-bold text-slate-100 mt-1">{emails.find(e => e.id === activeEmailId)?.subject}</h2>
                          <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-mono">
                            <span>From: <strong className="text-sky-300">{emails.find(e => e.id === activeEmailId)?.from}</strong></span>
                            <span>Received: {emails.find(e => e.id === activeEmailId)?.date}</span>
                          </div>
                        </div>

                        {/* Message Body content */}
                        <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans select-all p-3 bg-slate-900/30 border border-slate-800/40 rounded-xl min-h-[140px]">
                          {emails.find(e => e.id === activeEmailId)?.body}
                        </div>
                      </div>

                      {/* Calendar quick inline preview widget on bottom right */}
                      <div className="border-t border-slate-800/80 pt-4 mt-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-sky-400" /> Active Calendar Planner
                          </span>
                          <button
                            onClick={() => {
                              const t = prompt('Enter Event Title:', 'Corporate Team Alignment Meet');
                              const d = prompt('Enter Event Date:', '2026-07-15');
                              const tm = prompt('Enter Event Time:', '11:00 AM');
                              if (t) {
                                setCalendarEvents(prev => [...prev, { id: 'ev-' + Date.now(), title: t, date: d || '2026-07-15', time: tm || '11:00 AM', location: 'Virtual Sandbox Room' }]);
                                addTerminalLog(`[OUTLOOK] Dynamic manual calendar schedule: ${t}`);
                              }
                            }}
                            className="bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-[9px] px-2 py-0.5 rounded font-mono text-slate-300 cursor-pointer"
                          >
                            + Schedule Event
                          </button>
                        </div>

                        {/* Calendar items layout */}
                        <div className="grid grid-cols-2 gap-2">
                          {calendarEvents.map(event => (
                            <div key={event.id} className="bg-slate-900/60 border border-slate-800/60 rounded-lg p-2 flex flex-col gap-1 text-[10px] font-sans">
                              <span className="font-bold text-slate-200 truncate">{event.title}</span>
                              <div className="flex items-center justify-between text-[8px] font-mono text-slate-400">
                                <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5 text-sky-400" /> {event.time}</span>
                                <span>{event.date}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-xs font-mono">
                      <Mail className="w-8 h-8 text-slate-700 mb-2" />
                      <span>Select a message to open or draft response</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeApp === 'crm' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-sans">
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none shrink-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors cursor-pointer" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors cursor-pointer" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-violet-400" /> CRM Leads Pipeline Database
              </span>
              <div className="w-12" />
            </div>

            {/* CRM Main Workspace layout */}
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
              {/* Analytics Header Metrics */}
              <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/40 p-3 shrink-0 text-left">
                <div className="border-r border-slate-800/80 px-2">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Total Pipeline Value</span>
                  <span className="text-sm md:text-md font-bold text-violet-400 font-mono mt-0.5 block">
                    ${crmLeads.reduce((acc, lead) => lead.stage !== 'Lost' ? acc + lead.dealValue : acc, 0).toLocaleString()}
                  </span>
                </div>
                <div className="border-r border-slate-800/80 px-4">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Active Deals Funnel</span>
                  <span className="text-sm md:text-md font-bold text-emerald-400 font-mono mt-0.5 block">
                    {crmLeads.filter(l => l.stage !== 'Won' && l.stage !== 'Lost').length} In-Progress
                  </span>
                </div>
                <div className="px-4">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Closed Won Contracts</span>
                  <span className="text-sm md:text-md font-bold text-slate-100 font-mono mt-0.5 block">
                    {crmLeads.filter(l => l.stage === 'Won').length} Secured
                  </span>
                </div>
              </div>

              {/* Filter controls and inputs */}
              <div className="h-10 px-4 bg-slate-950 border-b border-slate-800/60 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <input
                    type="text"
                    value={crmSearch}
                    onChange={(e) => setCrmSearch(e.target.value)}
                    placeholder="Search leads by client name, company, or stage..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-xs text-slate-300 outline-none font-mono focus:border-violet-500/50"
                  />
                </div>
                <button
                  onClick={() => {
                    const name = prompt('Enter Client Name:', 'Alexander Mercer');
                    const company = prompt('Enter Company Name:', 'Aetheric Systems');
                    const value = parseFloat(prompt('Enter Deal Value ($):', '75000') || '0');
                    const email = prompt('Enter Contact Email:', 'mercer@aetheric.io');
                    if (name && company) {
                      setCrmLeads(prev => [
                        { id: 'lead-' + Date.now(), name, company, dealValue: value || 50000, stage: 'Lead', email: email || 'contact@aetheric.io' },
                        ...prev
                      ]);
                      addTerminalLog(`[CRM] Added custom business lead: ${name}`);
                    }
                  }}
                  className="bg-violet-600 hover:bg-violet-500 text-slate-100 text-[10px] px-2.5 py-1 rounded font-mono font-bold cursor-pointer transition-all shrink-0 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> ADD LEAD
                </button>
              </div>

              {/* CRM Pipeline Grid lists */}
              <div className="flex-1 overflow-auto p-3">
                <table className="w-full text-left border-collapse border border-slate-800 font-sans text-xs select-none">
                  <thead>
                    <tr className="bg-slate-900 text-[10px] font-bold text-slate-400 border-b border-slate-800 font-mono">
                      <th className="p-2 border-r border-slate-800">Client Name</th>
                      <th className="p-2 border-r border-slate-800">Enterprise Company</th>
                      <th className="p-2 border-r border-slate-800">Deal Value</th>
                      <th className="p-2 border-r border-slate-800">Stage Stage</th>
                      <th className="p-2">Client Email</th>
                    </tr>
                  </thead>
                  <tbody>
                    {crmLeads
                      .filter(lead => 
                        lead.name.toLowerCase().includes(crmSearch.toLowerCase()) || 
                        lead.company.toLowerCase().includes(crmSearch.toLowerCase()) ||
                        lead.stage.toLowerCase().includes(crmSearch.toLowerCase())
                      )
                      .map(lead => (
                        <tr key={lead.id} className="border-b border-slate-800/80 hover:bg-slate-900/30">
                          <td className="p-2 border-r border-slate-800/60 font-bold text-slate-200 select-text">{lead.name}</td>
                          <td className="p-2 border-r border-slate-800/60 text-slate-300 select-text">{lead.company}</td>
                          <td className="p-2 border-r border-slate-800/60 font-mono font-bold text-violet-300 select-text">
                            ${lead.dealValue.toLocaleString()}
                          </td>
                          <td className="p-1.5 border-r border-slate-800/60">
                            <select
                              value={lead.stage}
                              onChange={(e) => {
                                const newStage = e.target.value as any;
                                setCrmLeads(prev => prev.map(l => l.id === lead.id ? { ...l, stage: newStage } : l));
                                addTerminalLog(`[CRM] Updated ${lead.name} to pipeline stage: ${newStage}`);
                              }}
                              className="bg-slate-900 border border-slate-800/60 rounded px-1.5 py-0.5 text-[10px] font-mono text-slate-300 outline-none focus:border-violet-500/50 cursor-pointer"
                            >
                              <option value="Lead">Lead</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Proposal">Proposal</option>
                              <option value="Negotiation">Negotiation</option>
                              <option value="Won">Won</option>
                              <option value="Lost">Lost</option>
                            </select>
                          </td>
                          <td className="p-2 text-slate-400 select-text font-mono text-[10px]">{lead.email}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeApp === 'mobile' && (
          <div className="absolute inset-x-4 inset-y-4 md:inset-x-8 md:inset-y-6 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden z-20 font-sans text-slate-100">
            {/* Window Title Bar */}
            <div className="h-10 bg-slate-950 px-4 flex items-center justify-between border-b border-slate-800 select-none shrink-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 transition-colors cursor-pointer" />
                <button onClick={() => setActiveApp('none')} className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 transition-colors cursor-pointer" />
                <button className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-teal-400" /> Cipher Mobile Link &amp; Wireless Controller v1.4
              </span>
              <button 
                onClick={() => {
                  setMobileStatusLogs(prev => [`[REBOOT] Dispatched remote reboot signal via ADB command.`, `[REBOOT] Awaiting smartphone boot completion...`, `[REBOOT] Device online: ${mobileDeviceName}`, ...prev]);
                  addTerminalLog(`[MOBILE] Remote system reboot initiated.`);
                }}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-[10px] px-2 py-1 rounded font-mono text-slate-300 hover:text-white cursor-pointer flex items-center gap-1.5"
                title="Force reboot smartphone link state"
              >
                <RefreshCw className="w-3 h-3" /> Soft Reset
              </button>
            </div>

            {/* Redesigned Full-Width Connectivity Workspace */}
            <div className="flex-1 flex flex-col items-center justify-center bg-slate-950/20 p-6">
              <div className="w-full max-w-md bg-slate-900/60 border border-slate-850 rounded-2xl p-6 space-y-4 shadow-xl">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20 text-teal-400">
                    <Wifi className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-slate-100 text-sm">Wireless ADB Handshake</h3>
                    <p className="text-[10px] text-slate-500 font-mono uppercase">
                      {companionConnected ? 'COMPANION ONLINE' : 'COMPANION OFFLINE'}
                    </p>
                  </div>
                </div>

                {!companionConnected ? (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-300 leading-relaxed text-left font-sans">
                      The Mobile Link controller requires the lightweight Python companion script to be running on your computer.
                    </p>
                    <div className="bg-amber-500/5 border border-amber-500/10 rounded-lg p-3 text-[11px] text-amber-300 font-mono text-left">
                      Please copy and run the python code from the "Python Companion" tab above.
                    </div>
                  </div>
                ) : (
                  <>
                    {mobileConnected && mobileDevices.length > 0 && (
                      <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 flex items-center justify-between text-[11px] font-mono text-left">
                        <span className="text-emerald-400">ACTIVE HANDSET:</span>
                        <span className="text-slate-200 font-bold select-all">
                          {mobileDevices[0].id} ({mobileDevices[0].status})
                        </span>
                      </div>
                    )}

                    <div className="space-y-3 text-xs">
                      <div className="space-y-1.5 text-left">
                        <label className="text-[10px] text-slate-400 font-mono uppercase block">ADB-over-Wi-Fi IP Address</label>
                        <input
                          type="text"
                          value={mobileIp}
                          onChange={(e) => setMobileIp(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none font-mono focus:border-teal-500/40"
                          placeholder="e.g. 192.168.1.188"
                        />
                      </div>
                      <div className="space-y-1.5 text-left">
                        <label className="text-[10px] text-slate-400 font-mono uppercase block">Target Device Hostname</label>
                        <input
                          type="text"
                          value={mobileDeviceName}
                          onChange={(e) => setMobileDeviceName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none font-mono focus:border-teal-500/40"
                          placeholder="Android Device"
                        />
                      </div>
                    </div>

                    <div className="border-t border-slate-800/60 pt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${mobileConnected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                        <span className="text-[11px] font-mono text-slate-300">
                          {mobileConnected ? 'Connected (ADB Enabled)' : 'Disconnected / Offline'}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            if (onSendAdbCommand) {
                              if (mobileConnected) {
                                onSendAdbCommand('mobile_connect', { ip: 'disconnect', deviceName: mobileDeviceName });
                              } else {
                                onSendAdbCommand('mobile_connect', { ip: mobileIp, deviceName: mobileDeviceName });
                              }
                            }
                          }}
                          className={`text-xs font-mono px-3 py-1.5 rounded-lg border font-bold transition-all cursor-pointer ${
                            mobileConnected 
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20' 
                              : 'bg-teal-500/10 text-teal-400 border-teal-500/30 hover:bg-teal-500/20'
                          }`}
                        >
                          {mobileConnected ? 'DISCONNECT' : 'CONNECT'}
                        </button>

                        {!mobileConnected && (
                          <button
                            onClick={() => {
                              if (onSendAdbCommand) {
                                onSendAdbCommand('mobile_connect', { ip: '', deviceName: mobileDeviceName });
                              }
                            }}
                            className="text-xs font-mono px-3 py-1.5 rounded-lg border font-bold transition-all cursor-pointer bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850"
                          >
                            AUTO DETECT
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Dock Area */}
      <div className="h-14 bg-slate-900/90 border-t border-slate-800/40 px-6 flex items-center justify-center gap-4 select-none z-10 shrink-0">
        <div className="bg-slate-950/60 border border-slate-800/60 rounded-2xl px-4 py-1 flex items-center gap-3">
          <button 
            onClick={() => { setActiveApp('chrome'); setChromeTab('google'); }} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'chrome' ? 'bg-indigo-500/20 border border-indigo-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="Chrome Browser"
          >
            <Chrome className="w-5 h-5 text-cyan-400" />
          </button>

          <button 
            onClick={() => setActiveApp('spotify')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'spotify' ? 'bg-emerald-500/20 border border-emerald-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="Spotify Music"
          >
            <Music className="w-5 h-5 text-emerald-400" />
          </button>

          <button 
            onClick={() => setActiveApp('notes')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'notes' ? 'bg-amber-500/20 border border-amber-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="Notes app"
          >
            <FileText className="w-5 h-5 text-amber-400" />
          </button>

          <button 
            onClick={() => setActiveApp('sysmon')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'sysmon' ? 'bg-indigo-500/20 border border-indigo-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="System Resources Monitor"
          >
            <Cpu className="w-5 h-5 text-indigo-400" />
          </button>

          <button 
            onClick={() => setActiveApp('files')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'files' ? 'bg-teal-500/20 border border-teal-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="File System Explorer"
          >
            <FolderOpen className="w-5 h-5 text-teal-400" />
          </button>

          <button 
            onClick={() => setActiveApp('terminal')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'terminal' ? 'bg-indigo-500/20 border border-indigo-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="System Terminal logs"
          >
            <span className="font-mono text-xs text-indigo-300 font-bold">&gt;_</span>
          </button>

          <button 
            onClick={() => setActiveApp('excel')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'excel' ? 'bg-emerald-500/20 border border-emerald-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="Excel Spreadsheet"
          >
            <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
          </button>

          <button 
            onClick={() => setActiveApp('word')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'word' ? 'bg-blue-500/20 border border-blue-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="Word Document Editor"
          >
            <FileText className="w-5 h-5 text-blue-400" />
          </button>

          <button 
            onClick={() => setActiveApp('slides')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'slides' ? 'bg-orange-500/20 border border-orange-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="Slides Presentation Designer"
          >
            <Presentation className="w-5 h-5 text-orange-400" />
          </button>

          <button 
            onClick={() => setActiveApp('outlook')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'outlook' ? 'bg-sky-500/20 border border-sky-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="Outlook Email & Calendar"
          >
            <Mail className="w-5 h-5 text-sky-400" />
          </button>

          <button 
            onClick={() => setActiveApp('crm')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'crm' ? 'bg-violet-500/20 border border-violet-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="CRM Leads Database"
          >
            <Users className="w-5 h-5 text-violet-400" />
          </button>

          <button 
            onClick={() => setActiveApp('mobile')} 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${activeApp === 'mobile' ? 'bg-teal-500/20 border border-teal-500/50 scale-105' : 'bg-slate-900 hover:bg-slate-800 border border-transparent'}`}
            title="Mobile Link & Wireless Mirror"
          >
            <Smartphone className="w-5 h-5 text-teal-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
