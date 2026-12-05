import { useState, useEffect } from 'react';
import { Plus, Trash2, Megaphone } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge, Modal, ConfirmDialog } from '../../components/UI';

export default function ManageAnnouncementsPage() {
  const { addToast } = useToast();
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    title: '',
    content: '',
    targetAudience: 'all',
    event: '',
    priority: 'normal',
  });

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements');
      setAnnouncements(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/events?limit=50').then((res) => setEvents(res.data.data || [])).catch(() => {});
    fetchAnnouncements();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, isPublished: true };
      if (payload.targetAudience !== 'event') delete payload.event;
      await api.post('/announcements', payload);
      addToast('Announcement published and notifications dispatched.');
      setModalOpen(false);
      setForm({ title: '', content: '', targetAudience: 'all', event: '', priority: 'normal' });
      fetchAnnouncements();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to publish announcement.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/announcements/${deleteTarget._id}`);
      addToast('Announcement deleted.');
      fetchAnnouncements();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Manage Announcements"
        subtitle="Publish university-wide or event-specific bulletins with automatic in-app notifications."
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Announcement</span>
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : announcements.length === 0 ? (
        <EmptyState title="No announcements" description="Publish an announcement to notify students and coordinators." />
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div key={a._id} className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-base font-semibold text-white">{a.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 capitalize">
                    Audience: {a.targetAudience}
                  </span>
                  <StatusBadge status={a.priority} />
                  <button
                    onClick={() => setDeleteTarget(a)}
                    className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">{a.content}</p>
              <p className="text-xs text-slate-500 mt-3">
                Published {formatDateTime(a.createdAt)} by {a.createdBy?.name}
                {a.event && ` • Event: ${a.event.name}`}
              </p>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Publish Announcement">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Target Audience</label>
              <select
                value={form.targetAudience}
                onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="all">All Users</option>
                <option value="students">Students Only</option>
                <option value="coordinators">Coordinators Only</option>
                <option value="event">Specific Event Participants</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="normal">Normal</option>
                <option value="important">Important</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          {form.targetAudience === 'event' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Select Event *</label>
              <select
                required
                value={form.event}
                onChange={(e) => setForm({ ...form, event: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="">Choose an event...</option>
                {events.map((ev) => (
                  <option key={ev._id} value={ev._id}>{ev.name}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Message Content *</label>
            <textarea
              rows={4}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold">
              Publish
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Announcement"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmText="Delete"
      />
    </DashboardLayout>
  );
}
