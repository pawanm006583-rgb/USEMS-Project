import { Loader2, Inbox, AlertTriangle, X } from 'lucide-react';
import { STATUS_STYLES } from '../utils/formatters';

export function LoadingSpinner({ text = 'Loading data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-zinc-400">
      <Loader2 className="w-7 h-7 animate-spin text-[#A3E635] mb-3" />
      <p className="text-xs uppercase tracking-widest font-semibold">{text}</p>
    </div>
  );
}

export function EmptyState({ title = 'No records found', description = 'Try adjusting your filters or create a new entry.', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 text-center bg-[#111114] border border-zinc-800">
      <div className="w-11 h-11 bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5 text-zinc-400" />
      </div>
      <h3 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">{title}</h3>
      <p className="text-xs text-zinc-400 mt-1 max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const style = STATUS_STYLES[key] || 'bg-zinc-500/15 text-zinc-300 border-zinc-700';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${style}`}>
      {status}
    </span>
  );
}

export function StatCard({ title, value, subtitle, icon: Icon, accent = 'lime' }) {
  const accentMap = {
    lime: 'text-[#A3E635] bg-[#A3E635]/10 border-[#A3E635]/25',
    blue: 'text-sky-400 bg-sky-500/10 border-sky-500/25',
    cyan: 'text-[#A3E635] bg-[#A3E635]/10 border-[#A3E635]/25',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
  };
  return (
    <div className="bg-[#111114] border border-zinc-800 hover:border-zinc-700 p-5 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500">{title}</p>
          <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#FAFAFA] mt-1.5 leading-none">
            {value ?? 0}
          </p>
          {subtitle && <p className="text-xs text-zinc-400 mt-1.5">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`w-10 h-10 border flex items-center justify-center shrink-0 ${accentMap[accent] || accentMap.lime}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-7 pb-5 border-b border-zinc-800/90">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[#FAFAFA] leading-none">
          {title}
        </h1>
        {subtitle && <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className={`bg-[#111114] border border-zinc-800 w-full ${maxWidth} max-h-[90vh] flex flex-col shadow-2xl`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <h3 className="font-display text-xl font-bold uppercase tracking-wide text-[#FAFAFA]">{title}</h3>
          <button onClick={onClose} className="text-zinc-400 hover:text-white p-1 hover:bg-zinc-800">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmText = 'Confirm', danger = true }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#111114] border border-zinc-800 max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 flex items-center justify-center shrink-0 border ${danger ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-[#A3E635]/10 border-[#A3E635]/30 text-[#A3E635]'}`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">{title}</h3>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2.5 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-300 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              danger ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-[#A3E635] hover:bg-[#BEF264] text-[#09090B]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
