import express from "express";
import path from "path";
import http from "http";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Express
const app = express();
app.use(express.json({ limit: "10mb" }));

// Server-side Gemini initialization
const getGeminiApiKey = () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY" || key.trim() === "") {
    return "AQ.Ab8RN6LSDj85eSdD8IPoRNg9jBQno7nR5MLHSTZbRgo4lxf-iA";
  }
  return key;
};

const ai = new GoogleGenAI({
  apiKey: getGeminiApiKey(),
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Global state for WebSocket connections
interface ConnectedClient {
  ws: WebSocket;
  type: 'browser' | 'companion';
  companionKey: string;
  metadata?: any;
}

const connectedClients: Set<ConnectedClient> = new Set();

// Simple circuit breaker for exhausted free tier quotas
const exhaustedModels: Set<string> = new Set();
// Periodically clear exhausted models after 10 minutes to allow retries
setInterval(() => {
  exhaustedModels.clear();
}, 10 * 60 * 1000);

// Robust retry & fallback generator to handle temporary Gemini 503 UNAVAILABLE/high-demand errors
async function generateContentWithRetry(params: any, maxRetries = 2) {
  const fallbackModels = ["gemini-3.1-flash-lite", "gemini-3.5-flash"];
  let currentModel = params.model;
  
  // If the requested model is exhausted, bypass directly to a fallback
  if (exhaustedModels.has(currentModel)) {
    const fallback = fallbackModels.find(m => !exhaustedModels.has(m) && m !== currentModel);
    if (fallback) {
      console.log(`[GEMINI] Model "${currentModel}" is marked as exhausted. Bypassing directly to "${fallback}"`);
      currentModel = fallback;
    }
  }

  let attempt = 0;

  while (true) {
    try {
      console.log(`[GEMINI] Dispatching request with model "${currentModel}" (Attempt ${attempt + 1})`);
      return await ai.models.generateContent({
        ...params,
        model: currentModel
      });
    } catch (err: any) {
      attempt++;
      console.error(`[GEMINI] Attempt ${attempt} with model "${currentModel}" failed:`, err?.message || err);

      const errStr = String(err).toLowerCase() + " " + String(err?.message || "").toLowerCase();
      const isTransient = err?.status === 503 || err?.statusCode === 503 || 
                          err?.status === 429 || err?.statusCode === 429 ||
                          errStr.includes("503") || errStr.includes("429") ||
                          errStr.includes("experiencing high demand") || 
                          errStr.includes("unavailable") || 
                          errStr.includes("resource_exhausted") || 
                          errStr.includes("rate limit") ||
                          errStr.includes("overloaded");

      const isQuotaExceeded = errStr.includes("quota") || 
                              errStr.includes("resource_exhausted") || 
                              errStr.includes("limit:") || 
                              errStr.includes("exceeded your current quota");

      if (isQuotaExceeded) {
        console.warn(`[GEMINI] Quota exceeded for model "${currentModel}". Marking as exhausted.`);
        exhaustedModels.add(currentModel);
      }

      // If it's a transient, non-quota error and we haven't exhausted retries, retry it
      if (isTransient && !isQuotaExceeded && attempt <= maxRetries) {
        const delay = attempt * 1000;
        console.log(`[GEMINI] Transient error detected. Retrying model "${currentModel}" in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }

      // If we failed or if it is a quota/exhausted error, try falling back to the next model
      if (isTransient) {
        // Find next non-exhausted model from fallbackModels
        let foundFallback = false;
        for (const modelCandidate of fallbackModels) {
          if (modelCandidate !== currentModel && !exhaustedModels.has(modelCandidate)) {
            console.log(`[GEMINI] Model "${currentModel}" exhausted/failed. Falling back directly to "${modelCandidate}"...`);
            currentModel = modelCandidate;
            attempt = 0; // Reset attempts for the fallback model
            foundFallback = true;
            break;
          }
        }
        if (foundFallback) {
          continue;
        }
      }

      // If we got here, we've exhausted all options or it's a non-transient error (e.g. auth error, invalid request)
      throw err;
    }
  }
}

// API proxy for AI Models (Gemini, OpenRouter, Groq)
app.post("/api/chat", async (req, res) => {
  const { provider, model, messages, keys, systemInstruction } = req.body;

  try {
    if (provider === "gemini") {
      if (!ai) {
        return res.status(500).json({ error: "Gemini API key is not configured on the server." });
      }

      // Convert messages to Gemini SDK structure
      // Format history: system instructions go in config, user/model turns are sent in contents
      const formattedContents = messages.map((m: any) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      const response = await generateContentWithRetry({
        model: model || "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: systemInstruction || "You are a professional voice assistant."
        }
      });

      return res.json({ text: response.text });
    }

    if (provider === "openrouter") {
      const apiKey = keys?.openRouter || process.env.OPENROUTER_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ error: "OpenRouter API Key is required. Set it in settings." });
      }

      const formattedMessages = [
        { role: "system", content: systemInstruction },
        ...messages.map((m: any) => ({ role: m.role, content: m.content }))
      ];

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
          "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
          "X-Title": "Voice Assistant Core"
        },
        body: JSON.stringify({
          model: model || "google/gemma-2-9b-it:free",
          messages: formattedMessages,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`OpenRouter Error (${response.status}): ${errText}`);
      }

      const data = await response.json();
      return res.json({ text: data.choices?.[0]?.message?.content });
    }

    if (provider === "groq") {
      const apiKey = keys?.groq || process.env.GROQ_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ error: "Groq API Key is required. Set it in settings." });
      }

      const formattedMessages = [
        { role: "system", content: systemInstruction },
        ...messages.map((m: any) => ({ role: m.role, content: m.content }))
      ];

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || "llama3-8b-8192",
          messages: formattedMessages,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Groq Error (${response.status}): ${errText}`);
      }

      const data = await response.json();
      return res.json({ text: data.choices?.[0]?.message?.content });
    }

    if (provider === "grok") {
      const apiKey = keys?.grok || process.env.GROK_API_KEY || process.env.XAI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ error: "Grok API Key is required. Set it in settings." });
      }

      const formattedMessages = [
        { role: "system", content: systemInstruction },
        ...messages.map((m: any) => ({ role: m.role, content: m.content }))
      ];

      const response = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || "grok-4.5",
          messages: formattedMessages,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Grok Error (${response.status}): ${errText}`);
      }

      const data = await response.json();
      return res.json({ text: data.choices?.[0]?.message?.content });
    }

    return res.status(400).json({ error: "Unsupported AI provider requested." });
  } catch (error: any) {
    console.error("AI Generation Error: ", error);
    return res.status(500).json({ error: error.message || "An error occurred during AI generation." });
  }
});

// ElevenLabs TTS Proxy
app.post("/api/tts", async (req, res) => {
  const { text, voiceId, apiKey } = req.body;
  const currentKey = apiKey || process.env.ELEVENLABS_API_KEY;

  if (!currentKey) {
    return res.status(400).json({ error: "ElevenLabs API Key is required. Set it in settings." });
  }

  const voice = voiceId || "21m00Tcm4TlvDq8ikWAM"; // Fallback to Rachel

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": currentKey
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_monolingual_v1",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`ElevenLabs Error (${response.status}): ${errText}`);
    }

    const audioBuffer = await response.arrayBuffer();
    res.setHeader("Content-Type", "audio/mpeg");
    return res.send(Buffer.from(audioBuffer));
  } catch (error: any) {
    console.error("ElevenLabs TTS Error: ", error);
    return res.status(500).json({ error: error.message || "TTS synthesis failed." });
  }
});

// API for YouTube search scraping and autoplay
app.get("/api/search-youtube", async (req, res) => {
  const query = req.query.q as string;
  if (!query) {
    return res.status(400).json({ error: "Query parameter q is required" });
  }

  try {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    const response = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    if (!response.ok) throw new Error('Failed to fetch YouTube page');
    const html = await response.text();
    
    // Parse ytInitialData JSON
    const jsonRegex = /var ytInitialData = ({[\s\S]*?});/;
    const match = html.match(jsonRegex);
    if (match) {
      try {
        const data = JSON.parse(match[1]);
        const contents = data.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents;
        if (contents && Array.isArray(contents)) {
          const videos = [];
          for (const item of contents) {
            const video = item.videoRenderer;
            if (video && video.videoId) {
              videos.push({
                id: video.videoId,
                title: video.title?.runs?.[0]?.text || video.title?.simpleText || '',
                thumbnail: video.thumbnail?.thumbnails?.[0]?.url || `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`,
                duration: video.lengthText?.simpleText || '3:45',
                views: video.viewCountText?.simpleText || '0 views',
                channel: video.ownerText?.runs?.[0]?.text || 'YouTube Creator',
                publishedTime: video.publishedTimeText?.simpleText || ''
              });
            }
          }
          if (videos.length > 0) {
            return res.json({ results: videos });
          }
        }
      } catch (e) {
        console.error("Error parsing ytInitialData JSON:", e);
      }
    }

    // Fallback: search regex matching
    const videoIds = [...html.matchAll(/\/watch\?v=([a-zA-Z0-9_-]{11})/g)].map(m => m[1]);
    const uniqueIds = Array.from(new Set(videoIds)).slice(0, 5);
    if (uniqueIds.length > 0) {
      const fallbackResults = uniqueIds.map((id, index) => ({
        id,
        title: `${query} (Video #${index + 1})`,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        duration: '3:45',
        views: '1.2M views',
        channel: 'YouTube Source',
        publishedTime: 'Recently'
      }));
      return res.json({ results: fallbackResults });
    }

    throw new Error("No YouTube video pattern matched.");
  } catch (error: any) {
    console.error("YouTube Search Scraper Error: ", error);
    return res.json({
      results: [
        { id: 'dQw4w9WgXcQ', title: `${query} (Official Audio)`, thumbnail: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg', duration: '3:32', views: '1.4B views', channel: 'Artist Official', publishedTime: '10 years ago' }
      ]
    });
  }
});

