import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import VoiceAssistantOrb from "./VoiceAssistantOrb.jsx";

const SYSTEM_CHECK_END_SECONDS = 2.4;

export default function VoiceAssistantPreview({ overlay = false, onClose }) {
  const videoRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const gainRef = useRef(null);
  const frameRef = useRef(null);
  const levelRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("idle");

  useEffect(() => () => {
    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    videoRef.current?.pause();
    audioContextRef.current?.close();
  }, []);

  useEffect(() => {
    if (!overlay) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [overlay, onClose]);

  const startLevelTracking = () => {
    const analyser = analyserRef.current;
    if (!analyser) return;

    const bins = new Uint8Array(analyser.frequencyBinCount);
    let previousBass = 0;
    let bassFloor = 0.06;
    let beatPulse = 0;
    let beatTarget = 0;
    let lastBeatTime = -Infinity;
    let smoothedLevel = 0;
    let lastFrameTime = 0;
    let introMuted = null;
    const track = (now) => {
      const elapsed = lastFrameTime ? Math.min(now - lastFrameTime, 80) : 16;
      lastFrameTime = now;
      const video = videoRef.current;
      const shouldMuteIntro = video && video.currentTime < SYSTEM_CHECK_END_SECONDS;
      if (gainRef.current && shouldMuteIntro !== introMuted) {
        const audioContext = audioContextRef.current;
        gainRef.current.gain.cancelScheduledValues(audioContext.currentTime);
        gainRef.current.gain.setTargetAtTime(shouldMuteIntro ? 0 : 1, audioContext.currentTime, 0.045);
        introMuted = shouldMuteIntro;
      }

      analyser.getByteFrequencyData(bins);
      let total = 0;
      for (const value of bins) total += value;
      const target = total / bins.length / 255;
      const bassCount = Math.min(6, bins.length);
      let bassTotal = 0;
      for (let index = 0; index < bassCount; index += 1) bassTotal += bins[index];
      const bass = bassTotal / bassCount / 255;

      if (
        now - lastBeatTime > 180 &&
        bass > 0.075 &&
        bass > bassFloor * 1.28 &&
        bass - previousBass > 0.025
      ) {
        beatTarget = Math.min(1, 0.48 + bass * 0.9);
        lastBeatTime = now;
      }
      beatTarget *= Math.exp(-elapsed / 430);
      beatPulse += (beatTarget - beatPulse) * (1 - Math.exp(-elapsed / 75));
      bassFloor += (bass - bassFloor) * 0.025;
      previousBass = bass;
      const levelSmoothing = 1 - Math.exp(-elapsed / 190);
      smoothedLevel += (target - smoothedLevel) * levelSmoothing;
      const desiredLevel = Math.min(1, Math.max(smoothedLevel * 1.3, beatPulse * 0.78));
      const motionSmoothing = 1 - Math.exp(-elapsed / 180);
      levelRef.current += (desiredLevel - levelRef.current) * motionSmoothing;
      frameRef.current = window.requestAnimationFrame(track);
    };
    frameRef.current = window.requestAnimationFrame(track);
  };

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (!video.paused) {
      video.pause();
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
      levelRef.current = 0;
      setIsPlaying(false);
      setStatus("idle");
      return;
    }

    try {
      if (!audioContextRef.current) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) throw new Error("Web Audio is not supported in this browser.");
        const audioContext = new AudioContextClass();
        const source = audioContext.createMediaElementSource(video);
        const gain = audioContext.createGain();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        gain.gain.value = video.currentTime < SYSTEM_CHECK_END_SECONDS ? 0 : 1;
        source.connect(gain);
        gain.connect(analyser);
        analyser.connect(audioContext.destination);
        audioContextRef.current = audioContext;
        gainRef.current = gain;
        analyserRef.current = analyser;
      }

      await audioContextRef.current.resume();
      if (video.ended) video.currentTime = 0;
      if (gainRef.current) {
        gainRef.current.gain.value = video.currentTime < SYSTEM_CHECK_END_SECONDS ? 0 : 1;
      }
      await video.play();
      setIsPlaying(true);
      setStatus("speaking");
      startLevelTracking();
    } catch (error) {
      console.error("Unable to play the voice preview:", error);
      setIsPlaying(false);
      setStatus("idle");
    }
  };

  const handleEnded = () => {
    if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    levelRef.current = 0;
    setIsPlaying(false);
    setStatus("idle");
  };

  return (
    <main
      role={overlay ? "dialog" : undefined}
      aria-modal={overlay ? "true" : undefined}
      aria-label={overlay ? "Lynx voice assistant" : undefined}
      className={`${overlay ? "fixed inset-0 z-[100] bg-transparent" : "relative min-h-screen bg-[#030811]"} grid place-items-center overflow-hidden`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(19,73,116,0.28),transparent_48%),radial-gradient(ellipse_at_50%_55%,rgba(50,35,101,0.16),transparent_65%)]" />
      <video
        ref={videoRef}
        src="/voice-assistant-reference.mp4"
        preload="auto"
        onEnded={handleEnded}
        className="hidden"
      />
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={isPlaying ? "Pause voice assistant audio" : "Play voice assistant audio"}
        className="absolute left-1/2 top-[46%] z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/60"
      >
        <VoiceAssistantOrb
          status={status}
          levelRef={levelRef}
          size="min(136vw, 124vh, 1400px)"
          showStatus={false}
          className="pointer-events-none"
        />
      </button>
      {overlay && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close voice assistant"
          className="absolute right-4 top-4 z-20 rounded-full border border-white/15 bg-black/35 p-2.5 text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/60"
        >
          <X size={20} />
        </button>
      )}
    </main>
  );
}
