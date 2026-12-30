import { useEffect, useRef } from "react";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const PARTICLE_COUNT = 1050;
const STATUS_LABELS = {
  idle: "Ready when you are",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * An original, animated particle orb for a voice assistant.
 * `audioLevel` can be wired to a microphone or playback analyser (0 to 1).
 */
export default function VoiceAssistantOrb({
  status = "idle",
  audioLevel = null,
  levelRef = null,
  size = 360,
  className = "",
  showStatus = true,
}) {
  const canvasRef = useRef(null);
  const statusRef = useRef(status);
  const audioLevelRef = useRef(audioLevel);

  useEffect(() => { statusRef.current = status; }, [status]);
  useEffect(() => { audioLevelRef.current = audioLevel; }, [audioLevel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    const points = Array.from({ length: PARTICLE_COUNT }, (_, index) => {
      const y = 1 - (index / (PARTICLE_COUNT - 1)) * 2;
      const ringRadius = Math.sqrt(1 - y * y);
      const theta = GOLDEN_ANGLE * index;
      return {
        x: Math.cos(theta) * ringRadius,
        y,
        z: Math.sin(theta) * ringRadius,
        theta,
        seed: (index * 0.61803398875) % 1,
      };
    });

    let frameId;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const draw = (now) => {
      const mode = statusRef.current;
      const suppliedLevel = levelRef?.current ?? audioLevelRef.current;
      const hasAudioInput = typeof suppliedLevel === "number" && Number.isFinite(suppliedLevel);
      const audio = hasAudioInput ? clamp(suppliedLevel, 0, 1) : 0;
      const modeEnergy = mode === "speaking" ? 0.22 : mode === "listening" ? 0.16 : mode === "thinking" ? 0.11 : 0.045;
      const time = now * (mode === "thinking" ? 0.00115 : 0.0007);
      const active = mode === "listening" || mode === "speaking";
      const syntheticBeat = (Math.sin(time * 3.1) + Math.sin(time * 1.85 + 1.4) + 2) / 4;
      const drive = hasAudioInput ? audio : active ? 0.08 + syntheticBeat * 0.48 : 0.035;
      const energy = modeEnergy + drive * 0.42;
      const centerX = width / 2;
      const centerY = height * 0.47;
      const radius = Math.min(width, height) * (0.32 + drive * 0.055);

      context.clearRect(0, 0, width, height);

      const glowRadius = radius * (1.25 + energy * 0.5);
      const glow = context.createRadialGradient(centerX, centerY, radius * 0.06, centerX, centerY, glowRadius);
      glow.addColorStop(0, `rgba(232, 190, 104, ${0.12 + energy * 0.22})`);
      glow.addColorStop(0.48, `rgba(255, 245, 218, ${0.055 + energy * 0.07})`);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      const core = context.createRadialGradient(
        centerX - radius * 0.2,
        centerY - radius * 0.25,
        radius * 0.04,
        centerX,
        centerY,
        radius * 1.05,
      );
      core.addColorStop(0, "rgba(28, 27, 25, 0.68)");
      core.addColorStop(0.62, "rgba(10, 10, 11, 0.56)");
      core.addColorStop(1, "rgba(0, 0, 0, 0.02)");
      context.beginPath();
      context.fillStyle = core;
      context.arc(centerX, centerY, radius * 1.05, 0, Math.PI * 2);
      context.fill();

      const rotation = time * 0.42;
      const projected = points.map((point) => {
        const waveA = Math.sin(point.theta * 2.7 + time * 2.1 + point.y * 4.5);
        const waveB = Math.cos(point.x * 5.2 - time * 1.35 + point.z * 2.8);
        const waveC = Math.sin(point.z * 4.1 + point.y * 3.2 - time * 0.9);
        const turbulence = waveA * 0.5 + waveB * 0.3 + waveC * 0.2;
        const breathing = 1 + turbulence * (0.1 + drive * 0.56)
          + Math.sin(time * 1.5 + point.seed * 5) * (0.018 + drive * 0.075);
        const depthLayer = 0.62 + point.seed * 0.38;
        const px = point.x * breathing * depthLayer;
        const py = point.y * breathing * depthLayer;
        const pz = point.z * breathing * depthLayer;
        const rotatedX = px * Math.cos(rotation) - pz * Math.sin(rotation);
        const rotatedZ = px * Math.sin(rotation) + pz * Math.cos(rotation);
        const perspective = 1 / (1.75 - rotatedZ * 0.38);
        return {
          x: centerX + rotatedX * radius * perspective,
          y: centerY + py * radius * perspective,
          z: rotatedZ,
          seed: point.seed,
        };
      });

      projected.sort((a, b) => a.z - b.z);
      for (const point of projected) {
        const depth = (point.z + 1) / 2;
        const flicker = 0.72 + 0.28 * Math.sin(time * 3 + point.seed * 20);
        const alpha = (0.22 + depth * 0.68) * flicker;
        const isGold = point.seed < 0.68;
        const hue = isGold ? 43 : 45;
        const pointRadius = 0.55 + depth * 1.25 + point.seed * 0.35;
        context.beginPath();
        context.fillStyle = isGold
          ? `hsla(${hue}, 82%, ${66 + depth * 14}%, ${alpha})`
          : `hsla(${hue}, 18%, ${84 + depth * 10}%, ${alpha})`;
        context.shadowBlur = depth > 0.62 ? 7 : 0;
        context.shadowColor = isGold
          ? `hsla(${hue}, 96%, 70%, ${alpha})`
          : `rgba(255, 250, 235, ${alpha})`;
        context.arc(point.x, point.y, pointRadius, 0, Math.PI * 2);
        context.fill();
      }
      context.shadowBlur = 0;

      frameId = window.requestAnimationFrame(draw);
    };

    frameId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [levelRef]);

  const label = STATUS_LABELS[status] ?? STATUS_LABELS.idle;

  return (
    <div
      className={`relative isolate grid shrink-0 place-items-center overflow-hidden ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Voice assistant: ${label}`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      {showStatus && (
        <span className="absolute bottom-[13%] rounded-full border border-cyan-200/10 bg-[#07101d]/65 px-3 py-1 text-[10px] font-medium tracking-[0.18em] text-cyan-100/75 backdrop-blur-sm">
          {label.toUpperCase()}
        </span>
      )}
    </div>
  );
}