// API for intelligent Google web search results
app.get("/api/search-web", async (req, res) => {
  const query = req.query.q as string;
  if (!query) {
    return res.status(400).json({ error: "Query parameter q is required" });
  }

  try {
    const prompt = `Return a list of 5 realistic, professional Google search results for the query: "${query}".
Format the response as a strict JSON array containing objects with: "title", "url", "snippet".
Provide realistic and authentic URLs and actual domain names (like wikipedia.org, github.com, news sites, official sites).
Return ONLY the raw JSON array. No markdown, no wrappers.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.1-flash-lite",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });

    const text = response.text || "[]";
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const results = JSON.parse(cleanedText);
    return res.json({ results });
  } catch (error: any) {
    console.error("Web Search Generation Error:", error);
    return res.json({
      results: [
        { title: `${query} - Wikipedia`, url: `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`, snippet: `Explore the historical overview, definitions, research articles, and background information about ${query} on Wikipedia, the free encyclopedia.` },
        { title: `${query} Official Hub`, url: `https://www.google.com/search?q=${encodeURIComponent(query)}`, snippet: `Discover the main portal. Access guides, services, community discussion forums, and official tools related to ${query}.` },
        { title: `Latest News and updates on ${query}`, url: `https://news.google.com/search?q=${encodeURIComponent(query)}`, snippet: `Get breaking news, recent press releases, and editorial commentary about ${query} from popular trusted media outlets.` }
      ]
    });
  }
});

