import { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState } from '../../components/UI';

export default function NotificationsPage() {
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      addToast('All notifications marked as read.');
    } catch {
      addToast('Failed to update notifications.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Notifications"
        subtitle="Stay informed about registration approvals, team requests, and schedule changes."
        actions={
          notifications.some((n) => !n.isRead) && (
            <button
              onClick={markAllRead}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors"
            >
              <CheckCheck className="w-4 h-4 text-cyan-400" />
              <span>Mark All as Read</span>
            </button>
          )
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : notifications.length === 0 ? (
        <EmptyState title="No notifications" description="You're all caught up!" />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && markRead(n._id)}
              className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                n.isRead
                  ? 'bg-[#111827]/70 border-slate-800/80 text-slate-400'
                  : 'bg-[#111827] border-blue-500/40 text-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg mt-0.5 ${n.isRead ? 'bg-slate-800 text-slate-500' : 'bg-blue-500/15 text-blue-400'}`}>
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{n.title}</p>
                    <p className="text-xs text-slate-400 mt-1">{n.message}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] text-slate-500">{formatDateTime(n.createdAt)}</span>
                  {!n.isRead && (
                    <span className="block mt-1 text-[10px] font-semibold text-cyan-400 uppercase">Unread</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
