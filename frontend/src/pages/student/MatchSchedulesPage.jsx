import { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge } from '../../components/UI';

export default function MatchSchedulesPage() {
  const [matches, setMatches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sportCategory, setSportCategory] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/categories?activeOnly=true').then((res) => setCategories(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (sportCategory) params.append('sportCategory', sportCategory);
    if (statusFilter) params.append('status', statusFilter);
    api
      .get(`/matches?${params.toString()}`)
      .then((res) => setMatches(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [sportCategory, statusFilter]);

  return (
    <DashboardLayout>
      <PageHeader title="Match Schedules & Fixtures" subtitle="View upcoming and ongoing university sports fixtures." />

      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 mb-6 flex flex-wrap gap-3">
        <select
          value={sportCategory}
          onChange={(e) => setSportCategory(e.target.value)}
          className="px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
        >
          <option value="">All Sports</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="postponed">Postponed</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : matches.length === 0 ? (
        <EmptyState title="No matches found" description="No fixtures match your selected filters." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((m) => {
            const sideA = m.participantType === 'team' ? m.teamA?.name : m.playerA?.name;
            const sideB = m.participantType === 'team' ? m.teamB?.name : m.playerB?.name;
            return (
              <div key={m._id} className="bg-[#111827] border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    {m.sportCategory?.name} • {m.event?.name}
                  </span>
                  <StatusBadge status={m.status} />
                </div>
                <h3 className="text-base font-semibold text-white">{m.title}</h3>
                <div className="my-3 py-2.5 px-3 rounded-lg bg-[#0B1120] border border-slate-800 flex items-center justify-between text-sm font-medium">
                  <span className="text-slate-200">{sideA || 'TBD'}</span>
                  <span className="text-xs text-slate-500 px-2">VS</span>
                  <span className="text-slate-200">{sideB || 'TBD'}</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-400" /> {formatDate(m.matchDate)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" /> {m.startTime} – {m.endTime}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" /> {m.venue?.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
