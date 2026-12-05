import { useState, useEffect } from 'react';
import { Download, Search, Filter } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, LoadingSpinner, StatusBadge } from '../../components/UI';

export default function ReportsAnalyticsPage() {
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (search) params.append('search', search);
      const res = await api.get(`/analytics/reports?${params.toString()}`);
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchReports, 250);
    return () => clearTimeout(t);
  }, [startDate, endDate, search]);

  const handleExportCsv = async (type) => {
    try {
      const res = await api.get(`/analytics/export-csv?type=${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `usems_${type}_report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      addToast(`Exported ${type} CSV report.`);
    } catch {
      addToast('Failed to export CSV.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Comprehensive participation metrics, venue utilization, team performance, and CSV exports."
        actions={
          <>
            <button
              onClick={() => handleExportCsv('registrations')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
            >
              <Download className="w-4 h-4" />
              <span>Export Registrations CSV</span>
            </button>
            <button
              onClick={() => handleExportCsv('matches')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              <span>Export Matches CSV</span>
            </button>
          </>
        }
      />

      {/* Filters */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 mb-6 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search event or sport..."
            className="w-full pl-9 pr-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
          />
        </div>
        <div>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-6">
          {/* Approval Stats & Venue Usage */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Registration Approval Breakdown</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.approvalStats || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="status" stroke="#94A3B8" fontSize={12} />
                    <YAxis stroke="#94A3B8" fontSize={12} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Bar dataKey="count" name="Registrations" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Venue Utilization</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-400 uppercase border-b border-slate-800">
                    <tr>
                      <th className="py-2.5">Venue</th>
                      <th className="py-2.5">Location</th>
                      <th className="py-2.5">Matches</th>
                      <th className="py-2.5">Completed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {(data?.venueUsage || []).map((v) => (
                      <tr key={v.venueName}>
                        <td className="py-2.5 font-medium text-white">{v.venueName}</td>
                        <td className="py-2.5 text-slate-400">{v.location}</td>
                        <td className="py-2.5 text-cyan-400 font-semibold">{v.matchCount}</td>
                        <td className="py-2.5 text-emerald-400">{v.completedCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Event-wise Registrations */}
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
            <h3 className="text-base font-semibold text-white mb-4">Event-wise Participation Summary</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-3 pr-4">Event</th>
                    <th className="py-3 pr-4">Sport</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Total</th>
                    <th className="py-3 pr-4">Approved</th>
                    <th className="py-3 pr-4">Pending</th>
                    <th className="py-3">Rejected</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {(data?.eventWiseRegistrations || []).map((ev) => (
                    <tr key={ev.eventId}>
                      <td className="py-3 pr-4 font-medium text-white">{ev.eventName}</td>
                      <td className="py-3 pr-4 text-slate-300">{ev.sportName}</td>
                      <td className="py-3 pr-4"><StatusBadge status={ev.status} /></td>
                      <td className="py-3 pr-4 text-white font-semibold">{ev.total}</td>
                      <td className="py-3 pr-4 text-emerald-400">{ev.approved}</td>
                      <td className="py-3 pr-4 text-amber-400">{ev.pending}</td>
                      <td className="py-3 text-red-400">{ev.rejected}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Team Performance */}
          {data?.teamPerformance?.length > 0 && (
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <h3 className="text-base font-semibold text-white mb-4">Team Performance Summary</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-3 pr-4">Team</th>
                      <th className="py-3 pr-4">Sport</th>
                      <th className="py-3 pr-4">Played</th>
                      <th className="py-3 pr-4">Won</th>
                      <th className="py-3 pr-4">Draw</th>
                      <th className="py-3">Lost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {data.teamPerformance.map((t) => (
                      <tr key={t.teamName}>
                        <td className="py-3 pr-4 font-medium text-white">{t.teamName}</td>
                        <td className="py-3 pr-4 text-slate-300">{t.sport}</td>
                        <td className="py-3 pr-4 text-slate-300">{t.played}</td>
                        <td className="py-3 pr-4 text-emerald-400 font-semibold">{t.won}</td>
                        <td className="py-3 pr-4 text-slate-400">{t.draw}</td>
                        <td className="py-3 text-red-400">{t.lost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
