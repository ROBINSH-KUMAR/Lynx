import { memo, useCallback, useEffect, useRef, useState } from "react";
import {
  Menu, PanelRight, Phone, Video, Bot, User, Plus, Paperclip, Mic,
  Send, X, MoreHorizontal, Pencil, Copy, Check, Trash2, MousePointer2,
  Sparkles, Code2, FileText, Image as ImageIcon, Presentation, Search,
} from "lucide-react";

const tools = [
  { name: "Auto", icon: Sparkles, description: "Automatic mode" },
  { name: "Chat", icon: Bot, description: "General conversation" },
  { name: "Coding", icon: Code2, description: "Write and explain code" },
  { name: "PDF", icon: FileText, description: "Work with PDF files" },
  { name: "Image", icon: ImageIcon, description: "Create images" },
  { name: "PPT", icon: Presentation, description: "Create presentations" },
  { name: "Search", icon: Search, description: "Search the web" },
];

const getMessageTime = (message) => {
  const date = message.createdAt || message.timestamp || message.sentAt;
  if (!date) return "";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "";
  return parsedDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const isOwnMessage = (role) => role === "user" || role === "current_user";
const isAssistantMessage = (role) => role === "assistant" || role === "scar";

const Avatar = memo(function Avatar({ src, name, assistant = false, size = "w-9 h-9", onPreview }) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onPreview?.({ src, name, assistant });
      }}
      className={`${size} shrink-0 rounded-full overflow-hidden flex items-center justify-center bg-[#393440] border border-white/10`}
      title={`View ${name}'s profile`}
    >
      {src ? <img src={src} alt={name} className="w-full h-full object-cover" /> : assistant ? <Bot size={19} className="text-[#d7c2e8]" /> : <User size={19} className="text-gray-300" />}
    </button>
  );
});

// A message row only renders again when its own data or relevant UI state changes.
const MessageRow = memo(function MessageRow({
  message, ownMessage, assistantMessage, selected, editing, avatar, displayName,
  editingText, onEditingTextChange, onCancelEdit, onSaveEdit,
  onContextMenu, onTouchStart, onTouchEnd, onTouchMove, onRowClick,
  onAvatarPreview, onOpenMenu,
}) {
  return (
    <div
      className={`group flex w-full gap-3 ${ownMessage ? "justify-end" : "justify-start"} ${selected ? "bg-white/[0.04] rounded-2xl p-2" : ""}`}
      onContextMenu={(event) => onContextMenu(event, message)}
      onTouchStart={(event) => onTouchStart(event, message)}
      onTouchEnd={onTouchEnd}
      onTouchMove={onTouchMove}
      onClick={() => onRowClick(message.id)}
    >
      {!ownMessage && <div className="pt-1"><Avatar src={avatar} name={displayName} assistant={assistantMessage} size="w-8 h-8" onPreview={onAvatarPreview} /></div>}

      <div className={`min-w-0 max-w-[85%] sm:max-w-[75%] md:max-w-[72%] flex flex-col ${ownMessage ? "items-end" : "items-start"}`}>
        <div className={`relative rounded-2xl px-4 py-3 text-[14px] leading-6 break-words whitespace-pre-wrap ${ownMessage ? "bg-[#655174] text-white rounded-br-md" : "bg-[#25232c] text-gray-100 border border-white/[0.06] rounded-bl-md"} ${selected ? "ring-2 ring-purple-400" : ""}`}>
          {editing ? (
            <div className="min-w-[220px]">
              <textarea value={editingText} onChange={(event) => onEditingTextChange(event.target.value)} autoFocus rows={3} className="w-full resize-y bg-black/20 rounded-lg p-2 text-white outline-none border border-white/10" />
              <div className="flex justify-end gap-2 mt-2">
                <button type="button" onClick={onCancelEdit} className="text-xs text-gray-300 hover:text-white">Cancel</button>
                <button type="button" onClick={() => onSaveEdit(message.id)} className="text-xs bg-white/15 px-3 py-1 rounded-lg hover:bg-white/25">Save</button>
              </div>
            </div>
          ) : <>{message.text}{message.edited && <span className="text-[10px] opacity-60 ml-2">edited</span>}</>}
          {message.tool && message.tool !== "Auto" && <div className="mt-2 text-[10px] opacity-60">{message.tool}</div>}
        </div>

        <div className="w-full flex items-center justify-between gap-3 mt-1 px-1">
          <div className="flex items-center gap-2 text-[10px] text-gray-500">
            <span>{getMessageTime(message)}</span>
            {ownMessage && <Check size={12} className="text-purple-300" />}
          </div>
          <button type="button" onClick={(event) => onOpenMenu(event, message)} className="p-1.5 rounded-full text-gray-500 hover:text-white hover:bg-white/10 opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition" title="Message options" aria-label="Message options">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>

      {ownMessage && <div className="pt-1"><Avatar src={avatar} name={displayName} size="w-8 h-8" onPreview={onAvatarPreview} /></div>}
    </div>
  );
});

