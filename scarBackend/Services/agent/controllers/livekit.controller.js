import { randomUUID } from "node:crypto";
import { AccessToken } from "livekit-server-sdk";

export const createLiveKitToken = async (req, res) => {
  const userId = req.headers["x-user-id"];
  if (!userId) return res.status(401).json({ message: "Unauthorized request" });

  const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env;
  if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    return res.status(503).json({ message: "LiveKit is not configured" });
  }

  const roomName = `lynx-voice-${randomUUID()}`;
  const identity = `lynx-${String(userId)}-${randomUUID()}`;
  const token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity,
    name: "Lynx user",
    ttl: "10m",
  });
  token.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });

  return res.status(200).json({
    data: {
      serverUrl: LIVEKIT_URL,
      roomName,
      token: await token.toJwt(),
    },
  });
};
