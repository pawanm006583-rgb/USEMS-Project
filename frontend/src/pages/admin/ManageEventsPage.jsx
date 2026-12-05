import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Users, Search } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, toInputDate } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge, Modal, ConfirmDialog } from '../../components/UI';

const INITIAL_FORM = {
  name: '',
  sportCategory: '',
  description: '',
  eventType: 'team',
  registrationStartDate: '',
  registrationDeadline: '',
  eventStartDate: '',
  eventEndDate: '',
  venue: '',
  maxParticipants: 16,
  eligibilityCriteria: 'Open to all enrolled university students with valid student ID.',
  rules: 'Standard inter-university tournament rules apply.',
  status: 'draft',
  coordinator: '',
};

export default function ManageEventsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [participantsModal, setParticipantsModal] = useState({ open: false, eventName: '', list: [] });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (!isAdmin) params.append('coordinatorId', 'me');
      if (search) params.append('search', search);
      const res = await api.get(`/events?${params.toString()}`);
      setEvents(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/venues'),
      isAdmin ? api.get('/users?role=coordinator&limit=50') : Promise.resolve({ data: { data: [] } }),
    ]).then(([catRes, venRes, coordRes]) => {
      setCategories(catRes.data.data || []);
      setVenues(venRes.data.data || []);
      setCoordinators(coordRes.data.data || []);
    });
  }, [isAdmin]);

  useEffect(() => {
    const t = setTimeout(fetchEvents, 250);
    return () => clearTimeout(t);
  }, [search]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...INITIAL_FORM,
      sportCategory: categories[0]?._id || '',
      venue: venues[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditingId(ev._id);
    setForm({
      name: ev.name,
      sportCategory: ev.sportCategory?._id || '',
      description: ev.description,
      eventType: ev.eventType,
      registrationStartDate: toInputDate(ev.registrationStartDate),
      registrationDeadline: toInputDate(ev.registrationDeadline),
      eventStartDate: toInputDate(ev.eventStartDate),
      eventEndDate: toInputDate(ev.eventEndDate),
      venue: ev.venue?._id || '',
      maxParticipants: ev.maxParticipants,
      eligibilityCriteria: ev.eligibilityCriteria,
      rules: ev.rules,
      status: ev.status,
      coordinator: ev.coordinator?._id || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, form);
        addToast('Event updated successfully.');
      } else {
        await api.post('/events', form);
        addToast('Event created successfully.');
      }
      setModalOpen(false);
      fetchEvents();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save event.', 'error');
    }
  };

  const handleStatusQuickChange = async (ev, nextStatus) => {
    try {
      await api.put(`/events/${ev._id}`, { status: nextStatus });
      addToast(`Event marked as ${nextStatus}.`);
      fetchEvents();
    } catch (err) {
      addToast(err.response?.data?.message || 'Status update failed.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/events/${deleteTarget._id}`);
      addToast('Event deleted.');
      fetchEvents();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const viewParticipants = async (ev) => {
    try {
      const res = await api.get(`/events/${ev._id}/participants`);
      setParticipantsModal({ open: true, eventName: ev.name, list: res.data.data || [] });
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load participants.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title={isAdmin ? 'Manage Sports Events' : 'Assigned Events'}
        subtitle={
          isAdmin
            ? 'Create, publish, edit, cancel, or delete university sports events.'
            : 'View your assigned events and manage registered participants.'
        }
        actions={
          isAdmin && (
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Event</span>
            </button>
          )
        }
      />

      <div className="mb-5 relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events..."
          className="w-full pl-9 pr-3 py-2 bg-[#111827] border border-slate-800 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : events.length === 0 ? (
        <EmptyState title="No events found" description="Create a new sports event to get started." />
      ) : (
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0F172A] text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Sport / Type</th>
                  <th className="px-5 py-3.5">Dates</th>
                  <th className="px-5 py-3.5">Venue</th>
                  <th className="px-5 py-3.5">Capacity</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {events.map((ev) => (
                  <tr key={ev._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{ev.name}</p>
                      <p className="text-xs text-slate-400">
                        Coord: {ev.coordinator?.name || 'Unassigned'}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-300">
                      <span>{ev.sportCategory?.name}</span>
                      <span className="block text-xs text-slate-400 capitalize">{ev.eventType}</span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-300">
                      <span>Start: {formatDate(ev.eventStartDate)}</span>
                      <span className="block text-slate-400">Deadline: {formatDate(ev.registrationDeadline)}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-300 text-xs">{ev.venue?.name}</td>
                    <td className="px-5 py-4 text-slate-300 text-xs">
                      {ev.registeredCount || 0} / {ev.maxParticipants}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={ev.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => viewParticipants(ev)}
                          className="p-1.5 rounded-lg text-cyan-400 hover:bg-cyan-500/10"
                          title="View Participants"
                        >
                          <Users className="w-4 h-4" />
                        </button>
                        {isAdmin && ev.status === 'draft' && (
                          <button
                            onClick={() => handleStatusQuickChange(ev, 'published')}
                            className="px-2 py-1 rounded text-xs font-medium bg-blue-600/20 text-blue-300 hover:bg-blue-600/30"
                          >
                            Publish
                          </button>
                        )}
                        {isAdmin && ev.status === 'published' && (
                          <button
                            onClick={() => handleStatusQuickChange(ev, 'draft')}
                            className="px-2 py-1 rounded text-xs font-medium bg-slate-700 text-slate-300 hover:bg-slate-600"
                          >
                            Unpublish
                          </button>
                        )}
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => openEdit(ev)}
                              className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(ev)}
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Sports Event' : 'Create Sports Event'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Event Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Sport Category *</label>
              <select
                required
                value={form.sportCategory}
                onChange={(e) => setForm({ ...form, sportCategory: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Event Type *</label>
              <select
                value={form.eventType}
                onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="team">Team</option>
                <option value="individual">Individual</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Venue *</label>
              <select
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                {venues.map((v) => (
                  <option key={v._id} value={v._id}>{v.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Max Participants *</label>
              <input
                type="number"
                required
                min={2}
                value={form.maxParticipants}
                onChange={(e) => setForm({ ...form, maxParticipants: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Coordinator</label>
              <select
                value={form.coordinator}
                onChange={(e) => setForm({ ...form, coordinator: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="">Unassigned</option>
                {coordinators.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Reg. Start *</label>
              <input
                type="date"
                required
                value={form.registrationStartDate}
                onChange={(e) => setForm({ ...form, registrationStartDate: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Reg. Deadline *</label>
              <input
                type="date"
                required
                value={form.registrationDeadline}
                onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Event Start *</label>
              <input
                type="date"
                required
                value={form.eventStartDate}
                onChange={(e) => setForm({ ...form, eventStartDate: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Event End *</label>
              <input
                type="date"
                required
                value={form.eventEndDate}
                onChange={(e) => setForm({ ...form, eventEndDate: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description *</label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Eligibility Criteria</label>
              <textarea
                rows={2}
                value={form.eligibilityCriteria}
                onChange={(e) => setForm({ ...form, eligibilityCriteria: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Rules &amp; Instructions</label>
              <textarea
                rows={2}
                value={form.rules}
                onChange={(e) => setForm({ ...form, rules: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold">
              {editingId ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Participants Modal */}
      <Modal
        open={participantsModal.open}
        onClose={() => setParticipantsModal({ open: false, eventName: '', list: [] })}
        title={`Participants: ${participantsModal.eventName}`}
        maxWidth="max-w-2xl"
      >
        {participantsModal.list.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">No registrations for this event yet.</p>
        ) : (
          <div className="space-y-2">
            {participantsModal.list.map((p) => (
              <div key={p._id} className="p-3 rounded-lg bg-[#0B1120] border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="text-sm font-medium text-white">{p.student?.name}</p>
                  <p className="text-slate-400">
                    {p.student?.studentId} • {p.student?.department} {p.team ? `• Team: ${p.team.name}` : ''}
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Event"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}" and its registrations?`}
        confirmText="Delete Event"
      />
    </DashboardLayout>
  );
}