function ChatPanel({
  messages = [], setMessages, onSend, onOpenSidebar, onOpenArtifacts,
  artifactsCollapsed = false, onAudioCall, onVideoCall, agentName = "Scar",
  currentUser = { name: "Nicky", avatar: "" }, mode = "assistant",
}) {
  const [input, setInput] = useState("");
  const [selectedTool, setSelectedTool] = useState("Auto");
  const [toolMenuOpen, setToolMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const editingTextRef = useRef("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [previewAvatar, setPreviewAvatar] = useState(null);
  const [isListening, setIsListening] = useState(false);

  const textareaRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const longPressTimer = useRef(null);
  const longPressTriggered = useRef(false);
  const recognitionRef = useRef(null);
  const hasAutoScrolledRef = useRef(false);
  const previousMessagesMetaRef = useRef({
    length: messages.length,
    lastId: messages[messages.length - 1]?.id,
  });

  // Scroll only when a message is appended; edits and deletions do not scroll.
  const lastMessageId = messages[messages.length - 1]?.id;
  useEffect(() => {
    const previous = previousMessagesMetaRef.current;
    previousMessagesMetaRef.current = { length: messages.length, lastId: lastMessageId };
    const shouldScroll = (!hasAutoScrolledRef.current && messages.length > 0) || messages.length > previous.length;
    hasAutoScrolledRef.current = true;
    if (!shouldScroll || lastMessageId == null) return;

    const container = messagesContainerRef.current;
    if (!container) return;
    const frameId = requestAnimationFrame(() => {
      container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frameId);
  }, [messages.length, lastMessageId]);

  useEffect(() => () => {
    clearTimeout(longPressTimer.current);
    recognitionRef.current?.stop();
  }, []);

  const handleInputChange = useCallback((event) => {
    const textarea = event.target;
    setInput(textarea.value);
    const maxHeight = 180;
    textarea.style.height = "40px";
    const contentHeight = textarea.scrollHeight;
    if (contentHeight <= maxHeight) {
      textarea.style.height = `${Math.max(40, contentHeight)}px`;
      textarea.style.overflowY = "hidden";
    } else {
      textarea.style.height = `${maxHeight}px`;
      textarea.style.overflowY = "auto";
    }
  }, []);

  const resetTextarea = useCallback(() => {
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "40px";
      textareaRef.current.style.overflowY = "hidden";
      textareaRef.current.scrollTop = 0;
    }
  }, []);

  const handleSendMessage = useCallback(() => {
    const trimmedText = input.trim();
    if (!trimmedText) return;
    onSend?.(trimmedText, selectedTool);
    resetTextarea();
    setToolMenuOpen(false);
  }, [input, onSend, selectedTool, resetTextarea]);

  const handleKeyDown = useCallback((event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  const openMessageMenu = useCallback((event, message) => {
    event.preventDefault();
    event.stopPropagation();
    setToolMenuOpen(false);
    setActiveMenu({
      message,
      x: Math.max(8, Math.min(event.clientX, window.innerWidth - 200)),
      y: Math.max(8, Math.min(event.clientY, window.innerHeight - 210)),
    });
  }, []);

  const openMenuFromButton = useCallback((event, message) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const menuWidth = 190;
    const menuHeight = 190;
    const x = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
    let y = rect.top - menuHeight - 8;
    if (y < 8) y = Math.min(rect.bottom + 8, window.innerHeight - menuHeight - 8);
    setToolMenuOpen(false);
    setActiveMenu({ message, x, y });
  }, []);

  const handleTouchStart = useCallback((event, message) => {
    longPressTriggered.current = false;
    const touch = event.touches[0];
    const x = touch.clientX;
    const y = touch.clientY;
    clearTimeout(longPressTimer.current);
    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      setToolMenuOpen(false);
      setActiveMenu({
        message,
        x: Math.max(8, Math.min(x, window.innerWidth - 200)),
        y: Math.max(8, Math.min(y, window.innerHeight - 210)),
      });
    }, 550);
  }, []);

  const handleTouchEnd = useCallback(() => clearTimeout(longPressTimer.current), []);
  const handleTouchMove = useCallback(() => clearTimeout(longPressTimer.current), []);

  const startEditing = useCallback((message) => {
    setEditingMessageId(message.id);
    const initialText = message.text || "";
    editingTextRef.current = initialText;
    setEditingText(initialText);
    setActiveMenu(null);
  }, []);

  const saveEditedMessage = useCallback((messageId) => {
    const updatedText = editingTextRef.current.trim();
    if (!updatedText || !setMessages) return;
    setMessages((previous) => previous.map((message) => message.id === messageId
      ? { ...message, text: updatedText, edited: true }
      : message));
    editingTextRef.current = "";
    setEditingMessageId(null);
    setEditingText("");
  }, [setMessages]);

  const deleteMessage = useCallback((messageId) => {
    if (!setMessages) return;
    setMessages((previous) => previous.filter((message) => message.id !== messageId));
    setSelectedIds((previous) => {
      const updated = previous.filter((id) => id !== messageId);
      setSelectionMode(updated.length > 0);
      return updated;
    });
    setActiveMenu(null);
  }, [setMessages]);

  const copyMessage = useCallback(async (message) => {
    try { await navigator.clipboard.writeText(message.text || ""); }
    catch (error) { console.error("Unable to copy message:", error); }
    setActiveMenu(null);
  }, []);

  const toggleMessageSelection = useCallback((messageId) => {
    setSelectedIds((previous) => {
      const updated = previous.includes(messageId)
        ? previous.filter((id) => id !== messageId)
        : [...previous, messageId];
      setSelectionMode(updated.length > 0);
      return updated;
    });
    setActiveMenu(null);
  }, []);

  const cancelSelection = useCallback(() => {
    setSelectedIds([]);
    setSelectionMode(false);
  }, []);

  const copySelectedMessages = useCallback(async () => {
    const selected = new Set(selectedIds);
    const text = messages.filter((message) => selected.has(message.id)).map((message) => message.text).join("\n\n");
    try { await navigator.clipboard.writeText(text); }
    catch (error) { console.error("Unable to copy messages:", error); }
    cancelSelection();
  }, [messages, selectedIds, cancelSelection]);

  const deleteSelectedMessages = useCallback(() => {
    if (!setMessages) return;
    const selected = new Set(selectedIds);
    setMessages((previous) => previous.filter((message) => !selected.has(message.id)));
    cancelSelection();
  }, [setMessages, selectedIds, cancelSelection]);

  const chooseTool = useCallback((toolName) => {
    setSelectedTool(toolName);
    setToolMenuOpen(false);
  }, []);

  const handleFileSelect = useCallback((event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    // Connect your file upload API here.
    console.log("Selected file:", file);
    event.target.value = "";
  }, []);

  const toggleMicrophone = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let transcript = "";
      for (let index = event.resultIndex; index < event.results.length; index++) {
        transcript += event.results[index][0].transcript;
      }
      setInput((previous) => previous ? `${previous} ${transcript}` : transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, [isListening]);

  const handleAvatarPreview = useCallback((avatar) => setPreviewAvatar(avatar), []);
  const handleRowClick = useCallback((messageId) => {
    if (longPressTriggered.current) {
      longPressTriggered.current = false;
      return;
    }
    if (selectionMode) toggleMessageSelection(messageId);
  }, [selectionMode, toggleMessageSelection]);
  const handleCancelEdit = useCallback(() => {
    editingTextRef.current = "";
    setEditingMessageId(null);
    setEditingText("");
  }, []);
  const handleEditingTextChange = useCallback((value) => {
    editingTextRef.current = value;
    setEditingText(value);
  }, []);

  return (
    <div className="relative flex flex-col flex-1 min-w-0 h-full overflow-hidden bg-transparent text-white">
      <header className="relative z-30 shrink-0 h-[68px] flex items-center justify-between px-4 md:px-6 border-b border-white/[0.06] bg-transparent">
        <div className="flex items-center gap-3 min-w-0">
          <button type="button" onClick={onOpenSidebar} className="md:hidden p-2 rounded-xl hover:bg-white/10 transition" aria-label="Open sidebar"><Menu size={21} /></button>
          <Avatar src="" name={agentName} assistant size="w-10 h-10" onPreview={handleAvatarPreview} />
          <div className="min-w-0"><h2 className="font-semibold text-[15px] truncate">{agentName}</h2><p className="text-xs text-gray-400">{mode === "messaging" ? "Messaging" : "AI Assistant"}</p></div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <button type="button" onClick={onAudioCall} className="p-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition" title="Audio call"><Phone size={19} /></button>
          <button type="button" onClick={onVideoCall} className="p-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition" title="Video call"><Video size={20} /></button>
          <button type="button" onClick={onOpenArtifacts} className="p-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition" title="Open artifacts"><PanelRight size={20} /></button>
        </div>
      </header>

      {selectionMode && <div className="relative z-50 shrink-0 flex items-center justify-between gap-3 px-5 py-3 bg-[#292530] border-b border-white/10 shadow-lg">
        <span className="text-sm text-gray-200">{selectedIds.length} message(s) selected</span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={copySelectedMessages} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-white/10"><Copy size={15} />Copy</button>
          <button type="button" onClick={deleteSelectedMessages} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10"><Trash2 size={15} />Delete</button>
          <button type="button" onClick={cancelSelection} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10" title="Cancel selection"><X size={17} /></button>
        </div>
      </div>}

      <main ref={messagesContainerRef} className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 sm:px-5 md:px-8 py-6">
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
          {messages.map((message) => {
            const ownMessage = isOwnMessage(message.role);
            const assistantMessage = isAssistantMessage(message.role);
            const selected = selectedIds.includes(message.id);
            const editing = editingMessageId === message.id;
            const avatar = ownMessage ? currentUser.avatar : message.avatar || "";
            const displayName = ownMessage ? currentUser.name : assistantMessage ? agentName : message.name || "Participant";
            return <MessageRow
              key={message.id}
              message={message}
              ownMessage={ownMessage}
              assistantMessage={assistantMessage}
              selected={selected}
              editing={editing}
              avatar={avatar}
              displayName={displayName}
              editingText={editing ? editingText : ""}
              onEditingTextChange={handleEditingTextChange}
              onCancelEdit={handleCancelEdit}
              onSaveEdit={saveEditedMessage}
              onContextMenu={openMessageMenu}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onTouchMove={handleTouchMove}
              onRowClick={handleRowClick}
              onAvatarPreview={handleAvatarPreview}
              onOpenMenu={openMenuFromButton}
            />;
          })}
        </div>
      </main>

      {activeMenu && <>
        <div className="fixed inset-0 z-[9998] bg-transparent" onClick={() => setActiveMenu(null)} />
        <div className="fixed z-[9999] w-[190px] rounded-xl border border-white/10 bg-[#211e27] shadow-2xl p-1.5" style={{ left: activeMenu.x, top: activeMenu.y }} onClick={(event) => event.stopPropagation()}>
          <button type="button" onClick={() => startEditing(activeMenu.message)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-200 hover:bg-white/10"><Pencil size={16} />Edit</button>
          <button type="button" onClick={() => copyMessage(activeMenu.message)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-200 hover:bg-white/10"><Copy size={16} />Copy</button>
          <button type="button" onClick={() => toggleMessageSelection(activeMenu.message.id)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-200 hover:bg-white/10"><MousePointer2 size={16} />Select</button>
          <div className="h-px bg-white/10 my-1" />
          <button type="button" onClick={() => deleteMessage(activeMenu.message.id)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10"><Trash2 size={16} />Delete</button>
        </div>
      </>}

      <footer className="relative z-40 shrink-0 w-full px-3 sm:px-5 md:px-8 pt-2 pb-3 bg-transparent">
        <div className="max-w-4xl mx-auto w-full">
          {selectedTool !== "Auto" && mode !== "messaging" && <div className="mb-2 flex items-center gap-2">
            <span className="text-xs text-purple-200 bg-[#655174]/30 border border-purple-300/10 px-3 py-1 rounded-full">{selectedTool} mode</span>
            <button type="button" onClick={() => setSelectedTool("Auto")} className="text-gray-400 hover:text-white" title="Reset tool"><X size={13} /></button>
          </div>}

          <div className="relative flex items-center gap-2 sm:gap-3 w-full rounded-[26px] border border-white/10 bg-[#25232c] px-3 sm:px-4 py-2.5 shadow-[0_8px_35px_rgba(0,0,0,0.18)] focus-within:border-purple-300/30 transition">
            <div className="relative shrink-0">
              <button type="button" onClick={(event) => {
                event.stopPropagation();
                if (mode === "messaging") { fileInputRef.current?.click(); return; }
                setToolMenuOpen((previous) => !previous);
                setActiveMenu(null);
              }} className="w-9 h-9 flex items-center justify-center rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition" title={mode === "messaging" ? "Attach file" : "Choose tool"}>
                {mode === "messaging" ? <Paperclip size={20} /> : <Plus size={22} className={`transition-transform ${toolMenuOpen ? "rotate-45" : ""}`} />}
              </button>
              {toolMenuOpen && mode !== "messaging" && <div className="absolute bottom-12 left-0 z-[9999] w-56 rounded-2xl border border-white/10 bg-[#211e27] shadow-2xl p-2" onClick={(event) => event.stopPropagation()}>
                <p className="px-3 py-2 text-[11px] uppercase tracking-wider text-gray-500">Choose a tool</p>
                {tools.map((tool) => {
                  const Icon = tool.icon;
                  return <button key={tool.name} type="button" onClick={() => chooseTool(tool.name)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition ${selectedTool === tool.name ? "bg-[#655174]/40 text-white" : "text-gray-300 hover:bg-white/10"}`}>
                    <Icon size={18} /><div className="flex-1 min-w-0"><p className="text-sm font-medium">{tool.name}</p><p className="text-[10px] text-gray-500">{tool.description}</p></div>
                    {selectedTool === tool.name && <Check size={15} className="text-purple-300" />}
                  </button>;
                })}
              </div>}
            </div>

            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />
            <textarea ref={textareaRef} value={input} onChange={handleInputChange} onKeyDown={handleKeyDown} rows={1} placeholder={mode === "messaging" ? "Write a message..." : "Message Scar..."} style={{ height: "40px", overflowY: "hidden" }} className="flex-1 min-w-0 min-h-[40px] max-h-[180px] self-center resize-none bg-transparent text-white text-[14px] leading-6 outline-none placeholder:text-gray-500 py-2 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.25)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent" />
            <button type="button" onClick={toggleMicrophone} className={`shrink-0 w-9 h-9 flex items-center justify-center rounded-full transition ${isListening ? "bg-red-500/20 text-red-400" : "text-gray-300 hover:text-white hover:bg-white/10"}`} title={isListening ? "Stop microphone" : "Use microphone"}><Mic size={19} /></button>
            <button type="button" onClick={handleSendMessage} disabled={!input.trim()} className="shrink-0 w-9 h-9 flex items-center justify-center rounded-full bg-[#806394] text-white hover:bg-[#9678aa] disabled:opacity-40 disabled:cursor-not-allowed transition" title="Send message"><Send size={17} /></button>
          </div>
          <p className="text-center text-[10px] text-gray-500 mt-2">{mode === "messaging" ? "Messages are shown in this conversation." : "Scar can make mistakes. Check important information."}</p>
        </div>
      </footer>

      {previewAvatar && <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/75 backdrop-blur-sm p-5" onClick={() => setPreviewAvatar(null)}>
        <button type="button" onClick={() => setPreviewAvatar(null)} className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close avatar preview"><X size={22} /></button>
        <div className="flex flex-col items-center gap-4" onClick={(event) => event.stopPropagation()}>
          <div className="w-56 h-56 sm:w-72 sm:h-72 rounded-full overflow-hidden border-4 border-white/10 bg-[#393440] flex items-center justify-center shadow-2xl">
            {previewAvatar.src ? <img src={previewAvatar.src} alt={previewAvatar.name} className="w-full h-full object-cover" /> : previewAvatar.assistant ? <Bot size={100} className="text-[#d7c2e8]" /> : <User size={100} className="text-gray-300" />}
          </div>
          <h3 className="text-lg font-semibold text-white">{previewAvatar.name}</h3>
        </div>
      </div>}
    </div>
  );
}

export default ChatPanel;
