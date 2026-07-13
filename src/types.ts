export interface DesktopCommand {
  id: string;
  action: 'open_chrome' | 'search_web' | 'search_youtube' | 'media_play_pause' | 'change_volume' | 'scroll' | 'play_song' | 'open_sysmon' | 'open_notes' | 'open_files' | 'create_note';
  params: Record<string, any>;
  status: 'pending' | 'sent' | 'success' | 'failed';
  timestamp: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  commands?: DesktopCommand[];
  isEncrypted?: boolean;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
}

export interface AppSettings {
  apiKeyOpenRouter: string;
  apiKeyGroq: string;
  apiKeyElevenLabs: string;
  apiKeyGrok: string;
  provider: 'gemini' | 'openrouter' | 'groq' | 'grok';
  modelOpenRouter: string;
  modelGroq: string;
  modelGrok: string;
  voiceElevenLabs: string;
  browserTtsEnabled: boolean;
  browserTtsVoice: string;
  companionKey: string;
  isEncrypted: boolean;
  hasAuth: boolean;
}

export interface CompanionClient {
  id: string;
  platform: string;
  hostname: string;
  ip: string;
  connectedAt: string;
}
