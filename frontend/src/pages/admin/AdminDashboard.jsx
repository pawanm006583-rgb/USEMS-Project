import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Calendar,
  Clock,
  ClipboardList,
  Shield,
  Swords,
  Trophy,
  MapPin,
  Check,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { StatCard, PageHeader, LoadingSpinner, StatusBadge } from '../../components/UI';

const PIE_COLORS = ['#A3E635', '#38BDF8', '#10B981', '#F59E0B', '#E4E4E7', '#EC4899', '#6366F1', '#14B8A6'];

export default function AdminDashboard() {
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/analytics/admin-dashboard');
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const quickReview = async (id, status) => {
    try {
      await api.put(`/registrations/${id}/review`, { status });
      addToast(`Registration ${status}.`);
      fetchDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Review failed.', 'error');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner text="Loading university sports analytics..." />
      </DashboardLayout>
    );
  }

  const s = data?.stats || {};
  const charts = data?.charts || {};

  return (
    <DashboardLayout>
      <PageHeader
        title="Athletics Command Center"
        subtitle="Real-time overview of events, student registrations, teams, venues, and match operations."
        actions={
          <>
            <Link
              to="/admin/events"
              className="px-4 py-2.5 bg-[#A3E635] hover:bg-[#BEF264] text-[#09090B] text-xs font-extrabold uppercase tracking-[0.14em] transition-colors"
            >
              Manage Events
            </Link>
            <Link
              to="/admin/reports"
              className="px-4 py-2.5 bg-[#111114] border border-zinc-700 hover:border-[#A3E635] text-zinc-200 text-xs font-bold uppercase tracking-[0.14em] transition-colors"
            >
              View Reports
            </Link>
          </>
        }
      />

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Registered Students" value={s.totalStudents} icon={Users} accent="lime" />
        <StatCard title="Total Sports Events" value={s.totalEvents} icon={Calendar} accent="blue" />
        <StatCard title="Upcoming Events" value={s.upcomingEvents} icon={Clock} accent="lime" />
        <StatCard title="Pending Approvals" value={s.pendingRegistrations} icon={ClipboardList} accent="amber" />
        <StatCard title="Active Teams" value={s.activeTeams} icon={Shield} accent="emerald" />
        <StatCard title="Total Matches" value={s.totalMatches} icon={Swords} accent="blue" />
        <StatCard title="Completed Matches" value={s.completedMatches} icon={Trophy} accent="emerald" />
        <StatCard title="Available Venues" value={s.availableVenues} icon={MapPin} accent="lime" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#111114] border border-zinc-800 p-5">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-300 mb-4">
            Participation by Sport
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.participationBySport || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis dataKey="sport" stroke="#71717A" fontSize={11} />
                <YAxis stroke="#71717A" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#09090B', border: '1px solid #27272A', fontSize: '12px' }}
                />
                <Bar dataKey="approved" name="Approved" fill="#A3E635" />
                <Bar dataKey="pending" name="Pending" fill="#38BDF8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#111114] border border-zinc-800 p-5">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-300 mb-4">
            Registration Trend
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.registrationTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis dataKey="date" stroke="#71717A" fontSize={11} />
                <YAxis stroke="#71717A" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#09090B', border: '1px solid #27272A', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="registrations" name="Total" stroke="#A3E635" fill="#A3E635" fillOpacity={0.18} />
                <Area type="monotone" dataKey="approved" name="Approved" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#111114] border border-zinc-800 p-5">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-zinc-300 mb-4">
            Events by Sport Category
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.sportDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {(charts.sportDistribution || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#09090B', border: '1px solid #27272A', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pending Approvals & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-[#111114] border border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
            <h3 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
              Pending Registration Approvals
            </h3>
            <Link to="/admin/registrations" className="text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline">
              View all
            </Link>
          </div>
          {!data?.pendingApprovals?.length ? (
            <p className="text-sm text-zinc-400 py-6 text-center">No pending registrations to review.</p>
          ) : (
            <div className="space-y-3">
              {data.pendingApprovals.map((reg) => (
                <div key={reg._id} className="p-3 bg-[#09090B] border border-zinc-800 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#FAFAFA] truncate">{reg.student?.name}</p>
                    <p className="text-xs text-zinc-400 truncate">
                      {reg.event?.name} • {reg.student?.department || 'Student'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => quickReview(reg._id, 'approved')}
                      className="p-1.5 bg-[#A3E635]/15 text-[#A3E635] hover:bg-[#A3E635]/25"
                      title="Approve"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => quickReview(reg._id, 'rejected')}
                      className="p-1.5 bg-red-500/15 text-red-400 hover:bg-red-500/25"
                      title="Reject"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#111114] border border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
            <h3 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
              Upcoming Event Schedule
            </h3>
            <Link to="/admin/events" className="text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline">
              Manage
            </Link>
          </div>
          {!data?.upcomingEvents?.length ? (
            <p className="text-sm text-zinc-400 py-6 text-center">No upcoming events scheduled.</p>
          ) : (
            <div className="space-y-3">
              {data.upcomingEvents.map((ev) => (
                <div key={ev._id} className="p-3 bg-[#09090B] border border-zinc-800 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#FAFAFA] truncate">{ev.name}</p>
                    <p className="text-xs text-zinc-400">
                      {ev.sportCategory?.name} • {ev.venue?.name} • {formatDate(ev.eventStartDate)}
                    </p>
                  </div>
                  <StatusBadge status={ev.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Registrations & Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#111114] border border-zinc-800 p-5">
          <h3 className="font-display text-xl font-bold uppercase text-[#FAFAFA] mb-4 pb-3 border-b border-zinc-800">
            Recent Registrations
          </h3>
          <div className="space-y-2.5">
            {(data?.recentRegistrations || []).map((r) => (
              <div key={r._id} className="flex items-center justify-between text-xs py-2 border-b border-zinc-800/80 last:border-0">
                <div>
                  <span className="text-[#FAFAFA] font-semibold">{r.student?.name}</span>
                  <span className="text-zinc-400 block">{r.event?.name}</span>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#111114] border border-zinc-800 p-5">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
            <h3 className="font-display text-xl font-bold uppercase text-[#FAFAFA]">
              Activity Timeline
            </h3>
            <Link to="/admin/logs" className="text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline">
              Full logs
            </Link>
          </div>
          <div className="space-y-2.5">
            {(data?.recentLogs || []).map((log) => (
              <div key={log._id} className="text-xs py-2 border-b border-zinc-800/80 last:border-0">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#A3E635] tracking-wider">{log.action}</span>
                  <span className="text-zinc-500">{formatDateTime(log.createdAt)}</span>
                </div>
                <p className="text-zinc-300 mt-0.5">{log.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
