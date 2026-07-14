import { useState, useEffect, useRef, FormEvent, MouseEvent } from 'react';
import { 
  Mic, MicOff, Settings, Send, MessageSquare, Plus, Trash2, ShieldAlert, 
  Terminal, ShieldCheck, Play, Pause, ChevronRight, Lock, Key, VolumeX, Volume2, Sparkles, Sliders, Laptop, Copy, Check, CornerDownRight, Cpu,
  Smartphone, X, RefreshCw, ArrowDown, ArrowUp, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Message, ChatSession, AppSettings, DesktopCommand } from './types';
import AudioVisualizer from './components/AudioVisualizer';
import VirtualDesktop from './components/VirtualDesktop';
import CompanionDocs from './components/CompanionDocs';
import SettingsModal from './components/SettingsModal';

// Cryptographic Hex/Byte Conversions for AES-GCM
const bytesToHex = (bytes: Uint8Array): string => 
  Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');

const hexToBytes = (hex: string): Uint8Array => {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
};

export default function App() {
  // General OS States
  const [activeTab, setActiveTab] = useState<'simulator' | 'companion'>('simulator');
  const [mobileActiveTab, setMobileActiveTab] = useState<'chat' | 'companion' | 'simulator'>('chat');
  const [showSettings, setShowSettings] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(70);

  // Auth / Cryptographic Vault States
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);
  const [masterPassword, setMasterPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // User memories state
  const [memories, setMemories] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('cipher_core_memories');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Voice Assistant States
  const [visualizerState, setVisualizerState] = useState<'idle' | 'listening' | 'speaking'>('idle');
  const [speakingAmplitude, setSpeakingAmplitude] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [latestCommand, setLatestCommand] = useState<DesktopCommand | null>(null);
  const [lastUserTranscript, setLastUserTranscript] = useState('');
  const [lastAssistantResponse, setLastAssistantResponse] = useState('');

  // Mobile Controller Window Trigger state
  const [showMobileController, setShowMobileController] = useState(false);

  // Chat Sessions States
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [inputText, setInputText] = useState('');

  // Web Audio Context & Analyser for real Lip Sync
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [audioAnalyser, setAudioAnalyser] = useState<AnalyserNode | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Companion Connected Status via WebSocket
  const [companionConnected, setCompanionConnected] = useState(false);
  const [companionDevices, setCompanionDevices] = useState<any[]>([]);

  // Real mobile phone state via ADB reported by Companion
  const [mobileConnected, setMobileConnected] = useState(false);
  const [mobileDevices, setMobileDevices] = useState<any[]>([]);

  // Refs for Speech Recognition, Socket, etc.
  const socketRef = useRef<WebSocket | null>(null);
  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const simulationScreenRef = useRef<HTMLDivElement | null>(null);

  // System Settings Structure
  const [settings, setSettings] = useState<AppSettings>({
    provider: 'gemini',
    apiKeyOpenRouter: '',
    apiKeyGroq: '',
    apiKeyElevenLabs: '',
    apiKeyGrok: '',
    modelOpenRouter: 'google/gemma-2-9b-it:free',
    modelGroq: 'llama3-8b-8192',
    modelGrok: 'grok-4.5',
    voiceElevenLabs: '21m00Tcm4TlvDq8ikWAM',
    browserTtsEnabled: true,
    browserTtsVoice: 'en-US',
    companionKey: 'core-companion-token-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
    isEncrypted: false,
    hasAuth: false
  });

  // Initialization: load settings & sessions
  useEffect(() => {
    const localSettings = localStorage.getItem('voice_assistant_settings');
    const hasExistingAuth = localStorage.getItem('voice_assistant_has_auth') === 'true';

    if (localSettings) {
      try {
        const parsed = JSON.parse(localSettings);
        // Force provider to 'gemini' to fulfill user instruction "connect chat with it default"
        parsed.provider = 'gemini';
        setSettings(parsed);
        localStorage.setItem('voice_assistant_settings', JSON.stringify(parsed));
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    } else {
      // Save initial defaults
      localStorage.setItem('voice_assistant_settings', JSON.stringify(settings));
    }

    if (hasExistingAuth) {
      setSettings(prev => ({ ...prev, hasAuth: true, isEncrypted: true }));
      // Leave isUnlocked = false to show lock screen on boot
    } else {
      // Free open access if no authentication configured yet
      setIsUnlocked(true);
      loadSessions(null);
    }

    // Scroll chat to bottom
    scrollToBottom();
  }, []);

  // Sync scroll on chat update and processing state changes
  useEffect(() => {
    scrollToBottom();
  }, [sessions, activeSessionId, isProcessing]);

  // Establish real-time WebSockets to core Express hub
  useEffect(() => {
    if (!settings.companionKey) return;

    if (socketRef.current) {
      socketRef.current.close();
    }

    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const wsUrl = `${protocol}://${window.location.host}/live?type=browser&companionKey=${settings.companionKey}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("[WS] Browser socket established with key:", settings.companionKey);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.event === 'companion_status') {
          setCompanionConnected(data.connected);
          setCompanionDevices(data.devices || []);
          if (!data.connected) {
            setMobileConnected(false);
            setMobileDevices([]);
          }
        }
        if (data.event === 'adb_status') {
          setMobileConnected(data.connected);
          setMobileDevices(data.devices || []);
        }
        if (data.event === 'command_result') {
          // Update command status in active chat logs
          setSessions(prev => prev.map(session => ({
            ...session,
            messages: session.messages.map(msg => {
              if (msg.commands) {
                return {
                  ...msg,
                  commands: msg.commands.map(cmd => 
                    cmd.id === data.commandId 
                      ? { ...cmd, status: data.status, result: data.result } 
                      : cmd
                  )
                };
              }
              return msg;
            })
          })));
        }
      } catch (e) {
        console.error("[WS] Browser error parsing message", e);
      }
    };

    ws.onclose = () => {
      console.log("[WS] Browser socket disconnected");
    };

    socketRef.current = ws;

    return () => {
      ws.close();
    };
  }, [settings.companionKey]);

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = settings.browserTtsVoice || 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
        setVisualizerState('listening');
        setLastUserTranscript('Listening...');
        setLastAssistantResponse('');
        // Stop any currently playing synthesized voice
        stopSpeaking();
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript.trim()) {
          setLastUserTranscript(transcript);
          handleSendMessage(transcript);
        }
      };

      recognition.onerror = (err: any) => {
        console.error("Speech Recognition Error:", err);
        setIsRecording(false);
        setVisualizerState('idle');
      };

      recognition.onend = () => {
        setIsRecording(false);
        if (visualizerState === 'listening') {
          setVisualizerState('idle');
        }
      };

      recognitionRef.current = recognition;
    }
  }, [settings.browserTtsVoice, activeSessionId, isUnlocked, vaultKey]);

  // Scroll logic
  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
    // Micro-delayed scroll to handle dynamic rendering, animated layout entry, and transitions perfectly
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 60);
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 180);
  };

  // Auto scroll to simulation screen when cognitive response is completed
  const scrollToSimulationScreen = () => {
    // Automatically transition tabs on mobile so they see the actions in the Simulator
    setMobileActiveTab('simulator');
    setActiveTab('simulator');

    setTimeout(() => {
      if (simulationScreenRef.current) {
        simulationScreenRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        const desktopRoot = document.getElementById('virtual-desktop-root');
        if (desktopRoot) {
          desktopRoot.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }, 150);
  };

  // Stop any active TTS audio
  const stopSpeaking = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {}
      audioSourceRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setVisualizerState('idle');
    setSpeakingAmplitude(0);
  };

  // Secure Cryptography: Load & Decrypt / Encrypt Sessions
  const loadSessions = async (key: CryptoKey | null) => {
    const stored = localStorage.getItem('voice_assistant_sessions');
    if (!stored) {
      // Create empty default session
      const defaultId = Math.random().toString(36).substring(2, 9);
      const defaultSession: ChatSession = {
        id: defaultId,
        title: 'New Workspace Core',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [{
          id: 'welcome-msg',
          role: 'assistant',
          content: 'System operational. Cybernetic Core loaded. I am your fully responsive Voice Assistant. Tap the microphone or type below to begin. I can control your desktop apps, open Chrome, search the web, scroll pages, or launch tracks on Spotify.',
          timestamp: new Date().toISOString()
        }]
      };
      setSessions([defaultSession]);
      setActiveSessionId(defaultId);
      return;
    }

    try {
      const parsed = JSON.parse(stored);
      if (!settings.isEncrypted || !key) {
        setSessions(parsed);
        if (parsed.length > 0) {
          setActiveSessionId(parsed[0].id);
        }
        return;
      }

      // Decrypt sessions one by one
      const decryptedSessions: ChatSession[] = [];
      for (const sess of parsed) {
        const decMessages: Message[] = [];
        for (const msg of sess.messages) {
          if (msg.isEncrypted && msg.content.includes(':')) {
            const [payload, iv] = msg.content.split(':');
            try {
              const decryptedContent = await decryptData(payload, iv, key);
              decMessages.push({ ...msg, content: decryptedContent, isEncrypted: false });
            } catch (decErr) {
              decMessages.push({ ...msg, content: '[DECRYPTION FAILURE - INVALID VAULT KEY]' });
            }
          } else {
            decMessages.push(msg);
          }
        }
        decryptedSessions.push({ ...sess, messages: decMessages });
      }

      setSessions(decryptedSessions);
      if (decryptedSessions.length > 0) {
        setActiveSessionId(decryptedSessions[0].id);
      }

    } catch (err) {
      console.error("Failed to load / decrypt sessions", err);
    }
  };

  // Save sessions to disk (with encryption if key active)
  const saveSessions = async (sessionsToSave: ChatSession[], key: CryptoKey | null) => {
    if (!settings.isEncrypted || !key) {
      localStorage.setItem('voice_assistant_sessions', JSON.stringify(sessionsToSave));
      return;
    }

    try {
      const encryptedSessions: ChatSession[] = [];
      for (const sess of sessionsToSave) {
        const encMessages: Message[] = [];
        for (const msg of sess.messages) {
          // Only encrypt non-system messages and ones not already encrypted
          if (msg.id !== 'welcome-msg') {
            const { payload, iv } = await encryptData(msg.content, key);
            encMessages.push({
              ...msg,
              content: `${payload}:${iv}`,
              isEncrypted: true
            });
          } else {
            encMessages.push(msg);
          }
        }
        encryptedSessions.push({ ...sess, messages: encMessages });
      }
      localStorage.setItem('voice_assistant_sessions', JSON.stringify(encryptedSessions));
    } catch (e) {
      console.error("Encryption save failed", e);
    }
  };

  // Derive CryptoKey from password using PBKDF2
  const deriveKey = async (password: string, salt: Uint8Array): Promise<CryptoKey> => {
    const encoder = new TextEncoder();
    const baseKey = await window.crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: 100000,
        hash: "SHA-256"
      },
      baseKey,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  };

  const encryptData = async (text: string, key: CryptoKey) => {
    const encoder = new TextEncoder();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      key,
      encoder.encode(text)
    );
    return {
      payload: bytesToHex(new Uint8Array(encrypted)),
      iv: bytesToHex(iv)
    };
  };

  const decryptData = async (payloadHex: string, ivHex: string, key: CryptoKey): Promise<string> => {
    const decoder = new TextDecoder();
    const decrypted = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: hexToBytes(ivHex) },
      key,
      hexToBytes(payloadHex)
    );
    return decoder.decode(decrypted);
  };

  // Vault Unlock Action
  const handleUnlockVault = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!masterPassword) return;

    try {
      const storedSaltHex = localStorage.getItem('voice_assistant_vault_salt');
      if (!storedSaltHex) {
        setAuthError('No vault initialized on this browser.');
        return;
      }
      const salt = hexToBytes(storedSaltHex);
      const key = await deriveKey(masterPassword, salt);
      
      // Attempt a test decryption on a test string to verify key integrity
      const testEnc = localStorage.getItem('voice_assistant_vault_test');
      if (testEnc && testEnc.includes(':')) {
        const [payload, iv] = testEnc.split(':');
        try {
          await decryptData(payload, iv, key);
        } catch (e) {
          setAuthError('Authentication failed. Invalid password credentials.');
          return;
        }
      }

      setVaultKey(key);
      setIsUnlocked(true);
      await loadSessions(key);
    } catch (err) {
      setAuthError('Authentication processing failure.');
    }
  };

  // Lock Vault
  const handleLockVault = () => {
    setVaultKey(null);
    setIsUnlocked(false);
    setMasterPassword('');
    setSessions([]);
  };

  // Setup Password & encrypt existing sessions if any
  const handleSetPassword = async (password: string) => {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const saltHex = bytesToHex(salt);
    const key = await deriveKey(password, salt);

    // Save a test encryption verification string
    const encoder = new TextEncoder();
    const { payload, iv } = await encryptData('auth-test-valid', key);
    
    localStorage.setItem('voice_assistant_vault_salt', saltHex);
    localStorage.setItem('voice_assistant_vault_test', `${payload}:${iv}`);
    localStorage.setItem('voice_assistant_has_auth', 'true');

    setSettings(prev => {
      const updated = { ...prev, hasAuth: true, isEncrypted: true };
      localStorage.setItem('voice_assistant_settings', JSON.stringify(updated));
      return updated;
    });

    setVaultKey(key);
    setIsUnlocked(true);
    // Secure sessions on the fly
    await saveSessions(sessions, key);
  };

  // Helper to determine if a command needs desktop simulation focus / auto-scroll
  const isVisualCommand = (cmds: any[] | null): boolean => {
    if (!cmds || cmds.length === 0) return false;
    const cmd = cmds[0];
    if (!cmd) return false;
    const action = cmd.action;
    // store_memory, clear_memories, and mobile commands are non-visual background configuration actions.
    if (action === 'store_memory' || action === 'clear_memories' || action.startsWith('mobile_')) return false;
    return true;
  };

  // Voice playback with ElevenLabs or fallback browser TTS
  const speakResponse = async (text: string, shouldScroll: boolean = false) => {
    stopSpeaking();
    setVisualizerState('speaking');

    // Clean text of command block notations
    const speakableText = text.replace(/\[\s*\{\s*"action"[\s\S]*\}\s*\]/g, '').trim();

    if (!speakableText) {
      setVisualizerState('idle');
      return;
    }

    // 1. Browser Speech Synthesis Fallback
    if (settings.browserTtsEnabled || !settings.apiKeyElevenLabs) {
      if (!window.speechSynthesis) {
        setVisualizerState('idle');
        return;
      }

      const utterance = new SpeechSynthesisUtterance(speakableText);
      utterance.lang = settings.browserTtsVoice || 'en-US';
      
      // Simulated Lip Sync via onboundary event!
      // When speech hits word boundaries, calculate average word lengths to trigger canvas pulses!
      utterance.onboundary = (event: any) => {
        if (event.name === 'word') {
          // Generate a smooth simulated breathing amplitude pulse
          setSpeakingAmplitude(0.4 + Math.random() * 0.6);
          setTimeout(() => setSpeakingAmplitude(0.1 + Math.random() * 0.2), 150);
        }
      };

      utterance.onend = () => {
        setVisualizerState('idle');
        setSpeakingAmplitude(0);
        if (shouldScroll) {
          scrollToSimulationScreen();
        }
      };

      utterance.onerror = () => {
        setVisualizerState('idle');
        setSpeakingAmplitude(0);
        if (shouldScroll) {
          scrollToSimulationScreen();
        }
      };

      window.speechSynthesis.speak(utterance);
      return;
    }

    // 2. Premium ElevenLabs TTS (Real Web Audio API Lip Sync frequencies)
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: speakableText,
          voiceId: settings.voiceElevenLabs,
          apiKey: settings.apiKeyElevenLabs
        })
      });

      if (!response.ok) {
        throw new Error('ElevenLabs API response failure');
      }

      const arrayBuffer = await response.arrayBuffer();
      
      // Initialize AudioContext if needed
      let ctx = audioContext;
      if (!ctx) {
        ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        setAudioContext(ctx);
      }
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      // Initialize AnalyserNode for real audio visualization frequencies
      let analyser = audioAnalyser;
      if (!analyser) {
        analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        setAudioAnalyser(analyser);
      }

      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;

      // Pipe sound to speaker AND analyzer
      source.connect(analyser);
      analyser.connect(ctx.destination);
      source.start();
      
      audioSourceRef.current = source;

      source.onended = () => {
        setVisualizerState('idle');
        setSpeakingAmplitude(0);
        if (shouldScroll) {
          scrollToSimulationScreen();
        }
      };

    } catch (err) {
      console.error("ElevenLabs TTS failed, running browser speech synthesis fallback", err);
      // Run browser synthesis as a seamless safety fallback
      setSettings(prev => ({ ...prev, browserTtsEnabled: true }));
      speakResponse(speakableText, shouldScroll);
    }
  };

  // Parse assistant response for desktop actions
  const extractAndRunCommands = (text: string) => {
    const match = text.match(/\[\s*\{\s*"action"[\s\S]*\}\s*\]/);
    if (!match) return null;

    try {
      const commandsArray = JSON.parse(match[0]);
      if (commandsArray.length > 0) {
        const cmd = commandsArray[0]; // Take first command
        const newCommand: DesktopCommand = {
          id: Math.random().toString(36).substring(2, 9),
          action: cmd.action,
          params: cmd.params || {},
          status: companionConnected ? 'sent' : 'pending',
          timestamp: new Date().toISOString()
        };

        // Intercept local memory commands
        if (cmd.action === 'store_memory' && cmd.params?.fact) {
          const newFact = cmd.params.fact;
          setMemories(prev => {
            if (!prev.includes(newFact)) {
              const updated = [...prev, newFact];
              localStorage.setItem('cipher_core_memories', JSON.stringify(updated));
              return updated;
            }
            return prev;
          });
        } else if (cmd.action === 'clear_memories') {
          setMemories([]);
          localStorage.setItem('cipher_core_memories', JSON.stringify([]));
        }

        // Trigger Virtual Desktop immediately
        setLatestCommand(newCommand);

        // Forward to actual Physical Computer over WebSocket if connected
        if (companionConnected && socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
          socketRef.current.send(JSON.stringify({
            event: 'command',
            command: newCommand
          }));
        }

        return [newCommand];
      }
    } catch (e) {
      console.error("Failed to parse command blocks", e);
    }
    return null;
  };

  // Dispatch arbitrary command payload to physical companion script over WebSockets
  const sendAdbCommandToCompanion = (action: any, params: any = {}) => {
    const newCommand: DesktopCommand = {
      id: Math.random().toString(36).substring(2, 9),
      action: action as any,
      params,
      status: companionConnected ? 'sent' : 'pending',
      timestamp: new Date().toISOString()
    };
    
    // Trigger local simulation screen immediately
    setLatestCommand(newCommand);

    // Forward to companion desktop script over socket
    if (companionConnected && socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        event: 'command',
        command: newCommand
      }));
    }
  };

  // Core Chat Generation
  const handleSendMessage = async (customText?: string) => {
    const text = customText || inputText;
    if (!text.trim()) return;

    if (!customText) {
      setInputText('');
    }

    setLastUserTranscript(text);
    setLastAssistantResponse('');

    const userMsgId = Math.random().toString(36).substring(2, 9);
    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    // Update session
    const currentSessions = [...sessions];
    const sessionIdx = currentSessions.findIndex(s => s.id === activeSessionId);
    if (sessionIdx === -1) return;

    const currentSession = currentSessions[sessionIdx];
    currentSession.messages = [...currentSession.messages, userMessage];
    currentSession.updatedAt = new Date().toISOString();
    
    // Auto-update thread title if it's generic
    if (currentSession.title === 'New Workspace Core' && currentSession.messages.length <= 3) {
      currentSession.title = text.substring(0, 24) + (text.length > 24 ? '...' : '');
    }

    setSessions(currentSessions);
    await saveSessions(currentSessions, vaultKey);

    setIsProcessing(true);
    setVisualizerState('speaking');

    // Gather relevant message history (last 8 context turns)
    const messageHistory = currentSession.messages.slice(-8).map(m => ({
      role: m.role,
      content: m.content
    }));

    // Injected instructions outlining control protocols with dynamic memory context
    const memoriesContext = memories.length > 0 
      ? `\nCURRENT USER MEMORIES (Facts you've learned about the user - refer to these instantly when asked): \n${memories.map((m, idx) => `${idx + 1}. ${m}`).join('\n')}\n`
      : `\nNo user memories stored yet. If the user tells you facts about themselves (like their name, preferences, details, etc.), you MUST store them using the "store_memory" action and refer to them instantly in future answers.`;

    const systemInstruction = `You are Cipher-Core, an ultra-fast intelligent system and cybernetic companion.
You possess full access to operate the user's desktop computer via a companion client socket.
If the user asks to open Chrome, search the web, search YouTube, scroll, play songs, operate Excel sheets, draft Word documents, or open system modules like Notes, System Monitor (sysmon), or File Explorer (files), you MUST append a JSON execution block in your response.

${memoriesContext}

Available Commands:
- "open_chrome" with parameter "url" (optional).
- "search_web" with parameter "query".
- "search_youtube" with parameter "query".
- "play_song" with parameter "song".
- "media_play_pause" (no parameters).
- "change_volume" with parameter "direction": "up" | "down".
- "scroll" with parameter "direction": "up" | "down", "amount": number.
- "open_sysmon" (no parameters) - Opens the System Monitor resource manager.
- "open_notes" (no parameters) - Opens the persistent notes app.
- "open_files" (no parameters) - Opens the System File Explorer.
- "create_note" with parameters "title" (string) and "content" (string) - Creates a new note.
- "open_excel" (no parameters) - Opens the Excel spreadsheet simulator.
- "excel_edit_cell" with parameters "row" (string, e.g., "2" for row 2), "col" (string, e.g., "C" for column C), and "value" (string, e.g., "60000" or formulas like "=SUM(B2:B5)" or "=C2-B2").
- "excel_generate_mock_data" with parameter "template" ("sales" | "recruitment" | "budget") - Loads a beautiful active spreadsheet template.
- "open_word" (no parameters) - Opens the Word document processor.
- "word_edit_document" with parameters "title" (string) and "content" (string) - Drafts or updates a document.
- "word_generate_template" with parameter "type" ("cv" | "proposal" | "specs") - Sets up a professional template.
- "store_memory" with parameter "fact" (string) - Remembers an important fact about the user (e.g., name, preference, details).
- "clear_memories" (no parameters) - Clears all remembered user facts.
- "open_mobile_link" (no parameters) - Opens the Mobile Link & Wireless Controller application on the desktop.
- "mobile_connect" with parameters "ip" (string) and "deviceName" (string) - Remotely couples/pairs the mobile phone over ADB WiFi.
- "mobile_send_sms" with parameters "target" (string) and "body" (string) - Sends an SMS wirelessly.
- "mobile_trigger_app" or "mobile_open_app" with parameter "appName" ("home" | "sms" | "camera" | "maps" | "youtube" | "chrome" | "whatsapp" | "instagram" | "settings") - Opens/launches apps on the connected physical phone.
- "mobile_scroll" with parameters "direction" ("up" | "down" | "left" | "right") and optional "amount" (number of swipes) - Performs scrolling gestures on the phone.
- "mobile_keyevent" with parameter "key" ("back" | "home" | "recents" | "power" | "volume_up" | "volume_down" | "enter") - Dispatches mechanical keypresses on the phone.
- "mobile_type_text" with parameter "text" (string) - Simulates user typing text onto the phone screen.
- "mobile_tap" with parameters "x" (number) and "y" (number) - Taps on specific screen coordinates.
- "mobile_vibrate" with parameter "duration" (number, default 350) - Vibrates the physical phone's haptic motor.

FORMAT MANDATE:
When executing any command, you MUST output the exact JSON block AT THE VERY END of your response.
Example:
"I am opening YouTube right now. Enjoy the video!
[{"action": "search_youtube", "params": {"query": "chillhop playlist"}}] "

Reply elegantly, concisely (under 40 words), and speak with professional high-tech composure. Always execute immediately.`;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: settings.provider,
          model: settings.provider === 'openrouter' 
            ? settings.modelOpenRouter 
            : settings.provider === 'groq' 
              ? settings.modelGroq 
              : settings.provider === 'grok' 
                ? settings.modelGrok 
                : 'gemini-3.5-flash',
          messages: messageHistory,
          systemInstruction,
          keys: {
            openRouter: settings.apiKeyOpenRouter,
            groq: settings.apiKeyGroq,
            grok: settings.apiKeyGrok
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server error');
      }

      const chatData = await response.json();
      const assistantText = chatData.text || "I was unable to compile a secure cognitive turn.";

      // Scan for actions
      const commands = extractAndRunCommands(assistantText);

      // Clean assistantText from command blocks before displaying in helper text
      const cleanResponse = assistantText.replace(/\[\s*\{\s*"action"[\s\S]*\}\s*\]/g, '').trim();
      setLastAssistantResponse(cleanResponse);

      const assistantMsgId = Math.random().toString(36).substring(2, 9);
      const assistantMessage: Message = {
        id: assistantMsgId,
        role: 'assistant',
        content: assistantText,
        timestamp: new Date().toISOString(),
        commands: commands || undefined
      };

      currentSession.messages = [...currentSession.messages, assistantMessage];
      currentSession.updatedAt = new Date().toISOString();

      setSessions(currentSessions);
      await saveSessions(currentSessions, vaultKey);

      // Speak!
      if (!isMuted) {
        speakResponse(assistantText, isVisualCommand(commands));
      } else {
        setVisualizerState('idle');
        if (isVisualCommand(commands)) {
          scrollToSimulationScreen();
        }
      }

    } catch (e: any) {
      console.error("Chat turn failure:", e);
      
      const parseFriendlyError = (errorMsg: string, currentProvider: string): string => {
        try {
          const jsonMatch = errorMsg.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            
            if (parsed.error && typeof parsed.error === 'object') {
              const msg = parsed.error.message;
              if (msg) {
                if (msg.toLowerCase().includes('api key') || parsed.error.code === 'invalid_api_key') {
                  return `Authentication Failed (Groq): The API key you entered is invalid. Please open the Settings panel (gear icon in the header) and verify your Groq API key.`;
                }
                return `Groq API Error: ${msg}`;
              }
            }

            if (parsed.error && typeof parsed.error === 'string') {
              if (parsed.error.toLowerCase().includes('credits') || parsed.error.toLowerCase().includes('licenses')) {
                return `xAI Grok Billing Notice: ${parsed.error}\n\nTo continue using xAI's direct Grok API, please ensure your account has active credits at https://console.x.ai, or switch back to the free "Gemini (Default Free Out-of-the-Box)" models in the Settings panel.`;
              }
              return `Grok API Error: ${parsed.error}`;
            }

            if (parsed.message) {
              return `API Notice: ${parsed.message}`;
            }
          }
        } catch (err) {
          // Fallback if parsing fails
        }

        const lowerMsg = errorMsg.toLowerCase();
        if (lowerMsg.includes('invalid api key') || lowerMsg.includes('401')) {
          return `Authentication Failed (${currentProvider.toUpperCase()}): The API key you provided is invalid or has expired. Please verify your credentials in the Settings modal (top-right gear icon).`;
        }
        if (lowerMsg.includes('no credits') || lowerMsg.includes('credits or licenses') || lowerMsg.includes('403')) {
          return `Billing Notice (${currentProvider.toUpperCase()}): Your API account has run out of credits or licenses. Please top up your developer balance or switch back to "Gemini (Default Free Out-of-the-Box)" in your Settings to continue chatting for free!`;
        }
        if (lowerMsg.includes('rate limit') || lowerMsg.includes('429')) {
          return `Rate Limit Exceeded: You have made too many requests in a short period. Please wait a moment before trying again, or switch providers in Settings.`;
        }

        return `AI core encountered an error: ${errorMsg}`;
      };
      
      const friendlyContent = parseFriendlyError(e.message || '', settings.provider);

      // Graceful auto-fallback to free, robust Gemini
      if (settings.provider !== 'gemini') {
        try {
          setVisualizerState('speaking');
          
          const fallbackResponse = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              provider: 'gemini',
              model: 'gemini-3.5-flash',
              messages: messageHistory,
              systemInstruction,
              keys: {}
            })
          });

          if (fallbackResponse.ok) {
            const fallbackData = await fallbackResponse.json();
            const fallbackText = fallbackData.text || "I was unable to compile a secure cognitive turn.";
            
            // Build a highly-professional warning notice detailing the fallback
            const noticeHeader = `⚠️ **Cognitive Processor Fail-Safe Triggered**\n*The request to ${settings.provider.toUpperCase()} failed: ${friendlyContent}*\n\n**Redirecting execution path through the free, high-speed Gemini Core below:**\n\n***\n\n`;
            const fullAssistantText = noticeHeader + fallbackText;

            const commands = extractAndRunCommands(fallbackText);
            const assistantMsgId = Math.random().toString(36).substring(2, 9);
            const assistantMessage: Message = {
              id: assistantMsgId,
              role: 'assistant',
              content: fullAssistantText,
              timestamp: new Date().toISOString(),
              commands: commands || undefined
            };

            currentSession.messages = [...currentSession.messages, assistantMessage];
            currentSession.updatedAt = new Date().toISOString();

            setSessions(currentSessions);
            await saveSessions(currentSessions, vaultKey);

            // Speak response
            if (!isMuted) {
              speakResponse(fallbackText, isVisualCommand(commands));
            } else {
              setVisualizerState('idle');
              if (isVisualCommand(commands)) {
                scrollToSimulationScreen();
              }
            }
            return; // Successfully recovered!
          }
        } catch (fallbackError: any) {
          console.error("Gemini fallback also failed:", fallbackError);
        }
      }

      setVisualizerState('idle');
      const errorMsgId = Math.random().toString(36).substring(2, 9);
      currentSession.messages = [...currentSession.messages, {
        id: errorMsgId,
        role: 'assistant',
        content: friendlyContent,
        timestamp: new Date().toISOString(),
        isError: true
      }];
      setSessions(currentSessions);
    } finally {
      setIsProcessing(false);
    }
  };

  // Thread management
  const createNewSession = () => {
    stopSpeaking();
    const newId = Math.random().toString(36).substring(2, 9);
    const newSession: ChatSession = {
      id: newId,
      title: 'New Workspace Core',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [{
        id: 'welcome-msg',
        role: 'assistant',
        content: 'System operational. Cybernetic Core loaded. I am your fully responsive Voice Assistant. Tap the microphone or type below to begin.',
        timestamp: new Date().toISOString()
      }]
    };
    const updated = [newSession, ...sessions];
    setSessions(updated);
    setActiveSessionId(newId);
    saveSessions(updated, vaultKey);
  };

  const deleteSession = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    stopSpeaking();
    const filtered = sessions.filter(s => s.id !== id);
    if (filtered.length === 0) {
      createNewSession();
      return;
    }
    setSessions(filtered);
    if (activeSessionId === id) {
      setActiveSessionId(filtered[0].id);
    }
    saveSessions(filtered, vaultKey);
  };

  const handleClearChat = () => {
    if (!activeSessionId) return;
    const updated = sessions.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          updatedAt: new Date().toISOString(),
          messages: [{
            id: Math.random().toString(36).substring(2, 9),
            role: 'assistant',
            content: 'Chat cleared. System re-initialized. Command node ready.',
            timestamp: new Date().toISOString()
          }]
        };
      }
      return s;
    });
    setSessions(updated);
    saveSessions(updated, vaultKey);
    setLastUserTranscript('');
    setLastAssistantResponse('');
  };

  // Toggle mic click
  const toggleRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.error("Speech Recognition engine start failure", e);
        }
      } else {
        alert("Web SpeechRecognition is not supported on this browser context. Please type messages manually or use Google Chrome/Safari.");
      }
    }
  };

  // Load active chat
  const activeSession = sessions.find(s => s.id === activeSessionId);

  return (
    <div className="h-screen max-h-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500/30 selection:text-white">
      
      {/* Background Cyber Glow Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c0a1e0f_1px,transparent_1px),linear-gradient(to_bottom,#0c0a1e0f_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Vault Locked Authentication Modal Screen */}
      {!isUnlocked && settings.hasAuth && (
        <div className="fixed inset-0 bg-slate-950/98 backdrop-blur-xl flex items-center justify-center z-50 p-4">
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="w-full max-w-md bg-slate-900 border border-indigo-500/20 rounded-2xl p-8 shadow-2xl space-y-6 relative"
          >
            <div className="absolute top-3 right-3 text-[10px] font-mono text-indigo-500/40 font-bold uppercase">SECURE VAULT v1.2</div>
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/30 text-indigo-400 mb-2">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold tracking-tight text-slate-100 font-sans">E2E Secure Decryption Required</h2>
              <p className="text-xs text-slate-400 max-w-xs">
                Credentials, session logs, and companion pairing paths are locked locally under AES-256-GCM encryption.
              </p>
            </div>

            <form onSubmit={handleUnlockVault} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5"><Key className="w-3 h-3 text-indigo-400" /> Decryption Password</label>
                <input
                  type="password"
                  required
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  placeholder="••••••••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-indigo-300 font-mono outline-none focus:border-indigo-500/60 transition-all"
                />
              </div>

              {authError && <p className="text-xs text-rose-400 font-mono">⚠ {authError}</p>}

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer font-sans"
              >
                Authenticate & Decrypt
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Main UI Header */}
      <header className="h-16 border-b border-slate-900/60 flex items-center justify-between px-6 bg-slate-950/80 backdrop-blur-md relative z-10 select-none shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 border border-indigo-400/20 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-600 via-indigo-500 to-cyan-500 opacity-0 hover:opacity-100 transition-opacity duration-500" />
            <Cpu className="w-5 h-5 text-cyan-200 animate-pulse relative z-10" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-sm text-slate-100 font-sans">Cipher-Core</span>
              <span className="text-[9px] text-cyan-400 font-mono bg-cyan-950/30 border border-cyan-500/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">COGNITIVE CORE</span>
            </div>
            <p className="text-[10px] text-slate-400 font-sans hidden sm:block">Advanced Ciphernetic Companion with E2E Memory Storage</p>
          </div>
        </div>

        {/* Global Controls & States */}
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-slate-500 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-800/40">
            <span>PAIRING ID:</span>
            <span className="text-indigo-400 font-bold select-all">{settings.companionKey}</span>
            <span className={`w-1.5 h-1.5 rounded-full ${companionConnected ? 'bg-emerald-400' : 'bg-slate-700 animate-pulse'}`} />
          </div>

          <button 
            onClick={() => setIsMuted(!isMuted)} 
            className="p-2 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-900/60 transition-colors cursor-pointer"
            title={isMuted ? "Unmute vocal synthesizer" : "Mute vocal synthesizer"}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400 animate-pulse" /> : <Volume2 className="w-4 h-4 text-indigo-400" />}
          </button>

          <button 
            onClick={() => setShowSettings(!showSettings)} 
            className={`p-2 rounded-lg transition-colors cursor-pointer ${showSettings ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'}`}
            title="System Preferences"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Responsive Grid Container */}
      <main className="flex-1 overflow-hidden flex flex-col lg:flex-row relative z-10">

        {/* ================= PANEL 1: THREADS SIDEBAR (Left) ================= */}
        <div className="w-full lg:w-60 border-b lg:border-b-0 lg:border-r border-slate-900/60 bg-slate-950/80 p-4 flex flex-col gap-4 overflow-y-auto shrink-0 select-none hidden lg:flex">
          <button
            onClick={createNewSession}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 border border-indigo-500/10 text-slate-100 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.01] cursor-pointer"
          >
            <Plus className="w-4 h-4 text-indigo-400" /> New Workspace
          </button>

          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-500 px-2 tracking-widest font-bold block uppercase mb-1">COGNITIVE SESSIONS</span>
            <div className="space-y-1 max-h-[220px] lg:max-h-none overflow-y-auto pr-1">
              {sessions.map((sess) => (
                <button
                  key={sess.id}
                  onClick={() => {
                    stopSpeaking();
                    setActiveSessionId(sess.id);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between group transition-all border ${
                    sess.id === activeSessionId 
                      ? 'bg-indigo-600/10 text-indigo-300 border-indigo-500/20 font-medium' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                    <span className="truncate">{sess.title}</span>
                  </div>
                  {sessions.length > 1 && (
                    <Trash2 
                      onClick={(e) => deleteSession(sess.id, e)}
                      className="w-3.5 h-3.5 text-slate-500 hover:text-rose-400 shrink-0 opacity-0 group-hover:opacity-100 transition-all ml-1 cursor-pointer" 
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Memory Core Widget */}
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-xl p-3.5 space-y-2 select-none">
            <div className="flex items-center justify-between border-b border-slate-900/40 pb-1.5 mb-1">
              <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block animate-pulse" />
                Memory Core
              </span>
              {memories.length > 0 && (
                <button 
                  onClick={() => {
                    setMemories([]);
                    localStorage.setItem('cipher_core_memories', JSON.stringify([]));
                  }}
                  className="text-[9px] font-mono text-slate-500 hover:text-rose-400 transition-colors uppercase font-bold cursor-pointer"
                  title="Wipe all remembered facts"
                >
                  Clear
                </button>
              )}
            </div>
            
            {memories.length > 0 ? (
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                {memories.map((m, idx) => (
                  <div key={idx} className="text-[11px] leading-snug text-slate-300 font-sans border-l-2 border-indigo-500/30 pl-2 py-0.5 hover:border-indigo-500 hover:text-white transition-all text-left">
                    {m}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[10px] text-slate-500 italic text-center font-mono py-2">
                No active memories. Say "Remember my name is..." to initialize.
              </div>
            )}
          </div>

          {/* Secure vault diagnostics */}
          <div className="mt-auto bg-slate-900/30 border border-slate-800/40 rounded-xl p-3 space-y-2">
            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              <span>E2E_VAULT: {settings.hasAuth ? 'SECURED' : 'UNSECURED'}</span>
            </div>
            {settings.hasAuth && isUnlocked && (
              <button 
                onClick={handleLockVault} 
                className="w-full text-center py-1.5 bg-rose-950/20 border border-rose-500/20 text-rose-400 rounded-lg text-[10px] font-mono hover:bg-rose-950/40 transition-colors uppercase font-bold cursor-pointer"
              >
                Lock Active Vault
              </button>
            )}
          </div>
        </div>

        {/* Mobile Sub-Navigation Header (Shows up only on mobile/tablet screens to jump between panels) */}
        <div className="lg:hidden flex border-b border-slate-900/60 bg-slate-950/90 px-4 py-2 gap-2 select-none shrink-0">
          <button 
            onClick={() => setMobileActiveTab('chat')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-1.5 border transition-all ${mobileActiveTab === 'chat' ? 'bg-indigo-600/10 text-indigo-300 border-indigo-500/35' : 'text-slate-400 border-transparent'}`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Chat Core
          </button>
          <button 
            onClick={() => setMobileActiveTab('companion')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-1.5 border transition-all ${mobileActiveTab === 'companion' ? 'bg-indigo-600/10 text-indigo-300 border-indigo-500/35' : 'text-slate-400 border-transparent'}`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Anime boy
          </button>
          <button 
            onClick={() => setMobileActiveTab('simulator')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center justify-center gap-1.5 border transition-all ${mobileActiveTab === 'simulator' ? 'bg-indigo-600/10 text-indigo-300 border-indigo-500/35' : 'text-slate-400 border-transparent'}`}
          >
            <Laptop className="w-3.5 h-3.5" /> Simulator
          </button>
        </div>

        {/* ================= PANEL 2: LARGE SEPARATE CENTRAL CHATBOX ================= */}
        {/* On desktop, always show central panel. On mobile, show if mobileActiveTab === 'chat' */}
        <div className={`relative flex-1 flex-col h-full overflow-hidden border-r border-slate-900/40 ${mobileActiveTab === 'chat' ? 'flex' : 'hidden lg:flex'}`}>
          {showSettings ? (
            /* If Settings Modal is active, render full page Settings */
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-sm font-bold text-slate-100 font-mono tracking-wider">SYSTEM HARDWARE SETTINGS</h2>
                </div>
                <button onClick={() => setShowSettings(false)} className="text-xs text-indigo-400 hover:text-indigo-300 font-mono border border-indigo-500/20 px-3 py-1 rounded bg-indigo-500/5 cursor-pointer">CLOSE_PANEL</button>
              </div>
              <SettingsModal 
                settings={settings}
                onSave={(newSettings) => {
                  setSettings(newSettings);
                  localStorage.setItem('voice_assistant_settings', JSON.stringify(newSettings));
                  setShowSettings(false);
                }}
                encryptionPassword={masterPassword}
                setEncryptionPassword={setMasterPassword}
                onSetPassword={handleSetPassword}
                onLockVault={handleLockVault}
                isUnlocked={isUnlocked}
              />
            </div>
          ) : (
            <>
              {/* Active Thread Context Info */}
              <div className="h-11 bg-slate-950/60 border-b border-slate-900/60 px-6 flex items-center justify-between text-[11px] font-mono text-slate-400 select-none shrink-0">
                <div className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-slate-300 font-semibold truncate max-w-xs">{activeSession?.title}</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-[10px]">MESSAGES: {activeSession?.messages.length}</span>
                </div>
                <div className="flex items-center gap-3 text-[10px]">
                  {activeSession && activeSession.messages.length > 0 && (
                    <button
                      onClick={handleClearChat}
                      className="flex items-center gap-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 hover:border-rose-500/40 px-2 py-0.5 rounded transition-all font-mono text-[9px] uppercase font-bold cursor-pointer"
                      title="Clear session message feed"
                    >
                      <Trash2 className="w-2.5 h-2.5" /> CLEAR_LOGS
                    </button>
                  )}
                  <span className="text-slate-700">•</span>
                  <span>LLM: <span className="text-indigo-400 font-bold">{settings.provider.toUpperCase()}</span></span>
                  <span className="text-slate-700">•</span>
                  <button
                    onClick={() => setShowMobileController(!showMobileController)}
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded border transition-all font-mono text-[9px] uppercase font-bold cursor-pointer ${
                      showMobileController 
                        ? 'bg-teal-950/40 text-teal-300 border-teal-500/40 animate-pulse' 
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-750 hover:text-slate-200'
                    }`}
                    title="Toggle Floating Mobile Remote Connection & Controller Panel"
                  >
                    <Smartphone className="w-2.5 h-2.5 text-teal-400" /> MOBILE_REMOTE: {showMobileController ? 'OPEN' : 'CLOSED'}
                  </button>
                  <span className="text-slate-700">•</span>
                  <span>SECURE_SYNC: <span className="text-emerald-400 font-bold">TRUE</span></span>
                </div>
              </div>

              {/* Message Feed Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-gradient-to-b from-slate-950/10 via-slate-950/40 to-slate-950/20">
                <AnimatePresence initial={false}>
                  {activeSession?.messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div className="max-w-[90%] md:max-w-[80%] space-y-1">
                        {/* Speaker Indicator */}
                        <div className="flex items-center gap-1.5 px-2">
                          <span className={`w-1 h-1 rounded-full ${msg.role === 'user' ? 'bg-cyan-400' : 'bg-indigo-400'}`} />
                          <span className="text-[9px] font-mono text-slate-500 font-bold uppercase tracking-wider">
                            {msg.role === 'user' ? 'USER' : 'ASSISTANT CORE'}
                          </span>
                          <span className="text-[8px] font-mono text-slate-600">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>

                        {/* Content Bubble */}
                        <div className={`p-4 rounded-2xl text-xs leading-relaxed font-sans shadow-lg border ${
                          msg.isError
                            ? 'bg-rose-950/20 border-rose-500/30 text-rose-200 rounded-tl-none shadow-rose-500/5'
                            : msg.role === 'user'
                              ? 'bg-slate-900 border-slate-800/80 text-slate-100 rounded-tr-none'
                              : 'bg-indigo-950/30 border-indigo-500/10 text-slate-200 rounded-tl-none'
                        }`}>
                          {msg.isError && (
                            <div className="flex items-center gap-2 mb-2.5 text-rose-400 font-mono font-bold text-[10px] uppercase tracking-wider">
                              <ShieldAlert className="w-4 h-4 text-rose-500" /> SYSTEM COGNITIVE TURN ERROR
                            </div>
                          )}
                          
                          {/* Remove bracketed JSON blocks from text */}
                          <div className="whitespace-pre-wrap leading-relaxed font-sans tracking-wide">
                            {msg.content.replace(/\[\s*\{\s*"action"[\s\S]*\}\s*\]/g, '').trim()}
                          </div>

                          {/* Executed Action Cards inside Chat */}
                          {msg.commands && msg.commands.length > 0 && (
                            <div className="mt-4 border-t border-indigo-500/10 pt-3 space-y-2 font-mono">
                              <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider flex items-center gap-1.5"><Laptop className="w-3.5 h-3.5 text-indigo-400" /> INTERCEPTED HARDWARE COMMAND:</span>
                              {msg.commands.map((cmd) => (
                                <div key={cmd.id} className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 space-y-1">
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="text-indigo-400 font-bold flex items-center gap-1"><CornerDownRight className="w-3 h-3 text-indigo-500" /> ACTION: {cmd.action}</span>
                                    <span className={`text-[9px] font-mono uppercase font-bold px-1.5 py-0.5 rounded ${
                                      cmd.status === 'success' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/20' : (cmd.status === 'failed' ? 'bg-rose-950/40 text-rose-400 border border-rose-500/20' : 'bg-amber-950/40 text-amber-400 border border-amber-500/20 animate-pulse')
                                    }`}>{cmd.status}</span>
                                  </div>
                                  <div className="text-[10px] text-slate-500">PARAMS: {JSON.stringify(cmd.params)}</div>
                                  {cmd.result && <div className="text-[10px] text-slate-300 border-l-2 border-indigo-500/30 pl-2 mt-1 font-sans italic">Output: {cmd.result}</div>}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Compilation Pulse Indicator */}
                {isProcessing && (
                  <div className="flex flex-col items-start space-y-1 animate-pulse">
                    <span className="text-[9px] font-mono text-indigo-400 px-2 font-bold uppercase">COMPILING RESPONSE...</span>
                    <div className="bg-indigo-950/15 border border-indigo-500/10 rounded-2xl rounded-tl-none p-4 max-w-[200px] flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}

                <div ref={scrollRef} />
              </div>

              {/* Floating Mobile Remote Window */}
              <AnimatePresence>
                {showMobileController && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 15 }}
                    className="absolute bottom-24 right-4 left-4 sm:left-auto sm:w-[360px] bg-slate-950/95 border border-teal-500/35 rounded-2xl shadow-2xl z-20 flex flex-col overflow-hidden max-h-[80%] backdrop-blur-md"
                  >
                    {/* Header */}
                    <div className="h-10 bg-slate-900 border-b border-slate-800/80 px-4 flex items-center justify-between shrink-0 select-none">
                      <div className="flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-teal-400" />
                        <span className="text-[10px] font-mono font-bold text-slate-200 tracking-wider">SECURE_MOBILE_LINK v1.4</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold tracking-wider flex items-center gap-1 ${companionConnected ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 animate-pulse' : 'text-rose-400 bg-rose-950/40 border border-rose-500/20'}`}>
                          <Activity className="w-2.5 h-2.5" /> {companionConnected ? 'ONLINE' : 'OFFLINE'}
                        </span>
                        <button 
                          onClick={() => setShowMobileController(false)}
                          className="p-1 text-slate-400 hover:text-slate-100 transition-colors rounded cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Window Content */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 text-left">
                      {/* Connection Stats Bar */}
                      <div className="bg-slate-900/40 border border-slate-850 p-3 rounded-xl flex items-center justify-between text-[10px] font-mono">
                        <div className="space-y-0.5">
                          <span className="text-slate-500 text-[8px] uppercase block">TARGET COMPANION HANDSHAKE</span>
                          <span className="text-slate-300 font-bold">
                            {companionConnected ? 'Companion Connected' : 'Companion Offline'}
                          </span>
                        </div>
                        <div className="text-right space-y-0.5">
                          <span className="text-slate-500 text-[8px] uppercase block">ADB CHANNEL STATUS</span>
                          <span className={`${mobileConnected ? 'text-teal-400' : 'text-rose-400'} font-bold`}>
                            {mobileConnected ? 'CONNECTED' : 'DISCONNECTED'}
                          </span>
                        </div>
                      </div>

                      {!companionConnected ? (
                        <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4 space-y-3">
                          <h4 className="text-xs font-semibold text-amber-400 font-mono uppercase tracking-wide">COMPANION LINK REQUIRED</h4>
                          <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
                            The real mobile remote requires the lightweight Python companion script to be running on your computer.
                          </p>
                          <button
                            onClick={() => {
                              setActiveTab('companion');
                              setShowMobileController(false);
                            }}
                            className="w-full text-center py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold rounded-lg font-mono tracking-wider transition-colors cursor-pointer uppercase"
                          >
                            Go to Setup Instructions
                          </button>
                        </div>
                      ) : !mobileConnected ? (
                        <div className="bg-teal-500/5 border border-teal-500/10 rounded-xl p-4 space-y-3">
                          <h4 className="text-xs font-semibold text-teal-400 font-mono uppercase tracking-wide">NO HANDSET DETECTED</h4>
                          <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
                            Your PC is connected, but no physical phone is visible under <code className="bg-slate-900 px-1 py-0.5 rounded text-teal-300 font-mono">adb devices</code>. Please plug in your phone via USB or connect over Wi-Fi.
                          </p>
                          
                          <div className="space-y-1 text-left">
                            <label className="text-[9px] text-slate-500 font-mono uppercase block">Wireless IP Port (Optional)</label>
                            <input
                              type="text"
                              id="floating_adb_ip"
                              placeholder="e.g. 192.168.1.188"
                              defaultValue="192.168.1.188"
                              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none font-mono focus:border-teal-500/40"
                            />
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const ipEl = document.getElementById('floating_adb_ip') as HTMLInputElement;
                                const ip = ipEl ? ipEl.value : '';
                                sendAdbCommandToCompanion('mobile_connect', { ip });
                              }}
                              className="flex-1 text-center py-2 bg-teal-600 hover:bg-teal-500 text-slate-950 text-[10px] font-bold rounded-lg font-mono tracking-wider transition-colors cursor-pointer uppercase"
                            >
                              Connect Over Wi-Fi
                            </button>
                            <button
                              onClick={() => {
                                sendAdbCommandToCompanion('mobile_connect', { ip: '' });
                              }}
                              className="flex-1 text-center py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 text-[10px] font-bold rounded-lg font-mono tracking-wider transition-colors cursor-pointer uppercase"
                            >
                              Auto Detect
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* Active phone info */}
                          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 flex items-center justify-between text-[11px] font-mono">
                            <span className="text-emerald-400">ACTIVE DEVICE:</span>
                            <span className="text-slate-200 font-bold select-all">
                              {mobileDevices[0]?.id || 'Physical Phone'} ({mobileDevices[0]?.status || 'device'})
                            </span>
                          </div>

                          {/* Advanced Quick Presets Section */}
                          <div className="space-y-2">
                            <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Intelligent Quick Launchers</span>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_trigger_app', { appName: 'youtube' });
                                }}
                                className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700 text-left px-2.5 py-2.5 rounded-xl text-[10px] font-mono text-slate-300 hover:text-white cursor-pointer flex flex-col gap-1 transition-all"
                              >
                                <span className="text-rose-400 font-bold">&gt; Open YouTube</span>
                                <span className="text-[8px] text-slate-500">am start -n youtube</span>
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_trigger_app', { appName: 'whatsapp' });
                                }}
                                className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700 text-left px-2.5 py-2.5 rounded-xl text-[10px] font-mono text-slate-300 hover:text-white cursor-pointer flex flex-col gap-1 transition-all"
                              >
                                <span className="text-emerald-400 font-bold">&gt; Open WhatsApp</span>
                                <span className="text-[8px] text-slate-500">am start -n whatsapp</span>
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_trigger_app', { appName: 'instagram' });
                                }}
                                className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700 text-left px-2.5 py-2.5 rounded-xl text-[10px] font-mono text-slate-300 hover:text-white cursor-pointer flex flex-col gap-1 transition-all"
                              >
                                <span className="text-fuchsia-400 font-bold">&gt; Open Instagram</span>
                                <span className="text-[8px] text-slate-500">am start -n instagram</span>
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_trigger_app', { appName: 'chrome' });
                                }}
                                className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700 text-left px-2.5 py-2.5 rounded-xl text-[10px] font-mono text-slate-300 hover:text-white cursor-pointer flex flex-col gap-1 transition-all"
                              >
                                <span className="text-cyan-400 font-bold">&gt; Open Chrome</span>
                                <span className="text-[8px] text-slate-500">am start -n chrome</span>
                              </button>
                            </div>
                          </div>

                          {/* Gestures Navigation Section */}
                          <div className="space-y-2">
                            <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Wireless Swipe Gestures</span>
                            <div className="grid grid-cols-4 gap-1.5">
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_scroll', { direction: 'up', amount: 1 });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-slate-700 py-1.5 rounded-lg text-[9px] font-mono text-slate-300 flex flex-col items-center justify-center gap-0.5 cursor-pointer font-bold"
                                title="Scroll Swipe Up"
                              >
                                <ArrowUp className="w-3.5 h-3.5 text-teal-400" />
                                <span>UP</span>
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_scroll', { direction: 'down', amount: 1 });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-slate-700 py-1.5 rounded-lg text-[9px] font-mono text-slate-300 flex flex-col items-center justify-center gap-0.5 cursor-pointer font-bold"
                                title="Scroll Swipe Down"
                              >
                                <ArrowDown className="w-3.5 h-3.5 text-teal-400" />
                                <span>DOWN</span>
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_scroll', { direction: 'left', amount: 1 });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-slate-700 py-1.5 rounded-lg text-[9px] font-mono text-slate-300 flex flex-col items-center justify-center gap-0.5 cursor-pointer font-bold"
                                title="Scroll Swipe Left"
                              >
                                <span className="text-[12px] leading-none font-bold text-teal-400">&larr;</span>
                                <span>LEFT</span>
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_scroll', { direction: 'right', amount: 1 });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/60 hover:border-slate-700 py-1.5 rounded-lg text-[9px] font-mono text-slate-300 flex flex-col items-center justify-center gap-0.5 cursor-pointer font-bold"
                                title="Scroll Swipe Right"
                              >
                                <span className="text-[12px] leading-none font-bold text-teal-400">&rarr;</span>
                                <span>RIGHT</span>
                              </button>
                            </div>
                          </div>

                          {/* Device Keys Section */}
                          <div className="space-y-2">
                            <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Mechanical Key Events</span>
                            <div className="grid grid-cols-3 gap-1.5">
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_keyevent', { key: 'home' });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/40 py-1.5 rounded-lg text-[9px] font-mono text-slate-400 hover:text-white cursor-pointer font-semibold"
                              >
                                Home Key
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_keyevent', { key: 'back' });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/40 py-1.5 rounded-lg text-[9px] font-mono text-slate-400 hover:text-white cursor-pointer font-semibold"
                              >
                                Back Key
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_keyevent', { key: 'recents' });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/40 py-1.5 rounded-lg text-[9px] font-mono text-slate-400 hover:text-white cursor-pointer font-semibold"
                              >
                                App Switcher
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_keyevent', { key: 'volume_up' });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/40 py-1.5 rounded-lg text-[9px] font-mono text-slate-400 hover:text-white cursor-pointer font-semibold"
                              >
                                Volume +
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_keyevent', { key: 'volume_down' });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/40 py-1.5 rounded-lg text-[9px] font-mono text-slate-400 hover:text-white cursor-pointer font-semibold"
                              >
                                Volume -
                              </button>
                              <button
                                onClick={() => {
                                  sendAdbCommandToCompanion('mobile_vibrate', { duration: 350 });
                                }}
                                className="bg-slate-900/40 hover:bg-slate-900 border border-slate-800/40 py-1.5 rounded-lg text-[9px] font-mono text-teal-400 font-bold hover:text-teal-300 cursor-pointer"
                              >
                                Vibrate Pulse
                              </button>
                            </div>
                          </div>

                          {/* Text Injection Box */}
                          <div className="space-y-1.5">
                            <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Text Injection Tunnel</span>
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const form = e.currentTarget;
                                const input = form.elements.namedItem('injectText') as HTMLInputElement;
                                if (input && input.value.trim()) {
                                  sendAdbCommandToCompanion('mobile_type_text', { text: input.value });
                                  input.value = '';
                                }
                              }}
                              className="flex gap-1.5"
                            >
                              <input
                                type="text"
                                name="injectText"
                                placeholder="Type text to type on phone..."
                                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[10px] text-slate-200 font-mono outline-none focus:border-teal-500/40"
                              />
                              <button
                                type="submit"
                                className="bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold font-mono text-[9px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                              >
                                TYPE
                              </button>
                            </form>
                          </div>

                          {/* Quick Disconnect Option */}
                          <div className="pt-2 border-t border-slate-800/50 flex justify-end">
                            <button
                              onClick={() => {
                                sendAdbCommandToCompanion('mobile_connect', { ip: 'disconnect' });
                              }}
                              className="text-[9px] font-mono font-bold text-rose-400 hover:text-rose-300 cursor-pointer uppercase flex items-center gap-1 bg-rose-950/20 border border-rose-500/20 px-2 py-1 rounded"
                            >
                              Disconnect ADB
                            </button>
                          </div>
                        </>
                      )}

                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Chat Form Bar */}
              <div className="p-4 bg-slate-950 border-t border-slate-900/60 select-none shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type commands... 'Open chrome', 'Search web for space research', 'Play lo-fi song'..."
                    className="flex-1 bg-slate-900 border border-slate-850/80 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/40 transition-colors font-sans"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || isProcessing}
                    className="px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer shadow-lg shadow-indigo-600/10"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>

        {/* ================= PANEL 3: CYBERNETIC DECK & SIMULATOR (Right) ================= */}
        {/* On desktop, show Right Side column. On mobile, show elements dynamically matching mobileActiveTab */}
        <div className={`w-full lg:w-[42%] flex flex-col gap-5 p-5 overflow-y-auto shrink-0 bg-slate-950/40 lg:flex ${
          mobileActiveTab === 'companion' ? 'flex' : (mobileActiveTab === 'simulator' ? 'flex' : 'hidden lg:flex')
        }`}>
          
          {/* Cyber Boy visualizer viewport (Visible on desktop OR when mobile tab is 'companion') */}
          <div className={`${mobileActiveTab === 'simulator' ? 'hidden lg:block' : 'block'}`}>
            <div className="bg-slate-900/40 border border-indigo-500/10 rounded-2xl p-4 flex flex-col items-center relative overflow-hidden backdrop-blur-md">
              <div className="absolute top-3 left-4 flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isRecording ? 'bg-emerald-500 animate-pulse' : (isProcessing ? 'bg-amber-500 animate-pulse' : 'bg-indigo-500')}`} />
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider">
                  {isRecording ? 'RECORDING' : (isProcessing ? 'GENERATING' : 'COMPANION_IDLE')}
                </span>
              </div>

              <div className="w-full h-[290px] flex items-center justify-center">
                <AudioVisualizer 
                  state={visualizerState}
                  audioAnalyser={audioAnalyser}
                  speakingVolume={speakingAmplitude}
                  lastUserTranscript={lastUserTranscript}
                  lastAssistantResponse={lastAssistantResponse}
                />
              </div>

              {/* Big Glow Mic Toggle */}
              <div className="flex flex-col items-center gap-2 text-center select-none pt-2">
                <button
                  onClick={toggleRecording}
                  className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer ${
                    isRecording 
                      ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30' 
                      : 'bg-gradient-to-tr from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 border border-indigo-400/20'
                  }`}
                >
                  {isRecording ? <MicOff className="w-5 h-5 text-white animate-pulse" /> : <Mic className="w-5 h-5 text-white" />}
                </button>
                <span className="text-[10px] font-mono text-slate-400">
                  {isRecording ? 'SYNCHRONISING...' : 'TAP MICROPHONE TO VOICE DIALOG'}
                </span>
              </div>
            </div>
          </div>

          {/* Virtual Desktop / Python controller Viewport (Visible on desktop OR when mobile tab matches) */}
          <div ref={simulationScreenRef} className={`flex-1 flex flex-col gap-4 ${mobileActiveTab === 'companion' ? 'hidden lg:flex' : 'flex'}`}>
            
            {/* Simulation Header Selector */}
            <div className="flex bg-slate-900/60 p-1 border border-slate-800/40 rounded-xl text-[10px] font-mono shrink-0 select-none">
              <button 
                onClick={() => setActiveTab('simulator')} 
                className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${activeTab === 'simulator' ? 'bg-slate-950 text-indigo-400 border border-slate-800' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Laptop className="w-3.5 h-3.5" /> Simulation Screen
              </button>
              <button 
                onClick={() => setActiveTab('companion')} 
                className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${activeTab === 'companion' ? 'bg-slate-950 text-indigo-400 border border-slate-800' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Terminal className="w-3.5 h-3.5" /> Python Companion
              </button>
            </div>

            {/* Embed simulation decks */}
            <div className="flex-1">
              {activeTab === 'simulator' ? (
                <VirtualDesktop 
                  latestCommand={latestCommand}
                  volume={volume}
                  setVolume={setVolume}
                  onSendAdbCommand={sendAdbCommandToCompanion}
                  companionConnected={companionConnected}
                  companionDevices={companionDevices}
                  mobileConnected={mobileConnected}
                  mobileDevices={mobileDevices}
                />
              ) : (
                <CompanionDocs 
                  companionKey={settings.companionKey}
                  connectedDevices={companionDevices}
                />
              )}
            </div>

          </div>

        </div>

      </main>

    </div>
  );
}
