import { useState, useEffect } from 'react';
import { Trophy, Edit3 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge, Modal } from '../../components/UI';

export default function ManageResultsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [matches, setMatches] = useState([]);
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scoreModal, setScoreModal] = useState({
    open: false,
    match: null,
    scoreA: 0,
    scoreB: 0,
    scoreDetails: '',
    winnerSide: 'auto',
    resultSummary: '',
    status: 'completed',
  });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const params = !isAdmin ? '?coordinatorId=me' : '';
      const [mRes, sRes] = await Promise.all([api.get(`/matches${params}`), api.get('/matches/standings')]);
      setMatches(mRes.data.data || []);
      setStandings(sRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [isAdmin]);

  const openScoreModal = (m) => {
    setScoreModal({
      open: true,
      match: m,
      scoreA: m.scoreA ?? 0,
      scoreB: m.scoreB ?? 0,
      scoreDetails: m.scoreDetails || '',
      winnerSide: 'auto',
      resultSummary: m.resultSummary || '',
      status: 'completed',
    });
  };

  const handleSubmitScore = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/matches/${scoreModal.match._id}/result`, {
        scoreA: Number(scoreModal.scoreA),
        scoreB: Number(scoreModal.scoreB),
        scoreDetails: scoreModal.scoreDetails,
        winnerSide: scoreModal.winnerSide,
        resultSummary: scoreModal.resultSummary,
        status: scoreModal.status,
      });
      addToast('Match result recorded and standings updated.');
      setScoreModal({ ...scoreModal, open: false });
      fetchAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update score.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Scores, Results & Standings"
        subtitle="Record match scores with sport-configurable automatic winner calculation."
      />

      {loading ? (
        <LoadingSpinner />
      ) : matches.length === 0 ? (
        <EmptyState title="No matches available" description="Schedule matches first before recording scores." />
      ) : (
        <div className="space-y-8">
          <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0F172A] text-xs uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">Match</th>
                    <th className="px-5 py-3.5">Sport</th>
                    <th className="px-5 py-3.5">Scoreline</th>
                    <th className="px-5 py-3.5">Winner</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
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
                          <p className="text-xs text-slate-400">{formatDate(m.matchDate)}</p>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-300">
                          {m.sportCategory?.name}
                          <span className="block text-slate-500 capitalize">
                            ({m.sportCategory?.scoringType?.replace('_', ' ')})
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs">
                          <span className="text-white font-semibold">
                            {sideA || 'A'} ({m.scoreA}) — ({m.scoreB}) {sideB || 'B'}
                          </span>
                          {m.scoreDetails && <span className="block text-slate-400 mt-0.5">{m.scoreDetails}</span>}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-emerald-400">
                          {m.winnerName || '—'}
                        </td>
                        <td className="px-5 py-4"><StatusBadge status={m.status} /></td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => openScoreModal(m)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 text-xs font-medium"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Enter Score</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {standings.length > 0 && (
            <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
              <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-cyan-400" />
                Live Tournament Standings
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 pr-4">#</th>
                      <th className="py-2.5 pr-4">Team</th>
                      <th className="py-2.5 pr-4">Sport</th>
                      <th className="py-2.5 pr-4">P</th>
                      <th className="py-2.5 pr-4">W</th>
                      <th className="py-2.5 pr-4">D</th>
                      <th className="py-2.5 pr-4">L</th>
                      <th className="py-2.5">Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {standings.map((row, idx) => (
                      <tr key={row.teamId}>
                        <td className="py-2.5 pr-4 text-slate-400">{idx + 1}</td>
                        <td className="py-2.5 pr-4 font-semibold text-white">{row.teamName}</td>
                        <td className="py-2.5 pr-4 text-slate-300">{row.sport}</td>
                        <td className="py-2.5 pr-4 text-slate-300">{row.played}</td>
                        <td className="py-2.5 pr-4 text-emerald-400">{row.won}</td>
                        <td className="py-2.5 pr-4 text-slate-400">{row.drawn}</td>
                        <td className="py-2.5 pr-4 text-red-400">{row.lost}</td>
                        <td className="py-2.5 font-bold text-cyan-400">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal
        open={scoreModal.open}
        onClose={() => setScoreModal({ ...scoreModal, open: false })}
        title={`Record Score: ${scoreModal.match?.title}`}
      >
        <form onSubmit={handleSubmitScore} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {scoreModal.match?.participantType === 'team'
                  ? scoreModal.match?.teamA?.name || 'Team A'
                  : scoreModal.match?.playerA?.name || 'Player A'}{' '}
                Score
              </label>
              <input
                type="number"
                required
                value={scoreModal.scoreA}
                onChange={(e) => setScoreModal({ ...scoreModal, scoreA: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {scoreModal.match?.participantType === 'team'
                  ? scoreModal.match?.teamB?.name || 'Team B'
                  : scoreModal.match?.playerB?.name || 'Player B'}{' '}
                Score
              </label>
              <input
                type="number"
                required
                value={scoreModal.scoreB}
                onChange={(e) => setScoreModal({ ...scoreModal, scoreB: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Winner Determination</label>
              <select
                value={scoreModal.winnerSide}
                onChange={(e) => setScoreModal({ ...scoreModal, winnerSide: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="auto">Auto-calculate by Sport Rules</option>
                <option value="A">Side A Winner</option>
                <option value="B">Side B Winner</option>
                <option value="draw">Draw / Tie</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Match Status</label>
              <select
                value={scoreModal.status}
                onChange={(e) => setScoreModal({ ...scoreModal, status: e.target.value })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              >
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing (Live Score)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Score Breakdown (Sets / Overs / Quarters)</label>
            <input
              type="text"
              value={scoreModal.scoreDetails}
              onChange={(e) => setScoreModal({ ...scoreModal, scoreDetails: e.target.value })}
              placeholder="e.g., 21-18, 19-21, 21-15"
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Result Summary</label>
            <textarea
              rows={2}
              value={scoreModal.resultSummary}
              onChange={(e) => setScoreModal({ ...scoreModal, resultSummary: e.target.value })}
              placeholder="Brief summary of match outcome..."
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setScoreModal({ ...scoreModal, open: false })}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold">
              Save Result
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
