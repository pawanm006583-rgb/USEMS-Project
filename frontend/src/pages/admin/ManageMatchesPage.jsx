import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Calendar, Clock, MapPin } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, toInputDate } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge, Modal, ConfirmDialog } from '../../components/UI';

const INITIAL_MATCH = {
  title: '',
  event: '',
  participantType: 'team',
  teamA: '',
  teamB: '',
  playerA: '',
  playerB: '',
  venue: '',
  matchDate: '',
  startTime: '15:00',
  endTime: '16:30',
  coordinator: '',
  status: 'scheduled',
};

export default function ManageMatchesPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [matches, setMatches] = useState([]);
  const [events, setEvents] = useState([]);
  const [teams, setTeams] = useState([]);
  const [students, setStudents] = useState([]);
  const [venues, setVenues] = useState([]);
  const [coordinators, setCoordinators] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_MATCH);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const params = !isAdmin ? '?coordinatorId=me' : '';
      const res = await api.get(`/matches${params}`);
      setMatches(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([
      api.get(`/events?limit=50${!isAdmin ? '&coordinatorId=me' : ''}`),
      api.get('/teams'),
      api.get('/users?role=student&limit=100'),
      api.get('/venues'),
      isAdmin ? api.get('/users?role=coordinator&limit=50') : Promise.resolve({ data: { data: [] } }),
    ]).then(([evRes, teamRes, stuRes, venRes, coordRes]) => {
      setEvents(evRes.data.data || []);
      setTeams(teamRes.data.data || []);
      setStudents(stuRes.data.data || []);
      setVenues(venRes.data.data || []);
      setCoordinators(coordRes.data.data || []);
    });
    fetchMatches();
  }, [isAdmin]);

  const openCreate = () => {
    setEditingId(null);
    const firstEv = events[0];
    setForm({
      ...INITIAL_MATCH,
      event: firstEv?._id || '',
      participantType: firstEv?.eventType || 'team',
      venue: venues[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setEditingId(m._id);
    setForm({
      title: m.title,
      event: m.event?._id || '',
      participantType: m.participantType || 'team',
      teamA: m.teamA?._id || '',
      teamB: m.teamB?._id || '',
      playerA: m.playerA?._id || '',
      playerB: m.playerB?._id || '',
      venue: m.venue?._id || '',
      matchDate: toInputDate(m.matchDate),
      startTime: m.startTime,
      endTime: m.endTime,
      coordinator: m.coordinator?._id || '',
      status: m.status,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (payload.participantType === 'team') {
        delete payload.playerA;
        delete payload.playerB;
      } else {
        delete payload.teamA;
        delete payload.teamB;
      }
      if (!payload.coordinator) delete payload.coordinator;

      if (editingId) {
        await api.put(`/matches/${editingId}`, payload);
        addToast('Match schedule updated.');
      } else {
        await api.post('/matches', payload);
        addToast('Match scheduled successfully.');
      }
      setModalOpen(false);
      fetchMatches();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save match (check venue conflicts).', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/matches/${deleteTarget._id}`);
      addToast('Match deleted.');
      fetchMatches();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Match Schedules & Fixtures"
        subtitle="Schedule fixtures with automatic venue conflict detection."
        actions={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Match</span>
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : matches.length === 0 ? (
        <EmptyState title="No matches scheduled" description="Schedule a match fixture to get started." />
      ) : (
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0F172A] text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Match</th>
                  <th className="px-5 py-3.5">Participants</th>
                  <th className="px-5 py-3.5">Venue</th>
                  <th className="px-5 py-3.5">Date &amp; Time</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {matches.map((m) => {
                  const sideA = m.participantType === 'team' ? m.teamA?.name : m.playerA?.name;
                  const sideB = m.participantType === 'team' ? m.teamB?.name : m.playerB?.name;
                  return (
                    <tr key={m._id} className="hover:bg-slate-800/30">
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">{m.title}</p>
                        <p className="text-xs text-cyan-400">{m.event?.name}</p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-300">
                        {sideA || 'TBD'} <span className="text-slate-500">vs</span> {sideB || 'TBD'}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-300">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-500" /> {m.venue?.name}</span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-300">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-500" /> {formatDate(m.matchDate)}</span>
                        <span className="flex items-center gap-1 text-slate-400 mt-0.5"><Clock className="w-3.5 h-3.5" /> {m.startTime}–{m.endTime}</span>
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={m.status} /></td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button onClick={() => openEdit(m)} className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {isAdmin && (
                            <button onClick={() => setDeleteTarget(m)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Match Schedule' : 'Schedule Match'} maxWidth="max-w-xl">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Match Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Football Quarterfinal: Campus United vs Tech Hawks"
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Event *</label>
              <select
                required
                value={form.event}
                onChange={(e) => {
                  const ev = events.find((x) => x._id === e.target.value);
                  setForm({ ...form, event: e.target.value, participantType: ev?.eventType || 'team' });
                }}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                {events.map((ev) => (
                  <option key={ev._id} value={ev._id}>{ev.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Participant Type</label>
              <select
                value={form.participantType}
                onChange={(e) => setForm({ ...form, participantType: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="team">Team vs Team</option>
                <option value="individual">Player vs Player</option>
              </select>
            </div>
          </div>

          {form.participantType === 'team' ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Team A</label>
                <select
                  value={form.teamA}
                  onChange={(e) => setForm({ ...form, teamA: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
                >
                  <option value="">Select Team A</option>
                  {teams.map((t) => (
                    <option key={t._id} value={t._id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Team B</label>
                <select
                  value={form.teamB}
                  onChange={(e) => setForm({ ...form, teamB: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
                >
                  <option value="">Select Team B</option>
                  {teams.map((t) => (
                    <option key={t._id} value={t._id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Player A</label>
                <select
                  value={form.playerA}
                  onChange={(e) => setForm({ ...form, playerA: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
                >
                  <option value="">Select Player A</option>
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Player B</label>
                <select
                  value={form.playerB}
                  onChange={(e) => setForm({ ...form, playerB: e.target.value })}
                  className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
                >
                  <option value="">Select Player B</option>
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Venue *</label>
              <select
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                {venues.map((v) => (
                  <option key={v._id} value={v._id}>{v.name} ({v.availabilityStatus})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="scheduled">Scheduled</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="postponed">Postponed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Date *</label>
              <input
                type="date"
                required
                value={form.matchDate}
                onChange={(e) => setForm({ ...form, matchDate: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Start Time *</label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">End Time *</label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-xs text-white"
              />
            </div>
          </div>

          {isAdmin && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Assigned Coordinator</label>
              <select
                value={form.coordinator}
                onChange={(e) => setForm({ ...form, coordinator: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="">Default Event Coordinator</option>
                {coordinators.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold">
              {editingId ? 'Update Schedule' : 'Schedule Match'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Match"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete Match"
      />
    </DashboardLayout>
  );
}
