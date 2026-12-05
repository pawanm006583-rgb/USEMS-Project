import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState } from '../../components/UI';

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [entityType, setEntityType] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = entityType ? `?entityType=${entityType}` : '';
    api
      .get(`/analytics/logs${params}`)
      .then((res) => setLogs(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [entityType]);

  return (
    <DashboardLayout>
      <PageHeader title="System Activity Logs" subtitle="Audit trail of administrative, coordinator, and student actions." />

      <div className="mb-5">
        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="px-3 py-2 bg-[#111827] border border-slate-800 rounded-lg text-sm text-white"
        >
          <option value="">All Entities</option>
          <option value="User">Users</option>
          <option value="Event">Events</option>
          <option value="Registration">Registrations</option>
          <option value="Team">Teams</option>
          <option value="Venue">Venues</option>
          <option value="Match">Matches</option>
          <option value="Announcement">Announcements</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : logs.length === 0 ? (
        <EmptyState title="No activity logs" description="No recorded system actions match this filter." />
      ) : (
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0F172A] text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Entity</th>
                  <th className="px-5 py-3.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span className="text-white font-medium">{log.user?.name || 'System'}</span>
                      {log.user?.role && <span className="block text-slate-500 capitalize">{log.user.role}</span>}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-cyan-400">{log.action}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-300">{log.entityType}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-300">{log.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
