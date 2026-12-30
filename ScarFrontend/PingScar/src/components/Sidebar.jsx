import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createPortal } from "react-dom";
import { getCurrentUser, logoutUser } from "../service/auth.service.js";
import { createConversation, getConversation } from "../service/conversation.js";
import { setUserData, clearUser, setLoading } from "../redux/slice/userSlice.js";
import { setConversation, addConversation, clearSelectedConversation, setSelectedConversation } from "../redux/slice/conversationsSlice.js";

// logo, embedded so it cannot fail to load
export const WOLF_LOGO =
  "data:image/png;base64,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";

const ICONS = {
  sidebar: "M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm3 0v16",
  newChat: "M11 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-4M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4 8.5-8.5Z",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  logout: "M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 8l4 4-4 4M20 12H9",
};
const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-300";
const iconButton = `grid h-9 w-9 shrink-0 place-items-center rounded-lg text-gray-300 hover:bg-white/10 hover:text-white ${focusRing}`;

const getId = (chat) => chat?._id ?? chat?.id ?? chat?.conversationId;
const getTitle = (chat) => chat?.title?.trim() || "New chat";
const getData = (response) => response?.data ?? response;
const isAbort = (error) => error?.code === "ERR_CANCELED" || error?.name === "CanceledError" || error?.name === "AbortError";

const Icon = ({ name, className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
    strokeWidth={name === "dots" ? 3 : 1.7} className={className} aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);
const Logo = () => <img src={WOLF_LOGO} alt="" className="h-7 w-7 shrink-0 object-contain" />;

// Same function identity forever, so memoized children don't re-render
function useStable(fn) {
  const ref = useRef(fn);
  useLayoutEffect(() => { ref.current = fn; });
  return useCallback((...args) => ref.current?.(...args), []);
}

const mobileQuery = "(max-width: 767px)";
const subscribe = (notify) => {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};

function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      onClose();
    } catch {
      setError("That didn't work. Please try again.");
      setBusy(false);
    }
  };

  return (
    <dialog ref={ref} onKeyDown={(e) => e.stopPropagation()} onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-white/10 bg-[#211e27] p-6 text-white shadow-2xl backdrop:bg-black/70">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 break-words text-sm text-gray-400">{message}</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" autoFocus disabled={busy} onClick={onClose}
          className={`rounded-full border border-white/10 px-4 py-2 text-sm text-gray-200 hover:bg-white/10 ${focusRing}`}>Cancel</button>
        <button type="button" disabled={busy} onClick={confirm}
          className={`rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60 ${focusRing}`}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}

// Re-renders only when the plan changes
function PlanBadge() {
  const plan = useSelector((state) => state.user?.user?.plan) || "Free";
  return (
    <span className="shrink-0 rounded-full border border-indigo-400/20 bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-300">
      {plan.toLowerCase()}
    </span>
  );
}

const ChatRow = memo(function ChatRow({ chat, active, menuOpen, onSelect, onMenu }) {
  const title = getTitle(chat);
  const highlighted = active || menuOpen;
  return (
    <li className={`group flex items-center rounded-xl border ${highlighted ? "border-white/[0.08] bg-white/[0.075] shadow-[inset_2px_0_0_rgba(231,226,239,0.42)]" : "border-transparent hover:bg-white/[0.045]"}`}>
      <button type="button" onClick={() => onSelect(getId(chat))} title={title} aria-current={active ? "page" : undefined}
        className={`min-w-0 flex-1 truncate rounded-xl px-3 py-2.5 text-left text-[13px] leading-5 ${active ? "font-medium text-white" : "text-gray-300"} ${focusRing}`}>{title}</button>
      <button type="button" onClick={(e) => onMenu(e, chat)} aria-label={`Options for ${title}`} aria-haspopup="menu"
        className={`mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-white/[0.07] hover:text-white focus-visible:opacity-100 group-hover:opacity-100 ${focusRing} ${highlighted ? "opacity-100" : "[@media(hover:hover)]:opacity-0"}`}>
        <Icon name="dots" className="h-4 w-4" />
      </button>
    </li>
  );
});

// Owns the list, menu and delete dialog, so they never re-render the rest
const RecentChats = memo(function RecentChats({ activeId, rail, onSelect, onDelete }) {
  const chats = useSelector((state) => state.conversation?.conversations);
  const [menu, setMenu] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const list = Array.isArray(chats) ? chats : [];

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, [menu]);

  const openMenu = useCallback((event, chat) => {
    const { top, bottom, right } = event.currentTarget.getBoundingClientRect();
    setMenu({ chat, top: bottom + 52 < window.innerHeight ? bottom + 4 : top - 56, left: Math.max(8, right - 176) });
  }, []);

  return (
    <>
      <nav aria-label="Recent chats" className={`mt-5 min-h-0 flex-1 overflow-y-auto px-2 ${rail ? "invisible" : ""}`}>
        <h2 className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">Recent chats</h2>
        {!list.length && <p className="px-2.5 py-2 text-sm text-gray-500">Start a new chat and it will show up here.</p>}
        <ul className="space-y-1 pb-2">
          {list.map((chat) => (
            <ChatRow key={getId(chat)} chat={chat} active={getId(chat) === activeId}
              menuOpen={!!menu && getId(menu.chat) === getId(chat)} onSelect={onSelect} onMenu={openMenu} />
          ))}
        </ul>
      </nav>

      {menu && createPortal(
        <>
          <div className="fixed inset-0 z-[70]" onClick={() => setMenu(null)} />
          <div role="menu" style={{ top: menu.top, left: menu.left }}
            onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setMenu(null); } }}
            className="fixed z-[70] w-44 rounded-xl border border-white/10 bg-[#211e27] p-1.5 shadow-2xl">
            {/* Add more options as extra buttons here */}
            <button type="button" role="menuitem" autoFocus onClick={() => { setDeleting(menu.chat); setMenu(null); }}
              className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-red-400 hover:bg-red-500/10 ${focusRing}`}>
              <Icon name="trash" className="h-4 w-4" />Delete
            </button>
          </div>
        </>,
        document.body
      )}

      {deleting && <ConfirmDialog title="Delete chat?" message={`This will delete “${getTitle(deleting)}”.`} confirmLabel="Delete"
        onConfirm={() => onDelete(getId(deleting))} onClose={() => setDeleting(null)} />}
    </>
  );
});

// Re-renders only when the user changes
const Profile = memo(function Profile({ brandName, rail, onLogout }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user?.user);
  const [confirming, setConfirming] = useState(false);
  const name = user?.name || user?.fullName || user?.userName || user?.email || "User";
  const avatar = user?.avatar || user?.avatarUrl || user?.photoURL;
  const plan = user?.plan || "Free";

  const logout = async () => {
    await logoutUser();
    dispatch(clearUser());
    await onLogout();
  };

  return (
    <>
      <div className={`flex items-center gap-2 border-t border-white/[0.06] p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] ${rail ? "flex-col" : ""}`}>
        <span title={`${name}, ${plan} plan`}
          className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-white/10 bg-[#393440] text-sm font-semibold text-[#d7c2e8]">
          {avatar ? <img src={avatar} alt={name} className="h-full w-full object-cover" /> : name.trim().charAt(0).toUpperCase()}
        </span>
        <div className={`min-w-0 flex-1 leading-tight ${rail ? "hidden" : ""}`}>
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="text-xs text-gray-500">{plan}</p>
        </div>
        <button type="button" onClick={() => setConfirming(true)} aria-label="Log out" title="Log out" className={iconButton}>
          <Icon name="logout" />
        </button>
      </div>
      {confirming && <ConfirmDialog title="Log out?" message={`You'll be signed out of ${brandName} on this device.`}
        confirmLabel="Log out" onConfirm={logout} onClose={() => setConfirming(false)} />}
    </>
  );
});

