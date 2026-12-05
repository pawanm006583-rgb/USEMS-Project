import { useState, useEffect } from 'react';
import { Megaphone } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge } from '../../components/UI';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/announcements')
      .then((res) => setAnnouncements(res.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <PageHeader title="Official Announcements" subtitle="University sports bulletins, schedule updates, and notices." />

      {loading ? (
        <LoadingSpinner />
      ) : announcements.length === 0 ? (
        <EmptyState title="No announcements" description="There are no announcements published right now." />
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div key={a._id} className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-base font-semibold text-white">{a.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={a.priority} />
                  <span className="text-xs text-slate-500">{formatDateTime(a.createdAt)}</span>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{a.content}</p>
              <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                <span>Posted by: {a.createdBy?.name || 'Administration'}</span>
                {a.event && <span className="text-cyan-400">Event: {a.event.name}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
