import { useCallback, useEffect, useRef, useState } from "react";
import { LiveKitRoom, RoomAudioRenderer, StartAudio, useRoomContext } from "@livekit/components-react";
import { ParticipantKind, RoomEvent } from "livekit-client";
import { LoaderCircle, Mic, MicOff, Phone, PhoneOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import VoiceAssistantOrb from "./VoiceAssistantOrb.jsx";
import { getLiveKitToken } from "../service/voice.service.js";

const STATUS_TEXT = {
  idle: "Ready when you are",
  thinking: "Connecting to Lynx…",
  listening: "Listening · speak naturally",
  speaking: "Lynx is speaking",
};

function ConnectedVoiceRoom({ onConnected, onDisconnected, onError, onStatus, onEndCall, status, isMuted, setIsMuted }) {
  const room = useRoomContext();
  const micStartRef = useRef(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const handleConnected = async () => {
      if (micStartRef.current) return;
      micStartRef.current = true;
      try {
        await room.localParticipant.setMicrophoneEnabled(true);
        if (!cancelled) {
          setReady(true);
          onConnected();
        }
      } catch (error) {
        micStartRef.current = false;
        if (!cancelled) onError(error);
      }
    };
    const updateSpeakers = (speakers) => {
      const agentSpeaking = speakers.some((participant) =>
        participant !== room.localParticipant && participant.isSpeaking
      );
      onStatus(agentSpeaking ? "speaking" : "listening");
    };
    const handleDisconnected = () => {
      setReady(false);
      onDisconnected();
    };
    const handleParticipantDisconnected = (participant) => {
      if (participant.kind === ParticipantKind.AGENT) onEndCall();
    };

    room.on(RoomEvent.Connected, handleConnected);
    room.on(RoomEvent.ActiveSpeakersChanged, updateSpeakers);
    room.on(RoomEvent.Disconnected, handleDisconnected);
    room.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
    if (room.state === "connected") void handleConnected();
    return () => {
      cancelled = true;
      room.off(RoomEvent.Connected, handleConnected);
      room.off(RoomEvent.ActiveSpeakersChanged, updateSpeakers);
      room.off(RoomEvent.Disconnected, handleDisconnected);
      room.off(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
    };
  }, [room, onConnected, onDisconnected, onError, onStatus, onEndCall]);

  const toggleMicrophone = async () => {
    try {
      const nextMuted = room.localParticipant.isMicrophoneEnabled;
      await room.localParticipant.setMicrophoneEnabled(!nextMuted);
      setIsMuted(nextMuted);
    } catch (error) {
      onError(error);
    }
  };

  return (
    <>
      <RoomAudioRenderer />
      {ready && (
        <section className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/10 bg-[#10131b]/75 px-2.5 py-2 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <StartAudio
            label="Enable speaker"
            className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/15"
          />
          <button
            type="button"
            onClick={toggleMicrophone}
            aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
            title={isMuted ? "Unmute microphone" : "Mute microphone"}
            className={`grid h-11 w-11 place-items-center rounded-full border border-white/10 transition ${isMuted ? "bg-amber-400/15 text-amber-100" : "bg-white/5 text-white hover:bg-white/10"}`}
          >
            {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          <button
            type="button"
            onClick={onEndCall}
            aria-label="End voice call"
            title="End call"
            className="grid h-14 w-14 place-items-center rounded-full bg-red-500 text-white transition hover:bg-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200/70"
          >
            <PhoneOff size={21} />
          </button>
        </section>
      )}
      {!ready && status === "thinking" && (
        <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#10131b]/85 px-4 py-2.5 text-sm text-white/80 shadow-xl backdrop-blur-xl">
          <LoaderCircle size={16} className="animate-spin" />
          Connecting microphone…
        </div>
      )}
    </>
  );
}

export default function VoiceAssistantPreview({ overlay = false, onClose }) {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState(null);
  const [status, setStatus] = useState("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState("");
  const autoStarted = useRef(false);

  useEffect(() => {
    if (!overlay) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [overlay, onClose]);

  const connect = useCallback(async () => {
    if (credentials || status === "thinking") return;
    setError("");
    setStatus("thinking");
    try {
      const { serverUrl, token } = await getLiveKitToken();
      if (!serverUrl || !token) throw new Error("LiveKit did not return a connection token.");
      setCredentials({ serverUrl, token });
    } catch (connectionError) {
      setStatus("idle");
      setError(connectionError?.response?.data?.message || connectionError?.message || "Unable to connect to Lynx voice.");
      console.error("Unable to connect to the LiveKit voice assistant:", connectionError);
    }
  }, [credentials, status]);

  useEffect(() => {
    if (autoStarted.current) return;
    autoStarted.current = true;
    void connect();
  }, [connect]);

  const handleConnected = useCallback(() => {
    setIsMuted(false);
    setStatus("listening");
  }, []);
  const handleDisconnected = useCallback(() => {
    setCredentials(null);
    setIsMuted(false);
    setStatus("idle");
  }, []);
  const handleRoomError = useCallback((connectionError) => {
    setError(connectionError?.message || "LiveKit audio connection failed.");
    setCredentials(null);
    setStatus("idle");
    console.error("LiveKit room error:", connectionError);
  }, []);
  const close = () => {
    setCredentials(null);
    setIsMuted(false);
    setStatus("idle");
    if (overlay) onClose?.();
    else navigate("/");
  };

  const isReady = status === "listening" || status === "speaking";

  return (
    <main
      role={overlay ? "dialog" : undefined}
      aria-modal={overlay ? "true" : undefined}
      aria-label={overlay ? "Lynx voice assistant" : undefined}
      className={`${overlay ? "fixed inset-0 z-[100] bg-transparent" : "relative min-h-screen bg-[#030811]"} grid place-items-center overflow-hidden`}
    >
      {credentials && (
        <LiveKitRoom
          serverUrl={credentials.serverUrl}
          token={credentials.token}
          connect
          audio={false}
          video={false}
          options={{ adaptiveStream: true, dynacast: true }}
          onError={handleRoomError}
          onMediaDeviceFailure={(failure, kind) => handleRoomError(new Error(`${kind || "Audio"} device error${failure ? `: ${failure}` : "."}`))}
          className="contents"
        >
          <ConnectedVoiceRoom
            onConnected={handleConnected}
            onDisconnected={handleDisconnected}
            onError={handleRoomError}
            onStatus={setStatus}
            onEndCall={close}
            status={status}
            isMuted={isMuted}
            setIsMuted={setIsMuted}
          />
        </LiveKitRoom>
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-transparent" />

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <VoiceAssistantOrb status={status} size="min(88vw, 56vh, 620px)" showStatus={false} />
      </div>

      <section
        className="absolute left-1/2 z-10 flex w-[min(92vw,34rem)] -translate-x-1/2 flex-col items-center gap-3 text-center"
        style={{ top: "calc(50% + min(18vh, 28vw, 190px))" }}
      >
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#10131b]/60 px-3 py-1.5 text-xs text-white/75 backdrop-blur-lg">
          <span className={`h-1.5 w-1.5 rounded-full ${isReady ? "bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.75)]" : status === "thinking" ? "animate-pulse bg-sky-300" : "bg-white/35"}`} />
          {status === "speaking" ? "Lynx is speaking" : STATUS_TEXT[status]}
        </div>
        {error && <p role="alert" className="max-w-full rounded-xl border border-red-300/10 bg-red-950/30 px-3 py-2 text-sm text-red-200">{error}</p>}
        {!credentials && status === "idle" && (
          <button
            type="button"
            onClick={connect}
            className="mt-1 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <Phone size={15} />
            {error ? "Try connecting again" : "Connect to Lynx"}
          </button>
        )}
      </section>
    </main>
  );
}
