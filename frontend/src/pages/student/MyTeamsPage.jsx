import { useState, useEffect } from 'react';
import { Users, Plus, UserPlus, Check, X, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge, Modal } from '../../components/UI';

export default function MyTeamsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [teams, setTeams] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState('my'); // 'my' | 'all'
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: '', sportCategory: '', maxSize: 11, description: '' });

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/teams${tab === 'my' ? '?myTeams=true' : ''}`);
      setTeams(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/categories?activeOnly=true').then((res) => {
      const list = res.data.data || [];
      setCategories(list);
      if (list.length > 0) setForm((f) => ({ ...f, sportCategory: list[0]._id }));
    });
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [tab]);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    try {
      await api.post('/teams', form);
      addToast('Team created successfully! You are assigned as captain.');
      setCreateOpen(false);
      setForm({ name: '', sportCategory: categories[0]?._id || '', maxSize: 11, description: '' });
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create team.', 'error');
    }
  };

  const handleJoin = async (teamId) => {
    try {
      await api.post(`/teams/${teamId}/join`);
      addToast('Join request sent to the team captain.');
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not send join request.', 'error');
    }
  };

  const handleReviewMember = async (teamId, memberId, status) => {
    try {
      await api.put(`/teams/${teamId}/members/${memberId}`, { status });
      addToast(`Member request ${status}.`);
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  const handleRemoveMember = async (teamId, memberId) => {
    try {
      await api.delete(`/teams/${teamId}/members/${memberId}`);
      addToast('Player removed from team.');
      fetchTeams();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to remove player.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="University Teams"
        subtitle="Manage your team rosters, review join requests, or join an existing squad."
        actions={
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Team</span>
          </button>
        }
      />

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('my')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'my' ? 'bg-blue-600 text-white' : 'bg-[#111827] text-slate-400 border border-slate-800 hover:text-white'
          }`}
        >
          My Teams
        </button>
        <button
          onClick={() => setTab('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'all' ? 'bg-blue-600 text-white' : 'bg-[#111827] text-slate-400 border border-slate-800 hover:text-white'
          }`}
        >
          Browse All Teams
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : teams.length === 0 ? (
        <EmptyState
          title={tab === 'my' ? 'You are not in any teams yet' : 'No teams available'}
          description="Create a new team or browse all teams to request membership."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {teams.map((t) => {
            const isCaptain = String(t.captain?._id) === String(user?._id);
            const approvedMembers = (t.members || []).filter((m) => m.status === 'approved');
            const pendingRequests = (t.members || []).filter((m) => m.status === 'pending');

            return (
              <div key={t._id} className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                        {t.sportCategory?.name}
                      </span>
                      <h3 className="text-lg font-bold text-white mt-0.5">{t.name}</h3>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 font-medium">
                      {t.memberCount}/{t.maxSize} Players
                    </span>
                  </div>
                  {t.description && <p className="text-xs text-slate-400 mt-2">{t.description}</p>}
                  <p className="text-xs text-slate-400 mt-2">
                    Captain: <span className="text-slate-200 font-medium">{t.captain?.name}</span>
                  </p>

                  {/* Approved Roster */}
                  <div className="mt-4 pt-4 border-t border-slate-800">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Roster</p>
                    <div className="space-y-1.5">
                      {approvedMembers.map((m) => (
                        <div key={m._id} className="flex items-center justify-between text-xs py-1 px-2.5 rounded bg-[#0B1120] border border-slate-800/80">
                          <div>
                            <span className="text-slate-200 font-medium">{m.user?.name}</span>
                            <span className="text-slate-500 ml-2">{m.user?.department}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="capitalize text-cyan-400 text-[11px]">{m.role}</span>
                            {isCaptain && m.role !== 'captain' && (
                              <button
                                onClick={() => handleRemoveMember(t._id, m._id)}
                                className="text-red-400 hover:text-red-300"
                                title="Remove player"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pending Join Requests (visible to Captain) */}
                  {isCaptain && pendingRequests.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-800">
                      <p className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
                        Pending Join Requests ({pendingRequests.length})
                      </p>
                      <div className="space-y-2">
                        {pendingRequests.map((reqItem) => (
                          <div key={reqItem._id} className="flex items-center justify-between text-xs p-2 rounded bg-amber-500/5 border border-amber-500/20">
                            <span className="text-slate-200">
                              {reqItem.user?.name} ({reqItem.user?.studentId || reqItem.user?.department})
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleReviewMember(t._id, reqItem._id, 'approved')}
                                className="p-1 rounded bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30"
                                title="Approve"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleReviewMember(t._id, reqItem._id, 'rejected')}
                                className="p-1 rounded bg-red-600/20 text-red-400 hover:bg-red-600/30"
                                title="Reject"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between">
                  {t.myMembershipStatus ? (
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>Membership:</span>
                      <StatusBadge status={t.myMembershipStatus} />
                    </div>
                  ) : (
                    <button
                      onClick={() => handleJoin(t._id)}
                      disabled={t.memberCount >= t.maxSize}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>{t.memberCount >= t.maxSize ? 'Team Full' : 'Request to Join'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create New Team">
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Team Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., ECE Thunderbolts"
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Sport Category *</label>
              <select
                value={form.sportCategory}
                onChange={(e) => setForm({ ...form, sportCategory: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Max Team Size</label>
              <input
                type="number"
                min={2}
                max={30}
                value={form.maxSize}
                onChange={(e) => setForm({ ...form, maxSize: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Department or squad details..."
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
            />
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
    </DashboardLayout>
  );
}