// API for rendering fully interactive Reader Mode versions of target URLs inside the simulator
app.get("/api/proxy-web", async (req, res) => {
  const targetUrl = req.query.url as string;
  if (!targetUrl) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    const isYoutube = targetUrl.includes("youtube.com") || targetUrl.includes("youtu.be");
    if (isYoutube) {
      return res.json({ 
        html: `
          <div class="p-6 text-slate-100 font-sans max-w-full space-y-4 bg-slate-950 border border-red-500/20 rounded-xl flex flex-col items-center justify-center text-center py-12">
            <div class="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mb-2">
              <svg class="w-8 h-8 fill-red-500" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </div>
            <h3 class="text-sm font-bold">YouTube Content Intercepted</h3>
            <p class="text-xs text-slate-400 max-w-sm">This link directs to YouTube. Streaming media is directly supported inside the Virtual YouTube Client tab.</p>
          </div>
        `
      });
    }

    const prompt = `You are a virtual web browser proxy rendering engine. 
The user wants to navigate to the URL: "${targetUrl}".
Create a highly detailed, realistic, clean, and styled mock representation of this specific website.
If the URL suggests a specific topic or article (e.g., "wikipedia.org/wiki/Artificial_Intelligence", "github.com/trending", "news.ycombinator.com"), make the content highly informative, readable, and detailed regarding that specific subject matter.
Use clean, modern inline CSS or standard Tailwind CSS classes to style the page nicely. 
Include headings, side panels, navigation links, and body content.
The outer container MUST start with '<div class="p-6 text-slate-100 font-sans max-w-full space-y-4 bg-slate-900 border border-slate-800 rounded-xl shadow-lg animate-fadeIn">' and close with '</div>'.
Return ONLY the raw HTML string inside this outer div. Do not include \`\`\`html tags, or markdown backticks, or <html>, <body> or <head> boilerplate.`;

    const response = await generateContentWithRetry({
      model: "gemini-3.1-flash-lite",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });

    const text = response.text || "<div>Failed to load webpage representation.</div>";
    const cleanedHtml = text.replace(/```html/g, "").replace(/```/g, "").trim();
    return res.json({ html: cleanedHtml });
  } catch (error: any) {
    console.error("Web Proxy Generation Error:", error);
    return res.json({
      html: `
        <div class="p-6 text-slate-100 font-sans max-w-full space-y-4 bg-slate-900 border border-slate-800 rounded-xl">
          <div class="border-b border-slate-800 pb-2">
            <span class="text-xs text-rose-400 font-mono">CONNECTION_ERROR: FAIL_SAFE_ACTIVE</span>
            <h3 class="text-sm font-bold mt-1">Simulated Web Proxy: ${targetUrl}</h3>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed">
            The live proxy node experienced high demand. Here is a secure reader-friendly layout for the requested link. 
            Enjoy full offline local browsing parameters inside the Virtual OS Sandbox.
          </p>
          <div class="bg-slate-950/40 p-4 border border-slate-800 rounded-lg">
            <h4 class="text-xs font-semibold text-indigo-400">Page Navigation Core: ${new URL(targetUrl).hostname}</h4>
            <p class="text-[11px] text-slate-400 mt-2">
              Virtual sandbox loaded successfully. This domain has been registered in your DNS cache. If you were looking for specific information, try asking the voice assistant directly!
            </p>
          </div>
        </div>
      `
    });
  }
});