export default function Sidebar({
  brandName = "Lynx", activeChatId, onNewChat, onSelectChat, onDeleteChat, onLogout,
  mobileOpen: openProp, onMobileOpenChange,
}) {
  const dispatch = useDispatch();
  const hasUser = useSelector((state) => !!state.user?.user);
  const selectedConversationId = useSelector((state) => state.conversation?.selectedConversationId);
  const selectedConversationRef = useRef(selectedConversationId);
  const isMobile = useSyncExternalStore(subscribe, () => window.matchMedia(mobileQuery).matches, () => false);
  const [collapsed, setCollapsed] = useState(() => {
    const saved = window.localStorage.getItem("sidebar-collapsed");
    return saved ? saved === "true" : window.matchMedia("(max-width: 1023px)").matches;
  });
  const [localOpen, setLocalOpen] = useState(false);
  const [localActive, setLocalActive] = useState(null);
  const createRef = useRef(null);
  const mobileOpen = openProp ?? localOpen;
  const rail = collapsed && !isMobile;

  const setMobileOpen = (open) => { setLocalOpen(open); onMobileOpenChange?.(open); };
  const toggle = () => {
    if (isMobile) return setMobileOpen(false);
    setCollapsed(!collapsed);
    window.localStorage.setItem("sidebar-collapsed", String(!collapsed));
  };

  useEffect(() => {
    selectedConversationRef.current = selectedConversationId;
  }, [selectedConversationId]);

  // Load user and chats in parallel, once; abort if unmounted
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const loadUser = async () => {
      if (hasUser) return;
      dispatch(setLoading(true));
      try {
        const data = getData(await getCurrentUser({ signal }));
        if (!signal.aborted) dispatch(setUserData(data?.user ?? data));
      } catch (error) {
        if (signal.aborted || isAbort(error)) return;
        dispatch(clearUser());
        console.error("Unable to load current user:", error);
      }
    };
    const loadChats = async () => {
      try {
        const data = getData(await getConversation({ signal }));
        const items = Array.isArray(data) ? data : data?.conversations;
        if (signal.aborted) return;
        const conversations = Array.isArray(items) ? items : [];
        dispatch(setConversation(conversations));

        const selectedConversationExists = conversations.some(
          (chat) => getId(chat) === selectedConversationRef.current
        );

        if (!selectedConversationExists) {
          let savedId = null;
          try { savedId = window.localStorage.getItem("selected-conversation-id"); } catch { /* storage unavailable */ }
          const preferred = conversations.find((chat) => getId(chat) === savedId) ?? conversations[0];
          const id = getId(preferred);
          if (id) {
            selectedConversationRef.current = id;
            dispatch(setSelectedConversation(id));
            try { window.localStorage.setItem("selected-conversation-id", id); } catch { /* storage unavailable */ }
          } else {
            selectedConversationRef.current = null;
            dispatch(clearSelectedConversation());
            try { window.localStorage.removeItem("selected-conversation-id"); } catch { /* storage unavailable */ }
          }
        }
      } catch (error) {
        if (!signal.aborted && !isAbort(error)) console.error("Unable to load conversations:", error);
      }
    };

    loadUser();
    loadChats();
    return () => controller.abort();
  }, [dispatch]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => createRef.current?.abort(), []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const newChat = async () => {
    setMobileOpen(false);
    if (createRef.current) return; // ignore double clicks
    const controller = (createRef.current = new AbortController());
    try {
      const data = getData(await createConversation({ title: "New chat" }, { signal: controller.signal }));
      const created = data?.conversation ?? data;
      const id = getId(created);
      if (!id) throw new Error("Create conversation returned no id.");
      dispatch(addConversation(created));
      dispatch(setSelectedConversation(id));
      try { window.localStorage.setItem("selected-conversation-id", id); } catch { /* storage unavailable */ }
      setLocalActive(id);
      onNewChat?.(created);
      onSelectChat?.(id);
    } catch (error) {
      if (!controller.signal.aborted && !isAbort(error)) console.error("Unable to create conversation:", error);
    } finally {
      createRef.current = null;
    }
  };

  const selectChat = useStable((id) => {
    if (!id) return;
    dispatch(setSelectedConversation(id));
    try { window.localStorage.setItem("selected-conversation-id", id); } catch { /* storage unavailable */ }
    setLocalActive(id);
    setMobileOpen(false);
    onSelectChat?.(id);
  });
  const deleteChat = useStable((id) => onDeleteChat?.(id));
  const afterLogout = useStable(() => onLogout?.());

  const content = (
    <>
      {isMobile && !mobileOpen && (
        <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open sidebar"
          className={`fixed left-2.5 top-1 z-[55] grid h-10 w-10 place-items-center rounded-xl bg-[#191b21] text-gray-300 hover:text-white ${focusRing}`}>
          <Icon name="sidebar" />
        </button>
      )}
      {mobileOpen && <div onClick={() => setMobileOpen(false)} className="fixed inset-0 z-[60] bg-black/60 md:hidden" />}

      <aside aria-label="Sidebar" onClick={(e) => { if (rail && !e.target.closest("button, dialog")) toggle(); }}
        className={`fixed inset-y-0 left-0 z-[61] flex h-dvh w-72 max-w-[85vw] shrink-0 flex-col border-r border-white/[0.075] bg-[linear-gradient(180deg,#1b1c22_0%,#15161b_100%)] text-[#ececf1] shadow-[8px_0_24px_rgba(0,0,0,0.16)] transition-[width,transform,visibility] duration-200 motion-reduce:transition-none md:sticky md:top-0 md:translate-x-0 ${mobileOpen ? "translate-x-0" : "max-md:invisible max-md:-translate-x-full"} ${rail ? "md:w-14 md:cursor-e-resize" : "md:w-64"}`}>
        <div className={`flex items-center p-3 ${rail ? "justify-center" : "justify-between"}`}>
          {!rail && (
            <div className="flex min-w-0 items-center gap-2 pl-1">
              <Logo />
              <span className="truncate text-base font-semibold tracking-tight">{brandName}</span>
              <PlanBadge />
            </div>
          )}
          <button type="button" onClick={toggle} className={`group ${iconButton}`} aria-expanded={!rail}
            aria-label={rail ? "Open sidebar" : "Close sidebar"} title={rail ? "Open sidebar" : "Close sidebar"}>
            {rail ? (
              <>
                <span className="group-hover:hidden group-focus-visible:hidden"><Logo /></span>
                <span className="hidden group-hover:block group-focus-visible:block"><Icon name="sidebar" /></span>
              </>
            ) : <Icon name="sidebar" />}
          </button>
        </div>

        <div className="px-2.5">
          <button type="button" onClick={newChat} aria-label="New chat" title="New chat"
            className={`flex h-10 w-full items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 text-sm font-medium text-gray-100 transition-colors hover:border-white/[0.12] hover:bg-white/[0.065] ${focusRing}`}>
            <Icon name="newChat" />
            <span className={rail ? "hidden" : ""}>New chat</span>
          </button>
        </div>

        <RecentChats activeId={selectedConversationId ?? activeChatId ?? localActive} rail={rail} onSelect={selectChat} onDelete={deleteChat} />
        <Profile brandName={brandName} rail={rail} onLogout={afterLogout} />
      </aside>
    </>
  );

  // On phones, render on <body> so a hidden parent wrapper can't affect it
  return isMobile ? createPortal(content, document.body) : content;
}
