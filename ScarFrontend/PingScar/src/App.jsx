
import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getCurrentUser } from "./service/auth.service";
import { setUserData, clearUser } from "./redux/slice/userSlice";
import { addMessage, setMessage } from "./redux/slice/messageSlice.js";
import { addConversation, clearSelectedConversation, setSelectedConversation, updateConversationTitle } from "./redux/slice/conversationsSlice.js";
import { createConversation, getMessage, UpdateConversation } from "./service/conversation.js";
import { sendMessage as sendAgentMessage } from "./service/agent.service.js";

import Sidebar from "./components/Sidebar";
import ChatPanel from "./components/ChatPanel";
import ArtifactsPanel from "./components/ArtifactsPanel";
import VoiceAssistantPreview from "./components/VoiceAssistantPreview.jsx";

import Login from "./components/pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  const dispatch = useDispatch();

  const { user, isAuthenticated, isLoading } = useSelector(
    (state) => state.user
  );

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [voiceAssistantOpen, setVoiceAssistantOpen] = useState(false);

  const [artifactsCollapsed, setArtifactsCollapsed] = useState(false);
  const [mobileArtifactsOpen, setMobileArtifactsOpen] = useState(false);
  const selectedConversationId = useSelector((state) => state.conversation.selectedConversationId);
  const conversations = useSelector((state) => state.conversation.conversations);
  const messages = useSelector((state) => state.messages.messages);
  const messageRequestRef = useRef(0);
  const creatingConversationRef = useRef(null);

  useEffect(() => {
    const requestId = ++messageRequestRef.current;
    if (!selectedConversationId) {
      dispatch(setMessage([]));
      return;
    }

    dispatch(setMessage([]));
    getMessage(selectedConversationId)
      .then((response) => {
        if (requestId !== messageRequestRef.current) return;
        const items = Array.isArray(response)
          ? response
          : response?.messages ?? response?.data?.messages ?? response?.data ?? [];
        const normalizedMessages = (Array.isArray(items) ? items : []).map((message) => ({
          ...message,
          id: message.id ?? message._id ?? message.messageId,
          text: message.text ?? message.content ?? message.message ?? "",
        }));
        dispatch(setMessage(normalizedMessages));
      })
      .catch((error) => {
        if (requestId === messageRequestRef.current) {
          console.error("Unable to load conversation messages:", error);
          dispatch(setMessage([]));
          if (error.response?.status === 404) {
            dispatch(clearSelectedConversation());
            try { window.localStorage.removeItem("selected-conversation-id"); } catch { /* storage unavailable */ }
          }
        }
      });
  }, [dispatch, selectedConversationId]);

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    let conversationId = selectedConversationId;
    let createdForThisPrompt = false;
    if (!conversationId) {
      if (!creatingConversationRef.current) {
        creatingConversationRef.current = createConversation();
      }
      try {
        const response = await creatingConversationRef.current;
        const created = response?.data?.conversation ?? response?.data ?? response?.conversation ?? response;
        conversationId = created?._id ?? created?.id ?? created?.conversationId;
        if (!conversationId) throw new Error("Create conversation returned no id.");
        createdForThisPrompt = true;
        dispatch(addConversation(created));
        dispatch(setSelectedConversation(conversationId));
        try { window.localStorage.setItem("selected-conversation-id", conversationId); } catch { /* storage unavailable */ }
      } finally {
        creatingConversationRef.current = null;
      }
    }
    const conversation = conversations.find((item) =>
      (item._id ?? item.id ?? item.conversationId) === conversationId
    );
    const currentTitle = conversation?.title?.trim().toLowerCase();
    const generateTitle = createdForThisPrompt || !currentTitle || ["new chat", "new conversation"].includes(currentTitle);
    const response = await sendAgentMessage({
      prompt: text.trim(),
      conversationId,
      generateTitle,
    });
    const userMessage = response?.userMessage;
    const assistantMessage = response?.assistantMessage;
    if (!userMessage || !assistantMessage) throw new Error("Agent response did not include saved messages.");

    messageRequestRef.current += 1;
    dispatch(addMessage({
      ...userMessage,
      id: userMessage.id ?? userMessage._id,
      text: userMessage.text ?? userMessage.content ?? text.trim(),
    }));
    dispatch(addMessage({
      ...assistantMessage,
      id: assistantMessage.id ?? assistantMessage._id,
      text: assistantMessage.text ?? assistantMessage.content ?? "",
    }));
    if (generateTitle && typeof response?.suggestedTitle === "string" && response.suggestedTitle.trim()) {
      const title = response.suggestedTitle.trim();
      dispatch(updateConversationTitle({ conversationId, title }));
      UpdateConversation({ conversationId, title }).catch((error) => {
        console.error("Unable to save suggested conversation title:", error);
      });
    }
  };

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await getCurrentUser();
        dispatch(setUserData(response.data));
      } catch {
        dispatch(clearUser());
      }
    };

    fetchCurrentUser();
  }, [dispatch]);

  if (isLoading) return null;

  return (
    <Routes>
      {/* Public route */}
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <Login />
        }
      />

      <Route path="/voice-preview" element={<Navigate to="/assistant" replace />} />

      {/* Protected route */}
      <Route
        element={<ProtectedRoute />}
      >
        <Route path="/assistant" element={<VoiceAssistantPreview />} />
        <Route
          path="/"
          element={
            <div className="relative flex h-screen min-w-0 flex-col overflow-hidden bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,#2b2f3a_0%,#191b21_55%,#121317_100%)] text-white">
              <div className="flex h-full w-full overflow-hidden">

                {/* DESKTOP SIDEBAR */}
                <div className="hidden h-full shrink-0 md:flex">
                  <Sidebar
                    collapsed={sidebarCollapsed}
                    setCollapsed={setSidebarCollapsed}
                    mode="assistant"
                  />
                </div>

                {/* MOBILE SIDEBAR */}
                {mobileSidebarOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40 bg-black/60 md:hidden"
                      onClick={() => setMobileSidebarOpen(false)}
                    />

                    <div className="fixed inset-y-0 left-0 z-50 md:hidden">
                      <Sidebar
                        collapsed={false}
                        mobileOpen={mobileSidebarOpen}
                        onMobileOpenChange={setMobileSidebarOpen}
                        mode="assistant"
                      />
                    </div>
                  </>
                )}

                {/* CHAT */}
                <ChatPanel
                  messages={messages}
                  setMessages={(updated) => dispatch(setMessage(typeof updated === "function" ? updated(messages) : updated))}
                  currentUser={{
                    name: user?.userName || user?.name || user?.fullName || user?.email || "User",
                    fullName: user?.fullName || "",
                    avatar: user?.avatar || "",
                  }}
                  mode="assistant"
                  onSend={sendMessage}
                  onAudioCall={() => setVoiceAssistantOpen(true)}
                  onOpenSidebar={() => setMobileSidebarOpen(true)}
                  onOpenArtifacts={() => setMobileArtifactsOpen(true)}
                  artifactsCollapsed={artifactsCollapsed}
                />

                {/* DESKTOP ARTIFACTS */}
                <div className="hidden h-full shrink-0 md:flex">
                  <ArtifactsPanel
                    collapsed={artifactsCollapsed}
                    setCollapsed={setArtifactsCollapsed}
                  />
                </div>

                {/* MOBILE ARTIFACTS */}
                {mobileArtifactsOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40 bg-black/60 md:hidden"
                      onClick={() => setMobileArtifactsOpen(false)}
                    />

                    <div className="fixed inset-y-0 right-0 z-50 md:hidden">
                      <ArtifactsPanel
                        collapsed={false}
                        mobile
                        onClose={() => setMobileArtifactsOpen(false)}
                      />
                    </div>
                  </>
                )}

              </div>
              {voiceAssistantOpen && (
                <VoiceAssistantPreview
                  overlay
                  onClose={() => setVoiceAssistantOpen(false)}
                />
              )}
            </div>
          }
        />
      </Route>

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
