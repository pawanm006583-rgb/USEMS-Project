import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ClipboardList, Swords, Trophy, MapPin } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { StatCard, PageHeader, LoadingSpinner, StatusBadge } from '../../components/UI';

export default function CoordinatorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/coordinator-dashboard')
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner />
      </DashboardLayout>
    );
  }

  const s = data?.stats || {};

  return (
    <DashboardLayout>
      <PageHeader
        title="Coordinator Command"
        subtitle="Manage your assigned tournaments, review participant registrations, and submit match results."
        actions={
          <Link
            to="/coordinator/results"
            className="px-4 py-2.5 bg-[#A3E635] hover:bg-[#BEF264] text-[#09090B] text-xs font-extrabold uppercase tracking-[0.14em] transition-colors"
          >
            Submit Match Results
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Assigned Events" value={s.assignedEvents} icon={Calendar} accent="lime" />
        <StatCard title="Pending Approvals" value={s.pendingRegistrations} icon={ClipboardList} accent="amber" />
        <StatCard title="Upcoming Matches" value={s.upcomingMatches} icon={Swords} accent="blue" />
        <StatCard title="Completed Matches" value={s.completedMatches} icon={Trophy} accent="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#111114] border border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
            <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">Assigned Events</h2>
            <Link to="/coordinator/events" className="text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline">
              View all
            </Link>
          </div>
          {!data?.assignedEvents?.length ? (
            <p className="text-sm text-zinc-400 py-6 text-center">No events currently assigned to you.</p>
          ) : (
            <div className="space-y-3">
              {data.assignedEvents.map((ev) => (
                <div key={ev._id} className="p-3.5 bg-[#09090B] border border-zinc-800 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#FAFAFA]">{ev.name}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {ev.sportCategory?.name} • {ev.venue?.name} • {formatDate(ev.eventStartDate)}
                    </p>
                  </div>
                  <StatusBadge status={ev.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#111114] border border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
            <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">Upcoming Assigned Matches</h2>
            <Link to="/coordinator/matches" className="text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline">
              Manage schedules
            </Link>
          </div>
          {!data?.upcomingMatches?.length ? (
            <p className="text-sm text-zinc-400 py-6 text-center">No upcoming matches assigned.</p>
          ) : (
            <div className="space-y-3">
              {data.upcomingMatches.map((m) => (
                <div key={m._id} className="p-3.5 bg-[#09090B] border border-zinc-800">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[#FAFAFA]">{m.title}</p>
                    <StatusBadge status={m.status} />
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 flex items-center gap-3">
                    <span>{formatDate(m.matchDate)} ({m.startTime}–{m.endTime})</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-[#A3E635]" /> {m.venue?.name}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
