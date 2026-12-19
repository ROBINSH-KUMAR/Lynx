
import { useNavigate } from "react-router-dom";

import {
  MessageSquare,
  Search,
  Library,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  LogOut,
  LogIn,
  User,
  MoreHorizontal,
  Sparkles,
  X,
} from "lucide-react";

export default function Sidebar({
  collapsed,
  setCollapsed,
  mobile = false,
  onClose,
  isLoggedIn,
  setIsLoggedIn,

  mode = "assistant",
  conversations = [
    { id: 1, title: "What is the current time in India?" },
    { id: 2, title: "Trending men's clothing" },
    { id: 3, title: "Create a React dashboard" },
    { id: 4, title: "Explain JavaScript closures" },
  ],
  users = [
    { id: 1, name: "Alex Morgan", avatar: "" },
    { id: 2, name: "John Smith", avatar: "" },
    { id: 3, name: "Sarah Wilson", avatar: "" },
  ],

  activeConversationId = 1,
  activeUserId,
  currentUser = { name: "Nicky", avatar: "", plan: "Free Plan" },

  onNewChat,
  onSelectConversation,
  onSelectUser,
  onLogout,
}) {
  const navigate = useNavigate();

  const compact = collapsed && !mobile;
  const isAIMode = mode === "assistant" || mode === "ai";

  const navItems = [
    { label: "Search", icon: Search },
    { label: "Library", icon: Library },
    { label: "Settings", icon: Settings },
  ];

  const closeMobile = () => {
    onClose?.();
  };

  const handleLogin = () => {
    closeMobile();
    navigate("/login");
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      setIsLoggedIn?.(false);
    }

    closeMobile();
    navigate("/login");
  };

  const handleNewChat = () => {
    onNewChat?.();
    closeMobile();
  };

  const handleConversation = (conversation) => {
    onSelectConversation?.(conversation);
    closeMobile();
  };

  const handleUser = (user) => {
    onSelectUser?.(user);
    closeMobile();
  };

  return (
    <aside
      className={`
        relative flex h-full shrink-0 flex-col overflow-hidden
        border-r border-white/[0.06]
        bg-[#191b21]
        transition-[width] duration-300 ease-in-out
        ${mobile ? "w-[280px]" : compact ? "w-[72px]" : "w-[260px]"}
      `}
    >
      {/* HEADER */}
      <div className="flex h-[76px] shrink-0 items-center justify-between px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#655174]/30 bg-[#655174]/20">
            <Sparkles size={21} className="text-[#c5a6df]" />
          </div>

          {!compact && (
            <span className="truncate text-xl font-semibold tracking-tight text-white">
              Scar
            </span>
          )}
        </div>

        {mobile ? (
          <button
            onClick={closeMobile}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-white/[0.06] hover:text-white"
            title="Close sidebar"
          >
            <X size={19} />
          </button>
        ) : (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-white/[0.06] hover:text-white"
            title={compact ? "Expand sidebar" : "Collapse sidebar"}
          >
            {compact ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
          </button>
        )}
      </div>

      {/* NEW CHAT */}
      <div className="mb-5 px-3">
        <button
          onClick={handleNewChat}
          title="New Chat"
          className={`
            flex h-11 w-full items-center justify-center gap-3
            rounded-xl border border-[#655174]/30
            bg-[#655174]/20 text-[#e5d5f1]
            transition duration-200
            hover:border-[#8a6da2]/50 hover:bg-[#655174]/35
            active:scale-[0.98]
            ${compact ? "px-0" : "px-4"}
          `}
        >
          <Plus size={19} className="shrink-0" />

          {!compact && (
            <span className="text-sm font-medium">New Chat</span>
          )}
        </button>
      </div>

      {/* MODE CONTENT */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 [scrollbar-width:thin] [scrollbar-color:#393441_transparent]">

        {/* AI MODE: CONVERSATIONS */}
        {isAIMode ? (
          <>
            {!compact && (
              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">
                Your conversations
              </p>
            )}

            <div className="space-y-1">
              {conversations.map((conversation) => {
                const active =
                  conversation.id === activeConversationId;

                return (
                  <button
                    key={conversation.id}
                    onClick={() => handleConversation(conversation)}
                    title={conversation.title}
                    className={`
                      flex w-full items-center gap-3 rounded-xl px-3 py-3
                      text-left transition
                      ${
                        active
                          ? "border border-[#655174]/25 bg-[#655174]/15 text-[#d9c3e9]"
                          : "border border-transparent text-gray-400 hover:bg-white/[0.045] hover:text-gray-200"
                      }
                      ${compact ? "justify-center" : ""}
                    `}
                  >
                    <MessageSquare
                      size={17}
                      className={`shrink-0 ${
                        active ? "text-[#b995d1]" : "text-gray-500"
                      }`}
                    />

                    {!compact && (
                      <>
                        <span className="flex-1 truncate text-xs font-medium">
                          {conversation.title}
                        </span>

                        {active && (
                          <MoreHorizontal
                            size={16}
                            className="shrink-0 text-gray-500"
                          />
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          /* NORMAL MODE: USERS */
          <>
            {!compact && (
              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">
                Messages
              </p>
            )}

            <div className="space-y-1">
              {users.map((user) => {
                const active = user.id === activeUserId;

                return (
                  <button
                    key={user.id}
                    onClick={() => handleUser(user)}
                    title={user.name}
                    className={`
                      flex w-full items-center gap-3 rounded-xl px-3 py-2.5
                      text-left transition
                      ${
                        active
                          ? "border border-[#655174]/25 bg-[#655174]/15"
                          : "border border-transparent hover:bg-white/[0.045]"
                      }
                      ${compact ? "justify-center" : ""}
                    `}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[#655174]/30 text-sm font-semibold text-[#e5d5f1]">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        user.name?.charAt(0)?.toUpperCase() || "U"
                      )}
                    </div>

                    {!compact && (
                      <span
                        className={`flex-1 truncate text-xs font-medium ${
                          active ? "text-[#e5d5f1]" : "text-gray-300"
                        }`}
                      >
                        {user.name}
                      </span>
                    )}

                    {!compact && active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#b995d1]" />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* GENERAL NAVIGATION */}
        <div className="mt-7 space-y-1">
          {!compact && (
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">
              Workspace
            </p>
          )}

          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={closeMobile}
              title={label}
              className={`
                flex w-full items-center gap-3 rounded-xl px-3 py-3
                text-gray-500 transition
                hover:bg-white/[0.045] hover:text-gray-200
                ${compact ? "justify-center" : ""}
              `}
            >
              <Icon size={18} className="shrink-0" />

              {!compact && (
                <span className="text-xs font-medium">{label}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* BOTTOM PROFILE */}
      <div className="shrink-0 border-t border-white/[0.07] p-3">
        <div className="flex items-center gap-2.5">

          {/* AVATAR */}
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#655174]/40 bg-gradient-to-br from-[#665078] to-[#392c49] text-sm font-semibold text-white">
            {isLoggedIn && currentUser.avatar ? (
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-full w-full object-cover"
              />
            ) : isLoggedIn ? (
              currentUser.name?.charAt(0)?.toUpperCase() || "U"
            ) : (
              <User size={19} />
            )}
          </div>

          {/* USER DETAILS */}
          {!compact && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-gray-200">
                {isLoggedIn ? currentUser.name : "Guest User"}
              </p>

              <p className="truncate text-[10px] text-gray-500">
                {isLoggedIn ? currentUser.plan : "Not logged in"}
              </p>
            </div>
          )}

          {/* LOGIN / LOGOUT ICON */}
          <button
            onClick={isLoggedIn ? handleLogout : handleLogin}
            title={isLoggedIn ? "Logout" : "Login"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white/[0.07] hover:text-white"
          >
            {isLoggedIn ? (
              <LogOut size={17} />
            ) : (
              <LogIn size={17} />
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
