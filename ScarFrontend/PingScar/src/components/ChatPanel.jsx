import { Children, memo, useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark-dimmed.css";
import {
  PanelLeft, PanelRight, Phone, Video, Bot, Plus, Paperclip, Mic,
  Send, X, MoreHorizontal, Pencil, Copy, Check, Trash2, MousePointer2,
  Sparkles, Code2, FileText, Image as ImageIcon, Presentation, Search,
} from "lucide-react";
import { WOLF_LOGO } from "./Sidebar";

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
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const isOwnMessage = (role) => role === "user" || role === "current_user";
const isAssistantMessage = (role) => role === "assistant" || role === "scar";
const menuItem = "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-200 hover:bg-white/10";
const headerButton = "p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition";

const suggestions = [
  { label: "Write code", tool: "Coding", icon: Code2 },
  { label: "Make a PPT", tool: "PPT", icon: Presentation },
  { label: "Summarize a PDF", tool: "PDF", icon: FileText },
  { label: "Create an image", tool: "Image", icon: ImageIcon },
];

const uploads = [
  { label: "Upload file", accept: "", icon: Paperclip },
  { label: "Upload image", accept: "image/*", icon: ImageIcon },
  { label: "Upload PDF", accept: "application/pdf,.pdf", icon: FileText },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
};

const THINKING_LABELS = ["Thinking", "Analyzing", "Reasoning"];

// Mounted only while waiting, so the labels restart for every reply
function Thinking() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => (s + 1) % THINKING_LABELS.length), 1800);
    return () => clearInterval(timer);
  }, []);
  return (
    <div role="status" className="flex items-center gap-3 text-sm text-gray-400">
      <img src={WOLF_LOGO} alt="" className="h-6 w-6 object-contain animate-pulse" />
      <span className="animate-pulse">{THINKING_LABELS[step]}...</span>
    </div>
  );
}

function CodeBlock({ children }) {
  const [copied, setCopied] = useState(false);
  const code = Children.toArray(children).map((child) => {
    if (typeof child === "string") return child;
    return typeof child?.props?.children === "string" ? child.props.children : "";
  }).join("");

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (error) {
      console.error("Unable to copy code:", error);
    }
  };

  return (
    <div className="relative my-3 max-w-full">
      <button type="button" onClick={copyCode} aria-label={copied ? "Code copied" : "Copy code"}
        className="absolute right-2 top-2 z-10 flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-gray-400 hover:bg-white/10 hover:text-gray-100">
        {copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Copied" : "Copy"}
      </button>
      <pre className="max-w-full overflow-x-auto rounded-md bg-[#17171d] px-3 pb-3 pt-10 text-sm leading-relaxed">{children}</pre>
    </div>
  );
}

