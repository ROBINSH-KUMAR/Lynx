
import {
  PanelRightClose,
  FileText,
  Code,
  Image,
  FileCode,
  Plus,
  ChevronRight,
} from "lucide-react";

const artifacts = [
  { id: 1, name: "Project Overview", type: "Document", icon: FileText },
  { id: 2, name: "React Component", type: "Code", icon: Code },
  { id: 3, name: "UI Design", type: "Image", icon: Image },
  { id: 4, name: "API Structure", type: "Code", icon: FileCode },
];

export default function ArtifactsPanel({
  collapsed,
  setCollapsed,
  mobile = false,
  onClose,
}) {
  return (
    <aside
      className={`h-full flex flex-col bg-[#17181e]/95 border-l border-white/10
        transition-all duration-300 overflow-hidden
        ${mobile ? "w-[280px]" : collapsed ? "w-[68px]" : "w-[310px]"}`}
    >
      {/* Header */}
      <div className="h-[72px] flex items-center justify-between px-4 border-b border-white/10 shrink-0">
        {(!collapsed || mobile) && (
          <h2 className="text-white font-semibold text-sm whitespace-nowrap">
            Artifacts
          </h2>
        )}

        {!mobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 ml-auto"
            title="Toggle artifacts panel"
          >
            <PanelRightClose size={19} />
          </button>
        )}

        {mobile && (
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <PanelRightClose size={19} />
          </button>
        )}
      </div>

      {/* Add Artifact */}
      <div className="p-3">
        <button
          onClick={onClose}
          title="New artifact"
          className={`w-full flex items-center gap-3 p-3 rounded-xl border border-dashed border-white/15 text-gray-400 hover:text-cyan-400 hover:border-cyan-500/40 hover:bg-cyan-500/5 transition
            ${collapsed && !mobile ? "justify-center" : ""}`}
        >
          <Plus size={19} />
          {(!collapsed || mobile) && (
            <span className="text-sm">New Artifact</span>
          )}
        </button>
      </div>

      {/* Artifact List */}
      <div className="flex-1 overflow-y-auto px-3">
        {(!collapsed || mobile) && (
          <p className="text-[11px] uppercase tracking-widest text-gray-600 px-2 py-3">
            Recent Artifacts
          </p>
        )}

        <div className="space-y-2">
          {artifacts.map(({ id, name, type, icon: Icon }) => (
            <button
              key={id}
              title={name}
              onClick={onClose}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-left
                hover:bg-white/[0.07] transition
                ${collapsed && !mobile ? "justify-center" : ""}`}
            >
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
                <Icon size={18} />
              </div>

              {(!collapsed || mobile) && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-200 truncate">{name}</p>
                  <p className="text-xs text-gray-600 mt-1">{type}</p>
                </div>
              )}

              {(!collapsed || mobile) && (
                <ChevronRight size={15} className="text-gray-600" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Info */}
      <div className="border-t border-white/10 p-4">
        {(!collapsed || mobile) && (
          <p className="text-xs text-gray-600 text-center">
            Your generated content appears here.
          </p>
        )}
      </div>
    </aside>
  );
}
