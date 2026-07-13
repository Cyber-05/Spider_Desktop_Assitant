import { useState } from 'react';
import { Copy, Check, Terminal, ExternalLink, ShieldCheck, Cpu } from 'lucide-react';

interface CompanionDocsProps {
  companionKey: string;
  connectedDevices: any[];
}

export default function CompanionDocs({ companionKey, connectedDevices }: CompanionDocsProps) {
  const [copied, setCopied] = useState(false);

  const pythonScript = `import os
import sys
import json
import time
import subprocess
import webbrowser

# Auto-install dependencies if missing
def install_dependencies():
    required = ["websocket-client", "pyautogui"]
    missing = []
    for req in required:
        try:
            __import__(req.replace("-", "_"))
        except ImportError:
            missing.append(req)
    if missing:
        print(f"[*] Installing missing dependencies: {', '.join(missing)}...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install"] + missing)
            print("[+] Installation successful!")
        except Exception as e:
            print(f"[-] Dependency installation failed: {e}")
            print("[-] Please run: pip install websocket-client pyautogui")

install_dependencies()

import websocket
import pyautogui

# Get platform
IS_MAC = sys.platform == "darwin"
IS_WIN = sys.platform == "win32"

SERVER_URL = "${typeof window !== 'undefined' ? window.location.origin.replace('http', 'ws') : 'ws://localhost:3000'}"
COMPANION_KEY = "${companionKey}"

print("==================================================")
print("      VOICE ASSISTANT CORE - DESKTOP COMPANION    ")
print("==================================================")
print(f"[*] Hub Server: {SERVER_URL}")
print(f"[*] Pairing Key: {COMPANION_KEY}")
print("[*] Platform detected: " + sys.platform)
print("[*] Safety boundary: Move cursor to ANY CORNER of the screen to abort PyAutoGUI.")
print("--------------------------------------------------")

def on_message(ws, message):
    try:
        data = json.loads(message)
        if data.get("event") == "command":
            cmd = data["command"]
            action = cmd.get("action")
            params = cmd.get("params", {})
            cmd_id = cmd.get("id")
            
            print(f"[+] Received command: {action} with params: {params}")
            result_str = ""
            status = "success"
            
            try:
                if action == "open_chrome":
                    url = params.get("url", "https://google.com")
                    webbrowser.open(url)
                    result_str = f"Opened browser to {url}"
                    
                elif action == "search_web":
                    query = params.get("query", "")
                    url = f"https://www.google.com/search?q={query}"
                    webbrowser.open(url)
                    result_str = f"Searched web for: '{query}'"
                    
                elif action == "search_youtube":
                    query = params.get("query", "")
                    url = f"https://www.youtube.com/results?search_query={query}"
                    webbrowser.open(url)
                    time.sleep(2.0)
                    # Automatically hit enter or select video
                    pyautogui.press('enter')
                    result_str = f"Searched YouTube for: '{query}'"
                    
                elif action == "media_play_pause":
                    # Send media key or spacebar press
                    if IS_MAC:
                        subprocess.run(["osascript", "-e", "tell application \\"System Events\\" to key code 49"]) # Spacebar Mac
                    else:
                        pyautogui.press('space')
                    result_str = "Toggled play/pause"
                    
                elif action == "change_volume":
                    direction = params.get("direction", "up")
                    if IS_MAC:
                        # Mac system volume (0-100 scale, adjust in increments of 10)
                        current_vol_bytes = subprocess.check_output(["osascript", "-e", "output volume of (get volume settings)"])
                        current_vol = int(current_vol_bytes.decode().strip())
                        new_vol = min(100, current_vol + 15) if direction == "up" else max(0, current_vol - 15)
                        subprocess.run(["osascript", "-e", f"set volume output volume {new_vol}"])
                        result_str = f"System volume adjusted to {new_vol}%"
                    else:
                        # Windows system volume presses
                        keys = ['volumeup'] * 5 if direction == "up" else ['volumedown'] * 5
                        for k in keys:
                            pyautogui.press(k)
                        result_str = f"System volume changed {direction}"
                        
                elif action == "scroll":
                    direction = params.get("direction", "down")
                    amount = params.get("amount", 10)
                    # On some systems scroll takes positive/negative
                    scroll_amt = -amount * 40 if direction == "down" else amount * 40
                    pyautogui.scroll(scroll_amt)
                    result_str = f"Scrolled screen {direction}"
                    
                elif action == "play_song":
                    song = params.get("song", "")
                    url = f"https://open.spotify.com/search/{song}"
                    webbrowser.open(url)
                    time.sleep(3.0)
                    # Click center screen or press space to initiate autoplay in typical interfaces
                    pyautogui.press('enter')
                    result_str = f"Loaded Spotify query for: '{song}'"
                    
                else:
                    status = "failed"
                    result_str = f"Command action '{action}' is unrecognised by core companion"
                    
            except Exception as exec_err:
                status = "failed"
                result_str = f"Execution error: {str(exec_err)}"
                print(f"[-] Execution error: {exec_err}")
                
            # Report result back to Browser
            response_payload = {
                "event": "command_result",
                "commandId": cmd_id,
                "status": status,
                "result": result_str
            }
            ws.send(json.dumps(response_payload))
            print(f"[+] Reported result: {result_str}")
            
    except Exception as e:
        print(f"[-] Error parsing WebSocket payload: {e}")

def on_error(ws, error):
    print(f"[-] Connection Error: {error}")

def on_close(ws, close_status_code, close_msg):
    print("[-] Connection Closed. Retrying in 5 seconds...")
    time.sleep(5)
    connect_ws()

def on_open(ws):
    print("[+] Successfully paired with Voice Assistant Hub!")
    print("[+] Waiting for assistant instructions...")

def connect_ws():
    ws_url = f"{SERVER_URL}/live?type=companion&companionKey={COMPANION_KEY}&platform={sys.platform}"
    ws = websocket.WebSocketApp(
        ws_url,
        on_open=on_open,
        on_message=on_message,
        on_error=on_error,
        on_close=on_close
    )
    ws.run_forever()

if __name__ == "__main__":
    try:
        connect_ws()
    except KeyboardInterrupt:
        print("\\n[-] Exiting companion script.")
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(pythonScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="companion-docs-panel" className="bg-slate-900/60 border border-indigo-500/10 rounded-2xl p-6 backdrop-blur-md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-sm">Real Desktop Controller</h3>
            <p className="text-xs text-indigo-300/60 font-mono">BI-DIRECTIONAL WEBSOCKET BRIDGE</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${connectedDevices.length > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
          <span className="text-xs font-mono text-slate-300">
            {connectedDevices.length > 0 ? `${connectedDevices.length} Connected` : 'Disconnected'}
          </span>
        </div>
      </div>

      {connectedDevices.length > 0 ? (
        <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 mb-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-emerald-300">Companion Synced Safely</h4>
              <div className="text-[11px] text-slate-300/80 font-mono">
                {connectedDevices.map((dev, idx) => (
                  <div key={idx} className="flex flex-wrap gap-x-4 border-t border-slate-800/40 pt-1.5 mt-1.5 first:mt-0 first:border-none first:pt-0">
                    <div><span className="text-emerald-400/70">ID:</span> {dev.id}</div>
                    <div><span className="text-emerald-400/70">OS:</span> {dev.platform}</div>
                    <div><span className="text-emerald-400/70">HOST:</span> {dev.hostname}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4 mb-4">
          <h4 className="text-xs font-semibold text-amber-300 mb-1">Local Control Off (Using Browser Sandbox)</h4>
          <p className="text-xs text-slate-300/70 leading-relaxed">
            Assistant commands will execute inside the **Virtual Desktop Simulator** on the side. To link the assistant to your real physical computer, run the lightweight script below.
          </p>
        </div>
      )}

      {/* Instructions */}
      <div className="space-y-3 mb-5">
        <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono">Setup Instructions:</h4>
        <ol className="text-xs text-slate-300/80 space-y-2 list-decimal list-inside pl-1 font-sans leading-relaxed">
          <li>Create a file named <code className="bg-slate-800 px-1.5 py-0.5 rounded font-mono text-indigo-300 text-[11px]">companion.py</code> on your computer.</li>
          <li>Copy the script below and paste it into the file.</li>
          <li>Run <code className="bg-slate-800 px-1.5 py-0.5 rounded font-mono text-indigo-300 text-[11px]">python companion.py</code> in your terminal.</li>
        </ol>
      </div>

      {/* Code Area */}
      <div className="relative border border-slate-800 rounded-xl overflow-hidden bg-slate-950 font-mono">
        <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-slate-900 text-xs text-slate-400">
          <span className="flex items-center gap-1.5 font-mono"><Terminal className="w-3.5 h-3.5" /> companion.py</span>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1 hover:text-slate-100 transition-colors py-1 px-2 rounded hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Script</span>
              </>
            )}
          </button>
        </div>
        <pre className="p-4 text-[11px] text-indigo-300/90 overflow-x-auto max-h-[190px] leading-relaxed">
          {pythonScript}
        </pre>
      </div>

      <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <span>SECURITY PAIRING KEY:</span>
        <code className="bg-indigo-950/40 border border-indigo-500/20 px-2 py-0.5 rounded text-indigo-400 font-semibold">{companionKey}</code>
      </div>
    </div>
  );
}
