import { useEffect, useRef, useState } from 'react';

interface AudioVisualizerProps {
  state: 'idle' | 'listening' | 'speaking';
  audioAnalyser?: AnalyserNode | null;
  speakingVolume?: number; // 0 to 1 fallback for browser TTS lip sync
  lastUserTranscript?: string;
  lastAssistantResponse?: string;
}

export default function AudioVisualizer({ 
  state, 
  audioAnalyser, 
  speakingVolume = 0,
  lastUserTranscript = '',
  lastAssistantResponse = ''
}: AudioVisualizerProps) {
  const [videoSrc, setVideoSrc] = useState<string>('https://i.giphy.com/pVWuLuV1JESZJdebkI.gif');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [audioAmp, setAudioAmp] = useState(0);

  // Guarantee programmatic video playback on load & state updates
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(err => {
        console.log("Auto-play trigger handled:", err.message);
      });
    }
  }, [videoSrc]);

  // Extract real audio frequency data to drive visual glow & scale
  useEffect(() => {
    let animationFrameId: number;
    const frequencyData = new Uint8Array(audioAnalyser ? audioAnalyser.frequencyBinCount : 0);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    const updateWaveform = () => {
      let currentAmp = 0;

      if (audioAnalyser && state !== 'idle') {
        audioAnalyser.getByteFrequencyData(frequencyData);
        let sum = 0;
        const bins = Math.min(frequencyData.length, 32);
        for (let i = 0; i < bins; i++) {
          sum += frequencyData[i];
        }
        currentAmp = sum / bins / 255;
      } else if (state === 'speaking') {
        currentAmp = speakingVolume;
      }

      setAudioAmp(currentAmp);

      // Draw audio waveform overlay at the bottom
      if (canvas && ctx) {
        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = canvas.offsetHeight;
        ctx.clearRect(0, 0, width, height);

        // Render sleek modern glowing equalizer bars
        const barWidth = 4;
        const gap = 2;
        const count = Math.floor(width / (barWidth + gap));
        
        ctx.save();
        ctx.shadowBlur = 6;
        ctx.shadowColor = state === 'listening' ? '#10b981' : (state === 'speaking' ? '#8b5cf6' : '#6366f1');
        ctx.fillStyle = state === 'listening' ? '#10b981' : (state === 'speaking' ? '#8b5cf6' : '#6366f1');

        for (let i = 0; i < count; i++) {
          // Dynamic height based on audio amplitude & wave pattern
          const offset = Math.sin(i * 0.15 + Date.now() * 0.008) * 0.4 + 0.6;
          const heightFactor = currentAmp > 0.02 ? (currentAmp * offset) : (0.05 * offset);
          const barHeight = Math.max(2, heightFactor * height * 0.8);
          const x = i * (barWidth + gap);
          const y = height - barHeight;

          // Round rect bar
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(updateWaveform);
    };

    updateWaveform();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [state, audioAnalyser, speakingVolume]);

  const isVideo = videoSrc.endsWith('.mp4') || videoSrc.endsWith('.webm') || videoSrc.startsWith('blob:') || videoSrc.includes('youtube') || videoSrc.includes('video');

  return (
    <div 
      id="anime-model-container" 
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-800/50 bg-slate-950/80"
    >
      {/* Background Holographic Glow Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.06),transparent_70%)] pointer-events-none" />

      {/* Cybernetic Frame overlay */}
      <div className={`absolute inset-0 border-2 rounded-2xl transition-all duration-500 pointer-events-none ${
        state === 'listening' 
          ? 'border-emerald-500/20 shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]' 
          : state === 'speaking'
            ? 'border-indigo-500/30 shadow-[inset_0_0_25px_rgba(99,102,241,0.15)]'
            : 'border-slate-800/10'
      }`} />

      {/* Core Media Display with Audio-Reactive Scaling and Shadows */}
      <div 
        className="relative w-[190px] h-[190px] rounded-full overflow-hidden border-2 flex items-center justify-center transition-all duration-300 bg-slate-900"
        style={{
          transform: `scale(${1 + audioAmp * 0.12})`,
          borderColor: state === 'listening' ? '#10b981' : (state === 'speaking' ? '#8b5cf6' : '#4f46e5'),
          boxShadow: state === 'listening' 
            ? `0 0 35px rgba(16, 185, 129, ${0.15 + audioAmp * 0.4})` 
            : state === 'speaking'
              ? `0 0 45px rgba(139, 92, 246, ${0.2 + audioAmp * 0.5})`
              : '0 0 25px rgba(79, 70, 229, 0.1)'
        }}
      >
        {isVideo ? (
          <video
            ref={videoRef}
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            onError={() => {
              console.log("Video source load error, falling back to reliable Giphy source");
              setVideoSrc('https://i.giphy.com/pVWuLuV1JESZJdebkI.gif');
            }}
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={videoSrc}
            alt="Companion Avatar"
            className="w-full h-full object-cover animate-pulse-slow"
            referrerPolicy="no-referrer"
          />
        )}

        {/* Decorative inner cyber circle */}
        <div className="absolute inset-0 rounded-full border border-white/5 pointer-events-none" />
      </div>

      {/* Futuristic HUD Telemetry Overlay */}
      <div className="absolute inset-x-4 top-3 pointer-events-none flex justify-between font-mono text-[9px] text-indigo-400/50">
        <div className="flex flex-col gap-0.5 max-w-[170px]">
          <span>COMPANION_CORE_ACTIVE: TRUE</span>
          <span>FPS: 60 / RECURSIVE_LOOP</span>
          {state === 'listening' && lastUserTranscript && (
            <span className="text-emerald-400 font-bold uppercase tracking-wider truncate mt-0.5 max-w-[140px]" title={lastUserTranscript}>
              HEARD: {lastUserTranscript}
            </span>
          )}
          {state === 'speaking' && lastAssistantResponse && (
            <span className="text-indigo-400 font-bold uppercase tracking-wider truncate mt-0.5 max-w-[140px]" title={lastAssistantResponse}>
              SAY: {lastAssistantResponse}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-0.5 text-right">
          <span className={state === 'listening' ? 'text-emerald-400 font-bold' : (state === 'speaking' ? 'text-purple-400 font-bold' : '')}>
            STATUS: {state.toUpperCase()}
          </span>
          <span>LIP_AMP: {audioAmp.toFixed(3)}</span>
        </div>
      </div>

      {/* Sleek Subtitle HUD display under the avatar circle */}
      {(lastUserTranscript || lastAssistantResponse) && (
        <div className="absolute bottom-13 inset-x-4 pointer-events-none flex flex-col items-center">
          <div className={`px-2.5 py-1 rounded-md text-[9px] font-mono border max-w-full backdrop-blur-md transition-all duration-300 shadow-lg ${
            state === 'listening'
              ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-300 shadow-emerald-500/5'
              : state === 'speaking'
                ? 'bg-indigo-950/40 border-indigo-500/20 text-indigo-200 shadow-indigo-500/10'
                : 'bg-slate-900/30 border-slate-800/20 text-slate-400'
          }`}>
            <span className="font-bold opacity-75 mr-1">
              {state === 'listening' ? '🎤 [HEARD]:' : (state === 'speaking' ? '🤖 [REPLY]:' : '💬 [LAST]:')}
            </span>
            <span className="line-clamp-1 break-all">
              {state === 'listening' ? lastUserTranscript : (state === 'speaking' ? lastAssistantResponse : (lastAssistantResponse || lastUserTranscript))}
            </span>
          </div>
        </div>
      )}

      {/* Custom Real-Time Equalizer Waveform overlay at bottom */}
      <div className="absolute inset-x-6 bottom-4 h-8 pointer-events-none">
        <canvas ref={canvasRef} className="w-full h-full opacity-60" />
      </div>
    </div>
  );
}
