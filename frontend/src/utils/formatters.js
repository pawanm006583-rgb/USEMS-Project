export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const toInputDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toISOString().split('T')[0];
};

export const STATUS_STYLES = {
  published: 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/35',
  ongoing: 'bg-sky-500/15 text-sky-400 border-sky-500/35',
  completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
  draft: 'bg-zinc-500/15 text-zinc-400 border-zinc-700',
  cancelled: 'bg-red-500/15 text-red-400 border-red-500/35',
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/35',
  approved: 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/35',
  rejected: 'bg-red-500/15 text-red-400 border-red-500/35',
  scheduled: 'bg-sky-500/15 text-sky-400 border-sky-500/35',
  postponed: 'bg-amber-500/15 text-amber-400 border-amber-500/35',
  available: 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/35',
  maintenance: 'bg-amber-500/15 text-amber-400 border-amber-500/35',
  unavailable: 'bg-red-500/15 text-red-400 border-red-500/35',
  active: 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/35',
  inactive: 'bg-zinc-500/15 text-zinc-400 border-zinc-700',
  normal: 'bg-zinc-500/15 text-zinc-300 border-zinc-700',
  important: 'bg-sky-500/15 text-sky-400 border-sky-500/35',
  urgent: 'bg-red-500/15 text-red-400 border-red-500/35',
};
