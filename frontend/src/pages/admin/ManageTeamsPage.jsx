import { useState, useEffect } from 'react';
import { Plus, UserPlus, Check, X, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, LoadingSpinner, EmptyState, Modal, ConfirmDialog } from '../../components/UI';

export default function ManageTeamsPage() {
  const { addToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [categories, setCategories] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: '', sportCategory: '', captainId: '', maxSize: 11, description: '' });
  const [addPlayerModal, setAddPlayerModal] = useState({ open: false, team: null, userId: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const res = await api.get('/teams');
      setTeams(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/users?role=student&limit=100'),
    ]).then(([catRes, stuRes]) => {
      const cats = catRes.data.data || [];
      const stus = stuRes.data.data || [];
      setCategories(cats);
      setStudents(stus);
      setForm((f) => ({
        ...f,
        sportCategory: cats[0]?._id || '',
        captainId: stus[0]?._id || '',
      }));
    });
    fetchTeams();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/teams', form);
      addToast('Team created successfully.');
      setCreateOpen(false);
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create team.', 'error');
    }
  };

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/teams/${addPlayerModal.team._id}/members`, { userId: addPlayerModal.userId });
      addToast('Player added to team.');
      setAddPlayerModal({ open: false, team: null, userId: '' });
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add player.', 'error');
    }
  };

  const handleReviewMember = async (teamId, memberId, status) => {
    try {
      await api.put(`/teams/${teamId}/members/${memberId}`, { status });
      addToast(`Join request ${status}.`);
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed.', 'error');
    }
  };

  const handleRemoveMember = async (teamId, memberId) => {
    try {
      await api.delete(`/teams/${teamId}/members/${memberId}`);
      addToast('Player removed.');
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Cannot remove player.', 'error');
    }
  };

  const handleDeleteTeam = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/teams/${deleteTarget._id}`);
      addToast('Team deleted.');
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Manage Sports Teams"
        subtitle="Create teams, assign captains, manage rosters, and approve student join requests."
        actions={
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Create Team</span>
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : teams.length === 0 ? (
        <EmptyState title="No teams created" description="Create a university sports team to begin." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {teams.map((t) => {
            const approved = (t.members || []).filter((m) => m.status === 'approved');
            const pending = (t.members || []).filter((m) => m.status === 'pending');

            return (
              <div key={t._id} className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                        {t.sportCategory?.name}
                      </span>
                      <h3 className="text-lg font-bold text-white">{t.name}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300">
                        {t.memberCount}/{t.maxSize}
                      </span>
                      <button
                        onClick={() => setDeleteTarget(t)}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                        title="Delete team"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Captain: <span className="text-slate-200 font-medium">{t.captain?.name}</span>
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase text-slate-400">Squad Roster</span>
                      <button
                        onClick={() => setAddPlayerModal({ open: true, team: t, userId: students[0]?._id || '' })}
                        className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> Add Player
                      </button>
                    </div>
                    {approved.map((m) => (
                      <div key={m._id} className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded bg-[#0B1120] border border-slate-800/80">
                        <span className="text-slate-200">
                          {m.user?.name} <span className="text-slate-500">({m.user?.studentId || m.user?.department})</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="capitalize text-cyan-400">{m.role}</span>
                          {m.role !== 'captain' && (
                            <button onClick={() => handleRemoveMember(t._id, m._id)} className="text-red-400 hover:text-red-300">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {pending.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-800 space-y-1.5">
                      <p className="text-xs font-semibold text-amber-400">Pending Join Requests ({pending.length})</p>
                      {pending.map((p) => (
                        <div key={p._id} className="flex items-center justify-between text-xs p-2 rounded bg-amber-500/5 border border-amber-500/20">
                          <span className="text-slate-200">{p.user?.name}</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleReviewMember(t._id, p._id, 'approved')}
                              className="p-1 rounded bg-emerald-500/20 text-emerald-400"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleReviewMember(t._id, p._id, 'rejected')}
                              className="p-1 rounded bg-red-500/20 text-red-400"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Team Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Sports Team">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Team Name *</label>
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
              <label className="block text-xs font-medium text-slate-300 mb-1">Sport Category *</label>
              <select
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
              <label className="block text-xs font-medium text-slate-300 mb-1">Max Size</label>
              <input
                type="number"
                min={2}
                max={30}
                value={form.maxSize}
                onChange={(e) => setForm({ ...form, maxSize: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Assign Captain *</label>
            <select
              value={form.captainId}
              onChange={(e) => setForm({ ...form, captainId: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            >
              {students.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.studentId || s.email})</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold">
              Create Team
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Player Modal */}
      <Modal
        open={addPlayerModal.open}
        onClose={() => setAddPlayerModal({ open: false, team: null, userId: '' })}
        title={`Add Player to ${addPlayerModal.team?.name}`}
      >
        <form onSubmit={handleAddPlayer} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Select Student</label>
            <select
              value={addPlayerModal.userId}
              onChange={(e) => setAddPlayerModal({ ...addPlayerModal, userId: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            >
              {students.map((s) => (
                <option key={s._id} value={s._id}>{s.name} ({s.studentId || s.department})</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddPlayerModal({ open: false, team: null, userId: '' })}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold">
              Add Player
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteTeam}
        title="Delete Team"
        message={`Delete "${deleteTarget?.name}" and all its roster memberships?`}
        confirmText="Delete Team"
      />
    </DashboardLayout>
  );
}
