import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, CheckCircle2, Clock, Users, Bell, Calendar, MapPin, Megaphone } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatters';
import { StatCard, PageHeader, LoadingSpinner, StatusBadge } from '../../components/UI';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics/student-dashboard')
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

  const stats = data?.stats || {};

  return (
    <DashboardLayout>
      <PageHeader
        title={`Welcome, ${user?.name || 'Athlete'}`}
        subtitle="Track your championship entries, university squads, upcoming fixtures, and athletics notices."
        actions={
          <Link
            to="/student/events"
            className="px-4 py-2.5 bg-[#A3E635] hover:bg-[#BEF264] text-[#09090B] text-xs font-extrabold uppercase tracking-[0.14em] transition-colors"
          >
            Browse Events
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard title="Registrations" value={stats.totalRegistrations} icon={ClipboardCheck} accent="lime" />
        <StatCard title="Approved" value={stats.approvedRegistrations} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Pending" value={stats.pendingRegistrations} icon={Clock} accent="amber" />
        <StatCard title="My Teams" value={stats.myTeams} icon={Users} accent="blue" />
        <StatCard title="Unread Alerts" value={stats.unreadNotifications} icon={Bell} accent="lime" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#111114] border border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
            <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">My Upcoming Matches</h2>
            <Link to="/student/matches" className="text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline">
              View all
            </Link>
          </div>
          {!data?.upcomingMatches?.length ? (
            <p className="text-sm text-zinc-400 py-6 text-center">No upcoming matches scheduled for your teams or individual entries.</p>
          ) : (
            <div className="space-y-3">
              {data.upcomingMatches.map((m) => (
                <div key={m._id} className="p-3.5 bg-[#09090B] border border-zinc-800">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#FAFAFA]">{m.title}</p>
                    <StatusBadge status={m.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#A3E635]" />
                      {formatDate(m.matchDate)} • {m.startTime}–{m.endTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-sky-400" />
                      {m.venue?.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#111114] border border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
            <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">Recent Registrations</h2>
            <Link to="/student/registrations" className="text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline">
              Manage
            </Link>
          </div>
          {!data?.recentRegistrations?.length ? (
            <p className="text-sm text-zinc-400 py-6 text-center">You have not registered for any events yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentRegistrations.map((r) => (
                <div key={r._id} className="p-3.5 bg-[#09090B] border border-zinc-800 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#FAFAFA]">{r.event?.name}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {r.event?.sportCategory?.name} • {formatDate(r.event?.eventStartDate)}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 bg-[#111114] border border-zinc-800 p-5">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
          <h2 className="font-display text-xl font-bold uppercase text-[#FAFAFA] flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#A3E635]" />
            Recent Announcements
          </h2>
          <Link to="/student/announcements" className="text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline">
            View all
          </Link>
        </div>
        {!data?.announcements?.length ? (
          <p className="text-sm text-zinc-400">No announcements available.</p>
        ) : (
          <div className="divide-y divide-zinc-800">
            {data.announcements.map((a) => (
              <div key={a._id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#FAFAFA]">{a.title}</p>
                  <StatusBadge status={a.priority} />
                </div>
                <p className="text-xs text-zinc-400 mt-1">{a.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
