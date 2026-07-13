import { useState, FormEvent } from 'react';
import { Eye, EyeOff, Key, ShieldAlert, Check, HelpCircle, Save, Sliders, Globe, Lock, LockKeyhole } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
  encryptionPassword: string;
  setEncryptionPassword: (pw: string) => void;
  onSetPassword: (password: string) => Promise<void>;
  onLockVault: () => void;
  isUnlocked: boolean;
}

export default function SettingsModal({
  settings,
  onSave,
  encryptionPassword,
  setEncryptionPassword,
  onSetPassword,
  onLockVault,
  isUnlocked
}: SettingsModalProps) {
  const [provider, setProvider] = useState<AppSettings['provider']>(settings.provider);
  const [apiKeyOpenRouter, setApiKeyOpenRouter] = useState(settings.apiKeyOpenRouter);
  const [apiKeyGroq, setApiKeyGroq] = useState(settings.apiKeyGroq);
  const [apiKeyElevenLabs, setApiKeyElevenLabs] = useState(settings.apiKeyElevenLabs);
  const [apiKeyGrok, setApiKeyGrok] = useState(settings.apiKeyGrok || '');
  const [modelOpenRouter, setModelOpenRouter] = useState(settings.modelOpenRouter);
  const [modelGroq, setModelGroq] = useState(settings.modelGroq);
  const [modelGrok, setModelGrok] = useState(settings.modelGrok || 'grok-4.5');
  const [voiceElevenLabs, setVoiceElevenLabs] = useState(settings.voiceElevenLabs);
  const [browserTtsEnabled, setBrowserTtsEnabled] = useState(settings.browserTtsEnabled);
  const [browserTtsVoice, setBrowserTtsVoice] = useState(settings.browserTtsVoice);
  const [companionKey, setCompanionKey] = useState(settings.companionKey);
  const [isEncrypted, setIsEncrypted] = useState(settings.isEncrypted);

  // Password / encryption state
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const handleSave = () => {
    onSave({
      provider,
      apiKeyOpenRouter,
      apiKeyGroq,
      apiKeyElevenLabs,
      apiKeyGrok,
      modelOpenRouter,
      modelGroq,
      modelGrok,
      voiceElevenLabs,
      browserTtsEnabled,
      browserTtsVoice,
      companionKey,
      isEncrypted,
      hasAuth: settings.hasAuth
    });
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (!passwordInput || passwordInput.length < 6) {
      setPwError('Master Password must be at least 6 characters.');
      return;
    }
    try {
      await onSetPassword(passwordInput);
      setPwSuccess('Vault key derived and set successfully!');
      setPasswordInput('');
    } catch (err) {
      setPwError('Failed to initialize cryptographic keys.');
    }
  };

  return (
    <div id="settings-panel-grid" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Settings Panel Left */}
      <div className="bg-slate-900/60 border border-indigo-500/10 rounded-2xl p-6 backdrop-blur-md space-y-6">
        <div className="flex items-center gap-2 mb-2">
          <Sliders className="w-5 h-5 text-indigo-400" />
          <h3 className="font-semibold text-slate-100 text-sm">LLM & Voice Configuration</h3>
        </div>

        {/* Provider Select */}
        <div className="space-y-2">
          <label className="text-xs font-mono text-slate-300">ACTIVE COGNITIVE PROVIDER</label>
          <select 
            value={provider} 
            onChange={(e) => setProvider(e.target.value as AppSettings['provider'])}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500/60 transition-colors font-mono"
          >
            <option value="gemini">Gemini (Default Free Out-of-the-Box)</option>
            <option value="openrouter">OpenRouter (All Models / Grok-4.5)</option>
            <option value="groq">Groq (Ultra-Fast Hardware Llama)</option>
            <option value="grok">xAI Grok (Grok-4.5 Direct API)</option>
          </select>
          <p className="text-[11px] text-slate-400/70 font-sans leading-relaxed">
            Selecting Gemini utilizes the integrated backend API keys directly, so you don't have to enter any secret keys to get started!
          </p>
        </div>

        {/* OpenRouter Configuration */}
        {provider === 'openrouter' && (
          <div className="space-y-4 border-t border-slate-800/40 pt-4 animate-fadeIn">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-300 flex items-center justify-between">
                <span>OPENROUTER API KEY</span>
                <span className="text-[9px] text-indigo-400/80 font-mono font-semibold">FREE KEYS WORK</span>
              </label>
              <input
                type="password"
                value={apiKeyOpenRouter}
                onChange={(e) => setApiKeyOpenRouter(e.target.value)}
                placeholder="sk-or-..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-indigo-300 font-mono outline-none focus:border-indigo-500/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-300">OPENROUTER MODEL SELECTION</label>
              <select
                value={modelOpenRouter}
                onChange={(e) => setModelOpenRouter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 outline-none focus:border-indigo-500/60 font-mono"
              >
                <option value="google/gemma-2-9b-it:free">google/gemma-2-9b-it:free</option>
                <option value="x-ai/grok-2">x-ai/grok-2</option>
                <option value="x-ai/grok-beta">x-ai/grok-beta</option>
                <option value="x-ai/grok-4.5-preview">x-ai/grok-4.5-preview</option>
                <option value="meta-llama/llama-3-8b-instruct:free">meta-llama/llama-3-8b-instruct:free</option>
                <option value="mistralai/mistral-7b-instruct:free">mistralai/mistral-7b-instruct:free</option>
                <option value="qwen/qwen-2.5-7b-instruct:free">qwen/qwen-2.5-7b-instruct:free</option>
                <option value="meta-llama/llama-3.1-8b-instruct:free">meta-llama/llama-3.1-8b-instruct:free</option>
              </select>
            </div>
          </div>
        )}

        {/* Groq Configuration */}
        {provider === 'groq' && (
          <div className="space-y-4 border-t border-slate-800/40 pt-4 animate-fadeIn">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-300">GROQ API KEY</label>
              <input
                type="password"
                value={apiKeyGroq}
                onChange={(e) => setApiKeyGroq(e.target.value)}
                placeholder="gsk_..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-indigo-300 font-mono outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-300">GROQ MODEL SELECTION</label>
              <select
                value={modelGroq}
                onChange={(e) => setModelGroq(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 outline-none font-mono"
              >
                <option value="llama3-8b-8192">llama3-8b-8192 (Fastest)</option>
                <option value="gemma2-9b-it">gemma2-9b-it</option>
                <option value="mixtral-8x7b-32768">mixtral-8x7b-32768</option>
              </select>
            </div>
          </div>
        )}

        {/* Grok Configuration */}
        {provider === 'grok' && (
          <div className="space-y-4 border-t border-slate-800/40 pt-4 animate-fadeIn">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-300">XAI GROK API KEY</label>
              <input
                type="password"
                value={apiKeyGrok}
                onChange={(e) => setApiKeyGrok(e.target.value)}
                placeholder="xai-..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-indigo-300 font-mono outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-300">GROK MODEL SELECTION</label>
              <select
                value={modelGrok}
                onChange={(e) => setModelGrok(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 outline-none font-mono"
              >
                <option value="grok-4.5">grok-4.5</option>
                <option value="grok-2-1212">grok-2-1212</option>
                <option value="grok-beta">grok-beta</option>
              </select>
            </div>
          </div>
        )}

        {/* Voice Synth - ElevenLabs vs Browser */}
        <div className="space-y-4 border-t border-slate-800/40 pt-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-mono text-slate-300">ELEVENLABS TEXT-TO-SPEECH</label>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="toggle-browser-tts"
                checked={browserTtsEnabled}
                onChange={(e) => setBrowserTtsEnabled(e.target.checked)}
                className="rounded border-slate-800 text-indigo-500 bg-slate-950 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
              />
              <label htmlFor="toggle-browser-tts" className="text-[10px] font-mono text-indigo-400 select-none cursor-pointer">
                USE BROWSER FALLBACK
              </label>
            </div>
          </div>

          {!browserTtsEnabled ? (
            <div className="space-y-4 animate-fadeIn">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-300">ELEVENLABS API KEY</label>
                <input
                  type="password"
                  value={apiKeyElevenLabs}
                  onChange={(e) => setApiKeyElevenLabs(e.target.value)}
                  placeholder="Enter ElevenLabs API key"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-indigo-300 font-mono outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-300">VOICE SELECT (MALE & FEMALE)</label>
                <select
                  value={voiceElevenLabs}
                  onChange={(e) => setVoiceElevenLabs(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 outline-none font-mono"
                >
                  <option value="21m00Tcm4TlvDq8ikWAM">Rachel (Female - Warm/Natural)</option>
                  <option value="AZnzlk1XvdvUeBnXmlld">Domi (Female - Cheerful)</option>
                  <option value="EXAVITQu4vr4xnSDxMaL">Bella (Female - Whisper/Soft)</option>
                  <option value="ErXwobaYiN019PkySvjV">Antoni (Male - Deep/Narrative)</option>
                  <option value="pNInz6obpgfrgxlaO7NE">Josh (Male - Casual/Conversational)</option>
                  <option value="VR6AweC7EHNJg4gSyd7Z">Arnold (Male - Solid/Tech)</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-2 bg-slate-950/60 p-3 border border-slate-800 rounded-xl animate-fadeIn">
              <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                Browser SpeechSynthesis active. Audio synthesis runs entirely client-side for free with no delays! 
              </p>
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-slate-500">BROWSER UTTERANCE VOICE TYPE</label>
                <select
                  value={browserTtsVoice}
                  onChange={(e) => setBrowserTtsVoice(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-[11px] text-slate-300 font-mono outline-none"
                >
                  <option value="en-US">English (US) Native</option>
                  <option value="en-GB">English (UK) Accent</option>
                  <option value="es-ES">Spanish Dialect</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Pairing Keys */}
        <div className="space-y-2 border-t border-slate-800/40 pt-4">
          <label className="text-xs font-mono text-slate-300">COMPANION PAIRING ID</label>
          <input
            type="text"
            value={companionKey}
            onChange={(e) => setCompanionKey(e.target.value)}
            placeholder="ID/Token"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-indigo-400 font-mono font-bold outline-none"
          />
        </div>

        <button
          onClick={handleSave}
          className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer font-sans"
        >
          <Save className="w-4 h-4" /> Save Key Configurations
        </button>

      </div>

      {/* Settings Panel Right: Secure Authenticated Cryptographic Vault */}
      <div className="bg-slate-900/60 border border-indigo-500/10 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <LockKeyhole className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-slate-100 text-sm">Secure Authentication & E2E Vault</h3>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-slate-300 leading-relaxed">
              To protect your credentials and conversation logs from local caching risks, you can initialize a **Cryptographic Password Vault**. 
            </p>
            <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${isUnlocked ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`} />
                <span className="text-[11px] font-mono text-slate-300 font-semibold uppercase">
                  Vault State: {settings.hasAuth ? (isUnlocked ? 'UNLOCKED / ENCRYPTED SYNC' : 'LOCKED (AUTHENTICATION REQUIRED)') : 'UNINITIALISED'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
                When active, all local chat messages are encrypted with 256-bit **AES-GCM** key. The key resides purely in memory and is derived locally from your master password. Stored logs remain secure even under physical analysis!
              </p>
            </div>
          </div>

          {/* Setup / Unlock Form */}
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-300 uppercase">
                {settings.hasAuth ? 'Derive Encryption Key (Unlocks History)' : 'Create Master Password (Init Vault)'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Master password (min 6 chars)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-10 py-2.5 text-xs text-indigo-300 font-mono outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {pwError && <p className="text-[11px] text-rose-400 font-mono flex items-center gap-1">⚠ {pwError}</p>}
            {pwSuccess && <p className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">✔ {pwSuccess}</p>}

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/20 text-indigo-300 hover:text-white font-medium text-xs rounded-xl transition-all cursor-pointer font-sans"
              >
                {settings.hasAuth ? 'Unlock & Sync Vault' : 'Initialize Encrypted Auth'}
              </button>

              {settings.hasAuth && isUnlocked && (
                <button
                  type="button"
                  onClick={onLockVault}
                  className="px-4 py-2 bg-rose-950/40 border border-rose-500/20 text-rose-400 hover:text-rose-200 font-medium text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer font-sans"
                >
                  <Lock className="w-3.5 h-3.5" /> Lock
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="border-t border-slate-800/40 pt-4 mt-6">
          <div className="flex items-center gap-2 text-[10px] text-indigo-300/40 font-mono">
            <Globe className="w-3.5 h-3.5" />
            <span>ENCRYPT_METHOD: AES_256_GCM_PBKDF2</span>
          </div>
        </div>

      </div>

    </div>
  );
}
