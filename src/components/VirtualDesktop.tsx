import { useState, useEffect } from 'react';
import { Chrome, Search, Video, Volume2, Maximize2, Minimize2, Play, Pause, Square, Music, Compass, ChevronRight, CornerDownRight, Scroll, Cpu, FileText, FolderOpen, ArrowLeft, RefreshCw, Plus, Trash2 } from 'lucide-react';
import { DesktopCommand } from '../types';

interface VirtualDesktopProps {
  latestCommand: DesktopCommand | null;
  volume: number;
  setVolume: (v: number) => void;
}

export default function VirtualDesktop({ latestCommand, volume, setVolume }: VirtualDesktopProps) {
  // OS Simulator States
  const [activeApp, setActiveApp] = useState<'none' | 'chrome' | 'spotify' | 'terminal' | 'notes' | 'sysmon' | 'files'>('none');
  const [chromeTab, setChromeTab] = useState<'google' | 'youtube'>('google');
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
        </div>
      </div>
    </div>
  );
}
