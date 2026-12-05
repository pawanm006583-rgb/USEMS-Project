import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, MapPin, Users, Calendar } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge, Modal, ConfirmDialog } from '../../components/UI';

const INITIAL_VENUE = {
  name: '',
  location: '',
  capacity: 500,
  sportCompatibility: '',
  facilities: '',
  availabilityStatus: 'available',
  description: '',
};

export default function ManageVenuesPage() {
  const { addToast } = useToast();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_VENUE);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [scheduleModal, setScheduleModal] = useState({ open: false, venue: null, matches: [] });

  const fetchVenues = async () => {
    setLoading(true);
    try {
      const res = await api.get('/venues');
      setVenues(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(INITIAL_VENUE);
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditingId(v._id);
    setForm({
      name: v.name,
      location: v.location,
      capacity: v.capacity,
      sportCompatibility: (v.sportCompatibility || []).join(', '),
      facilities: (v.facilities || []).join(', '),
      availabilityStatus: v.availabilityStatus,
      description: v.description || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      sportCompatibility: form.sportCompatibility.split(',').map((s) => s.trim()).filter(Boolean),
      facilities: form.facilities.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editingId) {
        await api.put(`/venues/${editingId}`, payload);
        addToast('Venue updated.');
      } else {
        await api.post('/venues', payload);
        addToast('Venue created.');
      }
      setModalOpen(false);
      fetchVenues();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save venue.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/venues/${deleteTarget._id}`);
      addToast('Venue deleted.');
      fetchVenues();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const viewBookings = async (v) => {
    try {
      const res = await api.get(`/venues/${v._id}`);
      setScheduleModal({ open: true, venue: v, matches: res.data.data?.upcomingMatches || [] });
    } catch {
      addToast('Could not load venue schedule.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Manage Sports Venues"
        subtitle="Configure campus stadiums, courts, capacities, and availability."
        actions={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Venue</span>
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : venues.length === 0 ? (
        <EmptyState title="No venues configured" description="Add a sports venue to start scheduling events." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {venues.map((v) => (
            <div key={v._id} className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-base font-bold text-white">{v.name}</h3>
                  <StatusBadge status={v.availabilityStatus} />
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" /> {v.location}
                </p>
                <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                  <Users className="w-3.5 h-3.5 text-blue-400" /> Capacity: {v.capacity}
                </p>
                {v.description && <p className="text-xs text-slate-400 mt-3">{v.description}</p>}

                {v.sportCompatibility?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {v.sportCompatibility.map((s) => (
                      <span key={s} className="text-[11px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => viewBookings(v)}
                  className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
                >
                  <Calendar className="w-3.5 h-3.5" /> View Bookings
                </button>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(v)} className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteTarget(v)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Venue' : 'Add Venue'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Venue Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Location *</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Capacity *</label>
              <input
                type="number"
                required
                min={1}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Availability Status</label>
            <select
              value={form.availabilityStatus}
              onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            >
              <option value="available">Available</option>
              <option value="maintenance">Maintenance</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Compatible Sports (comma-separated)</label>
            <input
              type="text"
              value={form.sportCompatibility}
              onChange={(e) => setForm({ ...form, sportCompatibility: e.target.value })}
              placeholder="Cricket, Football, Athletics"
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Facilities (comma-separated)</label>
            <input
              type="text"
              value={form.facilities}
              onChange={(e) => setForm({ ...form, facilities: e.target.value })}
              placeholder="Floodlights, Locker Rooms, Scoreboard"
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold">
              Save Venue
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={scheduleModal.open}
        onClose={() => setScheduleModal({ open: false, venue: null, matches: [] })}
        title={`Upcoming Bookings: ${scheduleModal.venue?.name}`}
      >
        {scheduleModal.matches.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">No upcoming matches booked at this venue.</p>
        ) : (
          <div className="space-y-2.5">
            {scheduleModal.matches.map((m) => (
              <div key={m._id} className="p-3 rounded-lg bg-[#0B1120] border border-slate-800 text-xs">
                <p className="font-semibold text-white">{m.title}</p>
                <p className="text-slate-400 mt-1">
                  {formatDate(m.matchDate)} • {m.startTime} – {m.endTime} ({m.event?.name})
                </p>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Venue"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmText="Delete Venue"
      />
    </DashboardLayout>
  );
}
