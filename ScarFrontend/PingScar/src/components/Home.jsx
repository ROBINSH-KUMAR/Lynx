
import { useState } from "react";

import Sidebar from "../components/Sidebar";
import ChatPanel from "../components/ChatPanel";
import ArtifactsPanel from "../components/ArtifactsPanel";

const initialMessages = [
  {
    id: 1,
    role: "user",
    text: "What is the current time in India?",
    createdAt: new Date(Date.now() - 120000).toISOString(),
  },
  {
    id: 2,
    role: "assistant",
    text: "India follows Indian Standard Time (IST), which is UTC+5:30.",
    createdAt: new Date(Date.now() - 110000).toISOString(),
  },
  {
    id: 3,
    role: "user",
    text: "Show me some trending men's clothing collections.",
    createdAt: new Date(Date.now() - 60000).toISOString(),
  },
  {
    id: 4,
    role: "assistant",
    text: "Here are some popular men's clothing categories: casual wear, streetwear, formal outfits, and seasonal collections.",
    createdAt: new Date().toISOString(),
  },
];

function Home() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [artifactsCollapsed, setArtifactsCollapsed] = useState(false);
  const [mobileArtifactsOpen, setMobileArtifactsOpen] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [messages, setMessages] = useState(initialMessages);

  const sendMessage = (text, tool = "Auto") => {
    if (!text.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        role: "user",
        text: text.trim(),
        tool,
        createdAt: new Date().toISOString(),
      },
    ]);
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
              />
            </div>
          </>
        )}

        {/* CHAT */}
        <ChatPanel
          messages={messages}
          setMessages={setMessages}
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
