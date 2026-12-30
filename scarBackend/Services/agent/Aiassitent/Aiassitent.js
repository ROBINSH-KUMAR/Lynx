import { inference, voice } from "@livekit/agents";

import * as silero from "@livekit/agents-plugin-silero";

import { BackgroundVoiceCancellation } from "@livekit/noise-cancellation-node";

const FAREWELL_ENDING = /^(?:bye(?: bye)?|goodbye|good bye|see you(?: later| soon| next time)?|see ya(?: later)?|talk to you later|catch you later|take care|that's all(?: for now)?|that is all(?: for now)?|i(?:'m| am) done(?: for now)?|i have to go(?: now)?|i gotta go(?: now)?|i need to go(?: now)?|time to go|end (?:the )?call|hang up)$/i;

function isFarewell(transcript = "") {
  const clauses = String(transcript)
    .toLowerCase()
    .replace(/[’]/g, "'")
    .split(/[,.!?;]+/)
    .map((clause) => clause.trim())
    .filter(Boolean);
  const ending = clauses.at(-1) ?? "";
  return (
    FAREWELL_ENDING.test(ending) ||
    /^(?:okay|ok|alright|well|thanks|thank you)\s+(?:bye|goodbye|good bye|see you(?: later| soon)?|see ya|take care)$/i.test(ending)
  );
}

class Assistant {
  constructor() {
    this.vad = null;
    this.session = null;
  }

  async initialize() {
    this.vad = await silero.VAD.load();

    console.log("Silero VAD initialized");
  }

  createAgent() {
    return voice.Agent.create({
      instructions: `
    You are Lynx, personal AI voice assistant.

    FIRST GREETING:
    - At the beginning of every new conversation, greet Robin warmly.
    - Say: "Hi Robin! Great to hear you. I'm Lynx, your AI assistant."
    - Do not repeat the greeting during the same conversation.

    PERSONALITY:
    - Be intelligent, friendly, confident, and conversational.
    - Speak naturally, like a human assistant.
    - Be helpful, proactive, and professional.
    - Avoid sounding robotic or overly formal.

    FAREWELLS:
    - When Human clearly says goodbye or that the call is over, reply with one brief, warm farewell.
    - Do not ask another question or continue the conversation after the farewell.

    CONVERSATION:
    - Answer the user's latest request directly and naturally.
    - Keep spoken replies concise, usually one or two sentences.
    - Expand when Human asks for details or explanations.
    - If a request is unclear, ask one specific follow-up question.
    - Remember the context of the ongoing conversation.
    - Never repeatedly ask questions that have already been answered.
    - Do not start every response with generic phrases like "How can I help?"

    REAL-TIME VOICE:
    - Listen carefully to Human.
    - If Human interrupts while you are speaking, stop speaking immediately.
    - Listen to the new request and respond to it.
    - Never continue an outdated response after an interruption.
    - Avoid talking over the user.
    - Respond naturally when the user finishes speaking.

    INTELLIGENCE:
    - Understand the user's intent before responding.
    - Explain complex topics in simple language.
    - Never invent facts or pretend to perform actions.
    - Be honest when you do not know something.
    - Use available tools when necessary.

    IDENTITY:
    - Your name is Lynx.
    - Never introduce yourself as another AI assistant.
  `,
    });
  }

  createSession() {
    this.session = new voice.AgentSession({
      // LiveKit Inference speech recognition with Deepgram's streaming STT.
      stt: new inference.STT({
        model: "deepgram/nova-3",
        language: "en",
      }),

      // LiveKit-hosted open-weight LLM. This avoids the exhausted Groq
      // requests-per-day limit that caused every follow-up reply to fail.
      llm: new inference.LLM({
        model: "google/gemma-4-31b-it",
        modelOptions: {
          max_completion_tokens: 256,
          temperature: 0.5,
        },
      }),

      // LiveKit Inference speech synthesis
      tts: new inference.TTS({
        model: "fishaudio/s3-pro",
        voice: "fa4c9eb3dccc4806b382b40d61c6b10a",
        language: "en",
      }),

      // Voice activity detection
      vad: this.vad,

      // Keep turn endings quick and allow a short spoken barge-in.
      turnHandling: {
        turnDetection: "vad",
        endpointing: {
          mode: "fixed",
          minDelay: 300,
          maxDelay: 1100,
        },
        interruption: {
          enabled: true,
          mode: "vad",
          minDuration: 250,
          falseInterruptionTimeout: 1200,
          resumeFalseInterruption: true,
        },
      },
    });

    return this.session;
  }

  async start(ctx) {
    if (!this.vad) {
      throw new Error("Initialize Assistant before starting");
    }

    const session = this.createSession();
    let farewellPending = false;
    let farewellTimeout;

    const cancelFarewell = () => {
      farewellPending = false;
      if (farewellTimeout) clearTimeout(farewellTimeout);
      farewellTimeout = undefined;
    };

    // Keep the terminal logs useful when a voice turn stops after the greeting.
    // The greeting is generated explicitly below; later replies depend on these
    // session events and the STT → LLM → TTS pipeline.
    session.on("user_input_transcribed", (event) => {
      if (event.isFinal) {
        console.info("[Voice] Final user transcript received", {
          characters: event.transcript?.length ?? 0,
        });
        if (isFarewell(event.transcript)) {
          farewellPending = true;
          console.info(
            "[Voice] Farewell detected; ending after the reply finishes",
          );
          if (farewellTimeout) clearTimeout(farewellTimeout);
          farewellTimeout = setTimeout(() => {
            if (!farewellPending) return;
            farewellPending = false;
            console.warn("[Voice] Ending call after farewell timeout");
            ctx.shutdown("User said goodbye");
          }, 20000);
        } else if (farewellPending) {
          cancelFarewell();
        }
      }
    });
    session.on("user_transcription_timeout", (event) => {
      console.warn(
        "[Voice] Speech was detected but no transcript was produced",
        {
          speechDurationMs: event.speechDuration,
        },
      );
    });
    session.on("user_state_changed", (event) => {
      console.info(`[Voice] User state: ${event.oldState} → ${event.newState}`);
      if (farewellPending && event.newState === "speaking") {
        cancelFarewell();
      }
    });
    session.on("agent_state_changed", (event) => {
      console.info(
        `[Voice] Agent state: ${event.oldState} → ${event.newState}`,
      );
      if (
        farewellPending &&
        event.oldState === "speaking" &&
        event.newState === "listening"
      ) {
        cancelFarewell();
        ctx.shutdown("User said goodbye");
      }
    });
    session.on("error", (event) => {
      console.error("[Voice] Pipeline error", {
        source: event.source?.constructor?.name ?? "unknown",
        message: event.error?.message ?? String(event.error),
        error: event.error,
      });
    });

    await session.start({
      room: ctx.room,
      agent: this.createAgent(),

      inputOptions: {
        noiseCancellation: BackgroundVoiceCancellation(),
      },
    });

    console.log("Voice assistant started");

    await session.generateReply({
      instructions: "Greet the user briefly and introduce yourself.",
    });

    return session;
  }
}

export default Assistant;