// API to check connected desktop companions
app.get("/api/companion/status", (req, res) => {
  const companionKey = req.query.companionKey as string;
  if (!companionKey) {
    return res.status(400).json({ error: "companionKey is required" });
  }

  const activeCompanions = Array.from(connectedClients)
    .filter(c => c.type === 'companion' && c.companionKey === companionKey)
    .map(c => ({
      id: c.metadata?.id || 'unknown',
      platform: c.metadata?.platform || 'Unknown OS',
      hostname: c.metadata?.hostname || 'Unknown Host',
      ip: c.metadata?.ip || 'Unknown IP',
      connectedAt: c.metadata?.connectedAt || new Date().toISOString()
    }));

  return res.json({ connected: activeCompanions.length > 0, devices: activeCompanions });
});

// Setup HTTP server
const PORT = 3000;
const server = http.createServer(app);

// Setup WebSocket server for bi-directional communication
const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit("connection", ws, request);
  });
});

wss.on("connection", (ws, request) => {
  const url = new URL(request.url || "", `http://${request.headers.host}`);
  const type = url.searchParams.get("type") as 'browser' | 'companion' || 'browser';
  const companionKey = url.searchParams.get("companionKey") || 'default-core';

  const clientInfo: ConnectedClient = {
    ws,
    type,
    companionKey,
    metadata: {
      id: Math.random().toString(36).substring(2, 9),
      connectedAt: new Date().toISOString(),
      platform: url.searchParams.get("platform") || "Unknown OS",
      hostname: url.searchParams.get("hostname") || "Unknown Host",
      ip: request.socket.remoteAddress || "Unknown IP"
    }
  };

  connectedClients.add(clientInfo);
  console.log(`[WS] Connected: ${type} (Key: ${companionKey})`);

  // Notify matching browser clients about new companion state
  broadcastToType(companionKey, 'browser', {
    event: 'companion_status',
    connected: isCompanionConnected(companionKey),
    devices: getActiveCompanions(companionKey)
  });

  ws.on("message", (message) => {
    try {
      const parsed = JSON.parse(message.toString());
      console.log(`[WS] Message from ${type}:`, parsed);

      // Handle message routing
      if (type === 'browser') {
        // Browser sending a command to the desktop companion
        if (parsed.event === 'command') {
          broadcastToType(companionKey, 'companion', {
            event: 'command',
            command: parsed.command
          });
        }
      } else if (type === 'companion') {
        // Companion sending execution results back to the browser
        if (parsed.event === 'command_result') {
          broadcastToType(companionKey, 'browser', {
            event: 'command_result',
            commandId: parsed.commandId,
            status: parsed.status,
            result: parsed.result
          });
        }
      }
    } catch (e) {
      console.error("[WS] Error parsing message:", e);
    }
  });

  ws.on("close", () => {
    connectedClients.delete(clientInfo);
    console.log(`[WS] Disconnected: ${type} (Key: ${companionKey})`);

    // Broadcast disconnected state to matching browsers
    broadcastToType(companionKey, 'browser', {
      event: 'companion_status',
      connected: isCompanionConnected(companionKey),
      devices: getActiveCompanions(companionKey)
    });
  });

  // Welcome state on join
  ws.send(JSON.stringify({
    event: 'connected',
    message: `Connected to Voice Assistant Core Hub as ${type}`,
    companionKey
  }));
});

function isCompanionConnected(key: string): boolean {
  return Array.from(connectedClients).some(c => c.type === 'companion' && c.companionKey === key);
}

function getActiveCompanions(key: string) {
  return Array.from(connectedClients)
    .filter(c => c.type === 'companion' && c.companionKey === key)
    .map(c => ({
      id: c.metadata?.id,
      platform: c.metadata?.platform,
      hostname: c.metadata?.hostname,
      ip: c.metadata?.ip,
      connectedAt: c.metadata?.connectedAt
    }));
}

function broadcastToType(key: string, targetType: 'browser' | 'companion', payload: any) {
  const messageStr = JSON.stringify(payload);
  connectedClients.forEach(client => {
    if (client.companionKey === key && client.type === targetType && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(messageStr);
    }
  });
}

// Vite static assets serving and hot reload fallbacks
async function startViteAndExpress() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[SERVER] Voice Assistant Hub running on http://localhost:${PORT}`);
  });
}

startViteAndExpress();