// A message row only renders again when its own data or relevant UI state changes.
const MessageRow = memo(function MessageRow({
  message, ownMessage, selected, editing,
  editingText, onEditingTextChange, onCancelEdit, onSaveEdit,
  onContextMenu, onTouchStart, onTouchEnd, onTouchMove, onRowClick,
  onOpenMenu,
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
      <div className={`min-w-0 flex flex-col ${ownMessage ? "max-w-[88%] sm:max-w-[78%] md:max-w-[75%] items-end" : "w-full max-w-full items-start"}`}>
        <div className={`relative min-w-0 max-w-full text-[15px] leading-[1.75] break-words ${ownMessage ? "rounded-3xl rounded-br-lg bg-[#34323a] px-4 py-3 text-gray-100 whitespace-pre-wrap" : "w-full text-[#ececf1]"} ${selected ? "ring-2 ring-purple-400 rounded-xl" : ""}`}>
          {editing ? (
            <div className="min-w-0 w-[min(260px,65vw)]">
              <textarea value={editingText} onChange={(event) => onEditingTextChange(event.target.value)} autoFocus rows={3} className="w-full resize-y bg-black/20 rounded-lg p-2 text-white outline-none border border-white/10" />
              <div className="flex justify-end gap-2 mt-2">
                <button type="button" onClick={onCancelEdit} className="text-xs text-gray-300 hover:text-white">Cancel</button>
                <button type="button" onClick={() => onSaveEdit(message.id)} className="text-xs bg-white/15 px-3 py-1 rounded-lg hover:bg-white/25">Save</button>
              </div>
            </div>
          ) : isAssistantMessage(message.role) ? (
            <div className="max-w-full break-words font-sans text-base leading-7 text-gray-100 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  h1: ({ children }) => <h1 className="mt-5 mb-2 text-2xl font-bold tracking-tight text-gray-100">{children}</h1>,
                  h2: ({ children }) => <h2 className="mt-4 mb-2 text-xl font-semibold text-gray-100">{children}</h2>,
                  h3: ({ children }) => <h3 className="mt-3 mb-1 text-lg font-semibold text-gray-200">{children}</h3>,
                  p: ({ children }) => <p className="my-2">{children}</p>,
                  ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-6 marker:text-gray-400">{children}</ul>,
                  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-6 marker:text-gray-400">{children}</ol>,
                  li: ({ children }) => <li className="pl-1">{children}</li>,
                  input: () => null,
                  blockquote: ({ children }) => <blockquote className="my-3 border-l-2 border-gray-500 pl-4 text-gray-300">{children}</blockquote>,
                  a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer" className="text-gray-200 underline decoration-gray-500 underline-offset-2 hover:text-white">{children}</a>,
                  hr: () => <hr className="my-4 border-white/15" />,
                  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
                  code: ({ className, children }) => className
                    ? <code className={`${className} font-mono text-sm text-gray-200`} style={{ background: "transparent", padding: 0 }}>{children}</code>
                    : <code className="rounded bg-white/[0.08] px-1 py-0.5 font-mono text-[0.9em] text-gray-100">{children}</code>,
                  table: ({ children }) => <div className="my-3 max-w-full overflow-x-auto"><table className="w-full border-collapse text-left text-[15px] leading-6">{children}</table></div>,
                  thead: ({ children }) => <thead className="bg-[#655174]/10 text-gray-200">{children}</thead>,
                  th: ({ children }) => <th className="border-b border-white/20 px-3 py-2 text-[15px] font-medium leading-6">{children}</th>,
                  td: ({ children }) => <td className="border-b border-white/[0.08] px-3 py-2 align-top">{children}</td>,
                  img: ({ src, alt }) => <img src={src} alt={alt || ""} loading="lazy" className="my-3 h-auto max-h-[32rem] max-w-full rounded-xl object-contain" />,
                }}
              >
                {(message.text || "").replace(/([\d#*])\uFE0F?\u20E3/g, "$1")}
              </ReactMarkdown>
              {message.edited && <span className="text-[10px] opacity-60 ml-2">edited</span>}
            </div>
          ) : <>{message.text}{message.edited && <span className="text-[10px] opacity-60 ml-2">edited</span>}</>}
          {message.tool && message.tool !== "Auto" && <div className="mt-2 text-[10px] opacity-60">{message.tool}</div>}
        </div>

        <div className={`w-full flex items-center justify-between gap-3 mt-1 ${ownMessage ? "px-1" : ""}`}>
          <div className="flex items-center gap-2 text-[10px] text-gray-500">
            <span>{getMessageTime(message)}</span>
            {ownMessage && <Check size={12} className="text-purple-300" />}
          </div>
          <button type="button" onClick={(event) => onOpenMenu(event, message)} className="p-1.5 rounded-full text-gray-500 hover:text-white hover:bg-white/10 opacity-60 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition" title="Message options" aria-label="Message options">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>

    </div>
  );
});

function ChatPanel({
  messages = [], setMessages, onSend, onOpenSidebar, onOpenArtifacts,
  onAudioCall, onVideoCall, agentName = "Lynx", isLoading,
  currentUser = { name: "Nicky", avatar: "" }, mode = "assistant",
}) {
  const [input, setInput] = useState("");
  const [pendingMessage, setPendingMessage] = useState(null);
  const [sendError, setSendError] = useState("");
  const [selectedTool, setSelectedTool] = useState("Auto");
  const [toolMenuOpen, setToolMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const selectionMode = selectedIds.length > 0;
  const [files, setFiles] = useState([]);
  const [showWarning, setShowWarning] = useState(() => {
    try { return !localStorage.getItem("ai-warning-seen"); } catch { return true; }
  });
  const [sentAt, setSentAt] = useState(null); // message count when last sent
  const replied = sentAt !== null && messages.slice(sentAt).some((m) => isAssistantMessage(m.role) && m.text);
  const waiting = mode !== "messaging" && (isLoading ?? (sentAt !== null && !replied));
  const welcomeName = currentUser.fullName?.trim().split(/\s+/)[0] || currentUser.name;

  // A chat is new until the user has sent something
  const isNewChat = mode !== "messaging" && !waiting && !pendingMessage && !messages.some((m) => isOwnMessage(m.role));

  const editingTextRef = useRef("");
  const textareaRef = useRef(null);
  const containerRef = useRef(null);
  const fileInputRef = useRef(null);
  const longPressTimer = useRef(null);
  const longPressTriggered = useRef(false);
  const recognitionRef = useRef(null);
  const previousLength = useRef(0);

  // Scroll only when messages are added; edits and deletions do not scroll.
  useEffect(() => {
    const added = messages.length > previousLength.current;
    previousLength.current = messages.length;
    const container = containerRef.current;
    if (added && container) container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (waiting && container) container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, [waiting]);

  useEffect(() => {
    if (!showWarning || mode === "messaging") return;
    try { localStorage.setItem("ai-warning-seen", "true"); } catch { /* storage blocked */ }
    const timer = setTimeout(() => setShowWarning(false), 6000);
    return () => clearTimeout(timer);
  }, [showWarning, mode]);

  useEffect(() => () => {
    clearTimeout(longPressTimer.current);
    recognitionRef.current?.stop();
  }, []);

  // Grow the textarea with its content, including dictated text
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "40px";
    const height = textarea.scrollHeight;
    textarea.style.height = `${Math.min(180, Math.max(40, height))}px`;
    textarea.style.overflowY = height > 180 ? "auto" : "hidden";
  }, [input]);

  const sendInFlightRef = useRef(false);
  const handleSend = async () => {
    if (sendInFlightRef.current) return;
    const text = input.trim();
    if (!text && files.length === 0) return;
    sendInFlightRef.current = true;
    setSendError("");
    setSentAt(messages.length);
    if (text) {
      setPendingMessage({
        id: `pending-${Date.now()}`,
        role: "user",
        text,
        createdAt: new Date().toISOString(),
      });
    }
    setInput("");
    setFiles([]);
    setToolMenuOpen(false);
    let sendFailed = false;
    try {
      await onSend?.(text, selectedTool, files);
    } catch (error) {
      console.error("Unable to send:", error);
      sendFailed = true;
      const detail = error?.response?.data?.message || error?.message;
      setSendError(detail
        ? `Couldn’t send this message: ${detail}`
        : "Couldn’t send this message. Check that the chat service and database are running, then try again.");
    } finally {
      if (!sendFailed) setPendingMessage(null);
      sendInFlightRef.current = false;
      setSentAt(null);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const showMenu = useCallback((message, x, y) => {
    setToolMenuOpen(false);
    setActiveMenu({
      message,
      x: Math.max(8, Math.min(x, window.innerWidth - 200)),
      y: Math.max(8, Math.min(y, window.innerHeight - 210)),
    });
  }, []);

  const openContextMenu = useCallback((event, message) => {
    event.preventDefault();
    event.stopPropagation();
    showMenu(message, event.clientX, event.clientY);
  }, [showMenu]);

  const openButtonMenu = useCallback((event, message) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const above = rect.top - 198;
    showMenu(message, rect.right - 190, above < 8 ? rect.bottom + 8 : above);
  }, [showMenu]);

  const handleTouchStart = useCallback((event, message) => {
    longPressTriggered.current = false;
    const { clientX, clientY } = event.touches[0];
    clearTimeout(longPressTimer.current);
    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      showMenu(message, clientX, clientY);
    }, 550);
  }, [showMenu]);

  const stopLongPress = useCallback(() => clearTimeout(longPressTimer.current), []);

  const changeEditingText = useCallback((value) => {
    editingTextRef.current = value;
    setEditingText(value);
  }, []);

  const startEditing = (message) => {
    setEditingMessageId(message.id);
    changeEditingText(message.text || "");
    setActiveMenu(null);
  };

  const cancelEdit = useCallback(() => {
    setEditingMessageId(null);
    changeEditingText("");
  }, [changeEditingText]);

  const saveEdit = useCallback((id) => {
    const text = editingTextRef.current.trim();
    if (!text || !setMessages) return;
    setMessages((previous) => previous.map((m) => (m.id === id ? { ...m, text, edited: true } : m)));
    cancelEdit();
  }, [setMessages, cancelEdit]);

  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); }
    catch (error) { console.error("Unable to copy:", error); }
  };

  const toggleSelection = useCallback((id) => {
    setSelectedIds((previous) => previous.includes(id) ? previous.filter((x) => x !== id) : [...previous, id]);
    setActiveMenu(null);
  }, []);

  const deleteMessages = (ids) => {
    if (!setMessages) return;
    setMessages((previous) => previous.filter((m) => !ids.includes(m.id)));
    setSelectedIds((previous) => previous.filter((id) => !ids.includes(id)));
    setActiveMenu(null);
  };

  const copySelected = async () => {
    await copyText(messages.filter((m) => selectedIds.includes(m.id)).map((m) => m.text).join("\n\n"));
    setSelectedIds([]);
  };

  const handleRowClick = useCallback((id) => {
    if (longPressTriggered.current) {
      longPressTriggered.current = false;
      return;
    }
    if (selectionMode) toggleSelection(id);
  }, [selectionMode, toggleSelection]);

  const handleFileSelect = (event) => {
    const picked = Array.from(event.target.files || []);
    setFiles((previous) => [...previous, ...picked]);
    event.target.value = "";
  };

  const pickFiles = (accept) => {
    fileInputRef.current.accept = accept;
    fileInputRef.current.click();
    setToolMenuOpen(false);
  };

  const toggleMicrophone = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return alert("Speech recognition is not supported in this browser.");
    if (isListening) {
      recognitionRef.current?.stop();
      return setIsListening(false);
    }
    const recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    const before = input;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results, (result) => result[0].transcript).join("");
      setInput(before ? `${before} ${transcript}` : transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const messaging = mode === "messaging";

  return (
    <div className="relative flex flex-col flex-1 min-w-0 h-full overflow-hidden bg-transparent text-white">
      <header className="relative z-30 shrink-0 h-12 flex items-center justify-between bg-transparent px-3 backdrop-blur-md sm:px-5 md:px-7 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-8 after:bg-gradient-to-b after:from-[#191b21]/35 after:via-[#191b21]/12 after:to-transparent">
        <div className="flex items-center gap-3 min-w-0">
          <button type="button" onClick={onOpenSidebar} className="md:hidden p-2 rounded-xl hover:bg-white/10 transition" aria-label="Open sidebar"><PanelLeft size={21} /></button>
          <img src={WOLF_LOGO} alt="" className="h-7 w-7 shrink-0 object-contain md:hidden" />
          <div className="min-w-0">
            <h2 className="font-semibold text-sm leading-5 truncate">{agentName}</h2>
            <p className="text-[11px] leading-4 text-gray-400">{messaging ? "Messaging" : "AI Assistant"}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <button type="button" onClick={onAudioCall} className={headerButton} title="Audio call"><Phone size={19} /></button>
          <button type="button" onClick={onVideoCall} className={headerButton} title="Video call"><Video size={20} /></button>
          <button type="button" onClick={onOpenArtifacts} className={headerButton} title="Open artifacts"><PanelRight size={20} /></button>
        </div>
      </header>

      {selectionMode && (
        <div className="relative z-50 shrink-0 flex items-center justify-between gap-3 px-5 py-3 bg-[#292530] border-b border-white/10 shadow-lg">
          <span className="text-sm text-gray-200">{selectedIds.length} message(s) selected</span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={copySelected} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-white/10"><Copy size={15} />Copy</button>
            <button type="button" onClick={() => deleteMessages(selectedIds)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10"><Trash2 size={15} />Delete</button>
            <button type="button" onClick={() => setSelectedIds([])} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10" title="Cancel selection"><X size={17} /></button>
          </div>
        </div>
      )}

      <main ref={containerRef} className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 md:px-8 py-5 sm:py-6">
        <div className="max-w-3xl mx-auto w-full min-h-full flex flex-col gap-8 sm:gap-10">
          {isNewChat && (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
              <img src={WOLF_LOGO} alt="" className="h-20 w-20 object-contain opacity-30" />
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{getGreeting()}, {welcomeName}</h1>
              <div className="flex flex-wrap justify-center gap-2">
                {suggestions.map(({ label, tool, icon: SuggestionIcon }) => (
                  <button key={label} type="button" onClick={() => { setSelectedTool(tool); textareaRef.current?.focus(); }}
                    className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-gray-300 hover:bg-[#655174]/30 hover:text-white transition">
                    <SuggestionIcon size={16} className="text-[#d7c2e8]" />{label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {(isNewChat ? [] : [...messages, ...(pendingMessage ? [pendingMessage] : [])]).map((message) => {
            if (waiting && isAssistantMessage(message.role) && !message.text) return null;
            const own = isOwnMessage(message.role);
            const editing = editingMessageId === message.id;
            return (
              <MessageRow
                key={message.id}
                message={message}
                ownMessage={own}
                selected={selectedIds.includes(message.id)}
                editing={editing}
                editingText={editing ? editingText : ""}
                onEditingTextChange={changeEditingText}
                onCancelEdit={cancelEdit}
                onSaveEdit={saveEdit}
                onContextMenu={openContextMenu}
                onTouchStart={handleTouchStart}
                onTouchEnd={stopLongPress}
                onTouchMove={stopLongPress}
                onRowClick={handleRowClick}
                onOpenMenu={openButtonMenu}
              />
            );
          })}
          {sendError && <p role="alert" className="self-end max-w-[85%] rounded-xl border border-red-400/20 bg-red-950/20 px-3 py-2 text-xs text-red-300">{sendError}</p>}
          {waiting && <Thinking />}
        </div>
      </main>

      {activeMenu && (
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => setActiveMenu(null)} />
          <div className="fixed z-[9999] w-[190px] rounded-xl border border-white/10 bg-[#211e27] shadow-2xl p-1.5" style={{ left: activeMenu.x, top: activeMenu.y }}>
            <button type="button" onClick={() => startEditing(activeMenu.message)} className={menuItem}><Pencil size={16} />Edit</button>
            <button type="button" onClick={() => { copyText(activeMenu.message.text || ""); setActiveMenu(null); }} className={menuItem}><Copy size={16} />Copy</button>
            <button type="button" onClick={() => toggleSelection(activeMenu.message.id)} className={menuItem}><MousePointer2 size={16} />Select</button>
            <div className="h-px bg-white/10 my-1" />
            <button type="button" onClick={() => deleteMessages([activeMenu.message.id])} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10"><Trash2 size={16} />Delete</button>
          </div>
        </>
      )}

      <footer className="relative z-40 shrink-0 w-full px-3 sm:px-5 md:px-8 pt-2 pb-4 bg-gradient-to-t from-[#191b21] via-[#191b21]/95 to-transparent">
        <div className="max-w-2xl mx-auto w-full">
          {files.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {files.map((file, index) => (
                <span key={`${file.name}-${index}`} className="flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-[#29282f] px-3 py-1.5 text-xs text-gray-200">
                  <FileText size={14} className="shrink-0 text-[#d7c2e8]" />
                  <span className="max-w-[160px] truncate">{file.name}</span>
                  <button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFiles((all) => all.filter((_, i) => i !== index))} className="text-gray-400 hover:text-white"><X size={13} /></button>
                </span>
              ))}
            </div>
          )}

          <div className="relative flex items-end gap-1 w-full rounded-[24px] border border-white/[0.10] bg-[#29282f] px-2 py-1 shadow-[0_8px_30px_rgba(0,0,0,0.20)] focus-within:border-white/20 transition">
            <div className="relative shrink-0">
              <button type="button" title={messaging ? "Attach file" : "Choose tool"}
                onClick={() => {
                  if (messaging) return fileInputRef.current?.click();
                  setToolMenuOpen((open) => !open);
                  setActiveMenu(null);
                }}
                className="mb-1 w-8 h-8 flex items-center justify-center rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition">
                {messaging ? <Paperclip size={20} /> : <Plus size={22} className={`transition-transform ${toolMenuOpen ? "rotate-45" : ""}`} />}
              </button>
              {toolMenuOpen && !messaging && (
                <div className="absolute bottom-12 left-0 z-[9999] w-[min(14rem,calc(100vw-2rem))] max-h-[60vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#211e27] shadow-2xl p-2">
                  {uploads.map(({ label, accept, icon: UploadIcon }) => (
                    <button key={label} type="button" onClick={() => pickFiles(accept)} className={menuItem}>
                      <UploadIcon size={18} />{label}
                    </button>
                  ))}
                  <div className="my-1 h-px bg-white/10" />
                  <p className="px-3 py-2 text-[11px] text-gray-500">Choose a tool</p>
                  {tools.map(({ name, icon: ToolIcon, description }) => (
                    <button key={name} type="button" onClick={() => { setSelectedTool(name); setToolMenuOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition ${selectedTool === name ? "bg-[#655174]/40 text-white" : "text-gray-300 hover:bg-white/10"}`}>
                      <ToolIcon size={18} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{name}</p>
                        <p className="text-[10px] text-gray-500">{description}</p>
                      </div>
                      {selectedTool === name && <Check size={15} className="text-purple-300" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedTool !== "Auto" && !messaging && (
              <button type="button" onClick={() => setSelectedTool("Auto")} title="Reset tool"
                className="mb-1 flex h-8 shrink-0 items-center gap-1 rounded-full border border-purple-300/10 bg-[#655174]/30 px-2.5 text-xs text-purple-200">
                <span className="max-w-[64px] truncate">{selectedTool}</span><X size={13} />
              </button>
            )}

            <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFileSelect} />
            <textarea ref={textareaRef} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} rows={1}
              placeholder={messaging ? "Write a message..." : `Ask ${agentName} `}
              className="flex-1 min-w-0 min-h-[40px] max-h-[180px] resize-none px-1 bg-transparent text-white text-[15px] leading-6 outline-none placeholder:text-gray-400 py-2 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.25)_transparent]" />
            <button type="button" onClick={toggleMicrophone} className={`mb-1 shrink-0 w-8 h-8 flex items-center justify-center rounded-full transition ${isListening ? "bg-red-500/20 text-red-400" : "text-gray-300 hover:text-white hover:bg-white/10"}`} title={isListening ? "Stop microphone" : "Use microphone"}><Mic size={19} /></button>
            <button type="button" onClick={handleSend} disabled={!input.trim() && files.length === 0} className="mb-1 shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-[#eeeef0] text-[#202024] hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition" title="Send message"><Send size={17} /></button>
          </div>
          {showWarning && !messaging && <p className="text-center text-[10px] text-gray-500 mt-1.5">{agentName} can make mistakes. Check important information.</p>}
        </div>
      </footer>

    </div>
  );
}

export default ChatPanel;
