import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

const { cli, defineAgent } = await import("@livekit/agents");
const { default: Assistant } = await import("./Aiassitent/Aiassitent.js");
const { default: livekitConfig } = await import("./config/liveKit.js");

const agent = defineAgent({
  entry: async (ctx) => {
    console.log("LiveKit worker received a session");
    const assistant = new Assistant();

    try {
      await assistant.initialize();
      await assistant.start(ctx);
      console.log("Assistant session started successfully");
    } catch (error) {
      console.error("Voice agent error:", error);
      throw error;
    }
  },
});

export default agent;
cli.runApp(livekitConfig.workerOptions(import.meta.url));
