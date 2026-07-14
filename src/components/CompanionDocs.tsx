import { useState } from 'react';
import { Copy, Check, Terminal, ExternalLink, ShieldCheck, Cpu, HelpCircle, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';

interface CompanionDocsProps {
  companionKey: string;
  connectedDevices: any[];
}

export default function CompanionDocs({ companionKey, connectedDevices }: CompanionDocsProps) {
  const [copied, setCopied] = useState(false);
  const [showAdbGuide, setShowAdbGuide] = useState(false);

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
import threading

def check_adb_devices():
    try:
        res = subprocess.run(["adb", "devices"], capture_output=True, text=True)
        lines = res.stdout.strip().split("\\n")[1:]
        devices = []
        for line in lines:
            if line.strip():
                parts = line.split()
                if len(parts) >= 2:
                    devices.append({"id": parts[0], "status": parts[1]})
        return devices
    except Exception:
        return []

def send_adb_status(ws):
    devices = check_adb_devices()
    payload = {
        "event": "adb_status",
        "devices": devices,
        "connected": len(devices) > 0
    }
    try:
        ws.send(json.dumps(payload))
    except Exception:
        pass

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
                    
                elif action == "open_mobile_link":
                    result_str = "Opened Mobile Link screen"
                    
                elif action == "mobile_connect":
                    ip = params.get("ip", "").strip()
                    if ip == "disconnect" or ip == "disconnecting":
                        print("[*] Disconnecting active ADB links...")
                        subprocess.run(["adb", "disconnect"])
                        result_str = "Disconnected all active ADB remote and local links."
                    elif not ip:
                        devices = check_adb_devices()
                        if devices:
                            result_str = f"ADB auto-paired: Active local device '{devices[0]['id']}' is already coupled."
                        else:
                            result_str = "No local ADB devices detected. Please plug in a phone or specify a Wireless IP."
                            status = "failed"
                    else:
                        print(f"[*] Dispatching Wireless ADB pairing connection to IP: {ip}...")
                        subprocess.run(["adb", "disconnect"])
                        res = subprocess.run(["adb", "connect", f"{ip}:5555"], capture_output=True, text=True)
                        result_str = f"ADB remote connection: {res.stdout.strip() if res.stdout else 'Connected'}"
                    
                elif action == "mobile_send_sms":
                    target = params.get("target") or params.get("to") or "Sarah Jenkins"
                    body = params.get("body") or params.get("message") or "Cipher automated transmission"
                    print(f"[*] Remotely dispatching SMS to target: {target}")
                    cmd = ["adb", "shell", "am", "start", "-a", "android.intent.action.SENDTO", "-d", f"sms:{target}", "--es", "sms_body", body, "--ez", "exit_on_sent", "true"]
                    subprocess.run(cmd)
                    time.sleep(1.5)
                    # Keyboard events via ADB shell input
                    subprocess.run(["adb", "shell", "input", "keyevent", "22"]) # Right
                    subprocess.run(["adb", "shell", "input", "keyevent", "66"]) # Enter / Send
                    result_str = f"Dispatched SMS body to {target} via connected ADB handset"
                    
                elif action == "mobile_trigger_app" or action == "mobile_open_app":
                    app_name = (params.get("appName") or params.get("app") or "home").lower()
                    print(f"[*] Triggering target mobile package layout: {app_name}")
                    packages = {
                        "youtube": "com.google.android.youtube",
                        "chrome": "com.android.chrome",
                        "whatsapp": "com.whatsapp",
                        "instagram": "com.instagram.android",
                        "maps": "com.google.android.apps.maps",
                        "spotify": "com.spotify.music"
                    }
                    if app_name == "settings":
                        subprocess.run(["adb", "shell", "am", "start", "-a", "android.settings.SETTINGS"])
                        result_str = "Remotely loaded Settings configuration window"
                    elif app_name == "camera":
                        subprocess.run(["adb", "shell", "am", "start", "-a", "android.media.action.IMAGE_CAPTURE"])
                        result_str = "Remotely initialized Camera sensor viewfinder"
                    elif app_name == "maps" or app_name == "gps":
                        subprocess.run(["adb", "shell", "am", "start", "-a", "android.intent.action.VIEW", "geo:37.7749,-122.4194"])
                        result_str = "Remotely loaded GPS coordinates on active viewport"
                    elif app_name == "sms" or app_name == "messages":
                        subprocess.run(["adb", "shell", "am", "start", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.APP_MESSAGING"])
                        result_str = "Remotely displayed active SMS thread list"
                    elif app_name in packages:
                        pkg = packages[app_name]
                        subprocess.run(["adb", "shell", "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"])
                        result_str = f"Launched {app_name.capitalize()} app on physical phone"
                    else:
                        # Fallback direct package launch or monkey
                        subprocess.run(["adb", "shell", "monkey", "-p", app_name, "-c", "android.intent.category.LAUNCHER", "1"])
                        result_str = f"Dispatched monkey intent launch parameter for {app_name}"

                elif action == "mobile_scroll":
                    direction = params.get("direction", "down").lower()
                    amount = int(params.get("amount", 1))
                    print(f"[*] Executing mobile scroll gesture: {direction} (times={amount})")
                    for _ in range(amount):
                        if direction == "down":
                            subprocess.run(["adb", "shell", "input", "swipe", "500", "1400", "500", "500", "300"])
                        elif direction == "up":
                            subprocess.run(["adb", "shell", "input", "swipe", "500", "500", "500", "1400", "300"])
                        elif direction == "left":
                            subprocess.run(["adb", "shell", "input", "swipe", "200", "1000", "800", "1000", "300"])
                        elif direction == "right":
                            subprocess.run(["adb", "shell", "input", "swipe", "800", "1000", "200", "1000", "300"])
                        time.sleep(0.4)
                    result_str = f"Scrolled physical handset screen {direction} {amount} time(s)"

                elif action == "mobile_keyevent":
                    key = str(params.get("key", "home")).lower()
                    key_codes = {
                        "back": "4",
                        "home": "3",
                        "recents": "187",
                        "app_switch": "187",
                        "power": "26",
                        "volume_up": "24",
                        "volume_down": "25",
                        "enter": "66"
                    }
                    code = key_codes.get(key, key)
                    print(f"[*] Dispatching hardware keyevent: {key} (code={code})")
                    subprocess.run(["adb", "shell", "input", "keyevent", code])
                    result_str = f"Transmitted hardware button click event: {key.upper()}"

                elif action == "mobile_type_text":
                    text = params.get("text", "")
                    print(f"[*] Remotely typing text: {text}")
                    # ADB space character escape is '%s'
                    escaped_text = text.replace(" ", "%s")
                    subprocess.run(["adb", "shell", "input", "text", escaped_text])
                    result_str = f"Injected typed keystroke buffer successfully"

                elif action == "mobile_tap":
                    x = params.get("x", 500)
                    y = params.get("y", 1000)
                    print(f"[*] Remotely tapping screen coordinates: {x}, {y}")
                    subprocess.run(["adb", "shell", "input", "tap", str(x), str(y)])
                    result_str = f"Simulated finger tap gesture at coordinates: {x}, {y}"

                elif action == "mobile_vibrate":
                    duration = int(params.get("duration", 350))
                    print(f"[*] Remotely pulsing physical haptic motor: {duration}ms")
                    subprocess.run(["adb", "shell", "cmd", "vibrator", "vibrate", str(duration)])
                    result_str = f"Triggered physical device haptic vibration pattern for {duration}ms"
                    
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
            # Immediately refresh ADB status after executing an ADB command
            send_adb_status(ws)
            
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
    send_adb_status(ws)
    # Start polling thread
    def poll_adb_status():
        while True:
            try:
                time.sleep(5)
                send_adb_status(ws)
            except Exception:
                break
    t = threading.Thread(target=poll_adb_status, daemon=True)
    t.start()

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

      {/* Real Phone ADB Wireless Debugging Guide */}
      <div className="mt-6 border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/40">
        <button
          onClick={() => setShowAdbGuide(!showAdbGuide)}
          className="w-full px-4 py-3 bg-slate-900/60 hover:bg-slate-900/80 flex items-center justify-between text-slate-200 transition-colors text-xs font-mono font-bold cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-teal-400" />
            REAL PHONE ADB CONNECTIVITY GUIDE
          </span>
          {showAdbGuide ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {showAdbGuide && (
          <div className="p-4 border-t border-slate-800 text-slate-300 space-y-4 font-sans text-xs text-left leading-relaxed bg-slate-950/80">
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-3 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-rose-300 text-[11px] uppercase tracking-wider font-mono">Solving "Connection Refused"</h5>
                <p className="text-[11px] text-rose-300/80 mt-1">
                  This error happens because your phone is not yet listening for wireless ADB connections on that network port. Follow one of the methods below to activate the listener.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h5 className="font-bold text-slate-200 font-mono text-[11px] uppercase tracking-wider text-teal-400">Method A: Wireless Debugging (No Cable, Android 11+)</h5>
              <ol className="list-decimal list-inside space-y-1.5 pl-1 text-[11px] text-slate-300">
                <li>Make sure your phone and PC are on the <span className="text-slate-100 font-medium">exact same Wi-Fi network</span>.</li>
                <li>On your phone, go to <span className="text-slate-100 font-medium">Settings</span> &gt; <span className="text-slate-100 font-medium">Developer Options</span>.</li>
                <li>Find and enable <span className="text-slate-100 font-medium">Wireless Debugging</span>.</li>
                <li>Tap directly on the <span className="text-teal-400 font-medium font-mono">"Wireless Debugging"</span> text to open its configuration.</li>
                <li>Look for the <span className="text-slate-100 font-medium">"IP address &amp; Port"</span> field (e.g. <code className="bg-slate-900 px-1 py-0.5 rounded text-teal-300 font-mono">192.168.1.188:39845</code>). <br />
                  <span className="text-slate-400 text-[10px] mt-0.5 block">⚠️ Notice the port number! It is randomly generated and NOT <code className="bg-slate-900 px-1 rounded text-teal-300">5555</code>.</span>
                </li>
                <li>In your PC terminal, run using that specific port:
                  <pre className="mt-1 bg-slate-900 p-2 rounded text-teal-400 font-mono text-[10px] overflow-x-auto select-all">adb connect &lt;YOUR_PHONE_IP&gt;:&lt;SPECIFIC_PORT&gt;</pre>
                  <span className="text-slate-400 text-[10px] mt-0.5 block">e.g. <code className="bg-slate-900 px-1 py-0.5 rounded text-teal-300 font-mono">adb connect 192.168.1.188:39845</code></span>
                </li>
              </ol>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-800/60">
              <h5 className="font-bold text-slate-200 font-mono text-[11px] uppercase tracking-wider text-teal-400">Method B: Classic USB Handshake (Any Android version)</h5>
              <ol className="list-decimal list-inside space-y-1.5 pl-1 text-[11px] text-slate-300">
                <li>Plug your physical phone into your PC via a <span className="text-slate-100 font-medium">USB cable</span>.</li>
                <li>Ensure <span className="text-slate-100 font-medium">USB Debugging</span> is enabled in your developer options.</li>
                <li>Open your command prompt on your PC and run:
                  <pre className="mt-1 bg-slate-900 p-2 rounded text-teal-400 font-mono text-[10px] overflow-x-auto">adb devices</pre>
                  <span className="text-slate-400 text-[10px] mt-0.5 block">*(Make sure your device is listed. If unauthorized, authorize it on your phone screen)*</span>
                </li>
                <li>Activate TCP/IP listener mode by typing:
                  <pre className="mt-1 bg-slate-900 p-2 rounded text-teal-400 font-mono text-[10px] overflow-x-auto">adb tcpip 5555</pre>
                </li>
                <li><span className="text-rose-400 font-medium">Unplug the USB cable</span> from your PC/phone!</li>
                <li>Connect wirelessly over Wi-Fi now:
                  <pre className="mt-1 bg-slate-900 p-2 rounded text-teal-400 font-mono text-[10px] overflow-x-auto select-all">adb connect &lt;YOUR_PHONE_IP&gt;:5555</pre>
                </li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
