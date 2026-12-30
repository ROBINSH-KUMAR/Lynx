
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import Sidebar from "../components/Sidebar";
import ChatPanel from "../components/ChatPanel";
import ArtifactsPanel from "../components/ArtifactsPanel";

import {
  addMessage,
  setMessage,
} from "../redux/slice/messageSlice";

import {
  addConversation,
  setSelectedConversation,
} from "../redux/slice/conversationsSlice";
import { createConversation, saveMessage as saveMessageRequest } from "../service/conversation.js";

function Home() {
  const dispatch = useDispatch();

  // Get messages from Redux
  const messages = useSelector(
    (state) => state.messages.messages
  );
  const useSelectedConversationId = useSelector((state) => state.conversation.selectedConversationId);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [artifactsCollapsed, setArtifactsCollapsed] = useState(false);
  const [mobileArtifactsOpen, setMobileArtifactsOpen] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const creatingConversationRef = useRef(null);

  // Send a new message to Redux
  const sendMessage = async (text) => {
    if (!text.trim()) return;
    let conversationId = useSelectedConversationId;
    if (!conversationId) {
      if (!creatingConversationRef.current) {
        creatingConversationRef.current = createConversation();
      }
      try {
        const response = await creatingConversationRef.current;
        const created = response?.data?.conversation ?? response?.data ?? response?.conversation ?? response;
        conversationId = created?._id ?? created?.id ?? created?.conversationId;
        if (!conversationId) throw new Error("Create conversation returned no id.");
        dispatch(addConversation(created));
        dispatch(setSelectedConversation(conversationId));
        try { window.localStorage.setItem("selected-conversation-id", conversationId); } catch { /* storage unavailable */ }
      } finally {
        creatingConversationRef.current = null;
      }
    }
    const response = await saveMessageRequest({ conversationId, role: "user", content: text.trim() });
    const savedMessage = response?.data ?? response?.message ?? response;
    dispatch(addMessage({ ...savedMessage, id: savedMessage.id ?? savedMessage._id, text: savedMessage.text ?? savedMessage.content ?? text.trim() }));
  };

  // Keep ChatPanel's existing edit/delete functionality working
  const updateMessages = (updater) => {
    const updatedMessages =
      typeof updater === "function"
        ? updater(messages)
        : updater;

    dispatch(setMessage(updatedMessages));
  };

  // When user selects a conversation from Sidebar
  const handleSelectChat = (conversationId) => {
    dispatch(setSelectedConversation(conversationId));
  };

  return (
    <div className="relative flex h-screen min-w-0 flex-col overflow-hidden bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,#2b2f3a_0%,#191b21_55%,#121317_100%)] text-white">
      <div className="flex h-full w-full overflow-hidden">

        {/* DESKTOP SIDEBAR */}
        <div className="hidden h-full shrink-0 md:flex">
          <Sidebar
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
            isLoggedIn={isLoggedIn}
            setIsLoggedIn={setIsLoggedIn}
            mode="assistant"
            onSelectChat={handleSelectChat}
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
                mobile
                onClose={() => setMobileSidebarOpen(false)}
                isLoggedIn={isLoggedIn}
                setIsLoggedIn={setIsLoggedIn}
                mode="assistant"
                onSelectChat={handleSelectChat}
              />
            </div>
          </>
        )}

        {/* CHAT */}
        <ChatPanel
          mode="messaging"
          messages={messages}
          setMessages={updateMessages}
          onSend={sendMessage}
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
    </div>
  );
}

export default Home;
