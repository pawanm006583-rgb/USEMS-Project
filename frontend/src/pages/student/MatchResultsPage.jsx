import { useState, useEffect } from 'react';
import { Trophy } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge } from '../../components/UI';

export default function MatchResultsPage() {
  const [matches, setMatches] = useState([]);
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/matches?status=completed'), api.get('/matches/standings')])
      .then(([mRes, sRes]) => {
        setMatches(mRes.data.data || []);
        setStandings(sRes.data.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <PageHeader title="Match Results & Standings" subtitle="Official completed match scores and tournament leaderboards." />

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-8">
          {/* Completed Matches */}
          <div>
            <h2 className="text-base font-semibold text-white mb-4">Completed Matches</h2>
            {matches.length === 0 ? (
              <EmptyState title="No completed matches yet" description="Results will appear here once matches conclude." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matches.map((m) => {
                  const sideA = m.participantType === 'team' ? m.teamA?.name : m.playerA?.name;
                  const sideB = m.participantType === 'team' ? m.teamB?.name : m.playerB?.name;
                  return (
                    <div key={m._id} className="bg-[#111827] border border-slate-800 rounded-xl p-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                          {m.sportCategory?.name} • {formatDate(m.matchDate)}
                        </span>
                        <StatusBadge status={m.status} />
                      </div>
                      <h3 className="text-sm font-semibold text-white">{m.title}</h3>
                      <div className="my-3 p-3 rounded-lg bg-[#0B1120] border border-slate-800 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-white">{sideA || 'Side A'}</p>
                          <p className="text-xl font-bold text-blue-400">{m.scoreA}</p>
                        </div>
                        <span className="text-xs text-slate-500 font-semibold">FINAL</span>
                        <div className="text-right">
                          <p className="text-sm font-medium text-white">{sideB || 'Side B'}</p>
                          <p className="text-xl font-bold text-cyan-400">{m.scoreB}</p>
                        </div>
                      </div>
                      {m.scoreDetails && <p className="text-xs text-slate-400">{m.scoreDetails}</p>}
                      {m.winnerName && (
                        <p className="text-xs font-semibold text-emerald-400 mt-2 flex items-center gap-1.5">
                          <Trophy className="w-3.5 h-3.5" /> Winner: {m.winnerName}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Standings / Leaderboard */}
          <div>
            <h2 className="text-base font-semibold text-white mb-4">Team Standings &amp; Leaderboard</h2>
            {standings.length === 0 ? (
              <EmptyState title="No team standings yet" description="Standings are calculated automatically from completed team matches." />
            ) : (
              <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#0F172A] text-xs uppercase text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="px-5 py-3.5">#</th>
                        <th className="px-5 py-3.5">Team</th>
                        <th className="px-5 py-3.5">Sport</th>
                        <th className="px-5 py-3.5">Played</th>
                        <th className="px-5 py-3.5">Won</th>
                        <th className="px-5 py-3.5">Drawn</th>
                        <th className="px-5 py-3.5">Lost</th>
                        <th className="px-5 py-3.5">Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {standings.map((row, idx) => (
                        <tr key={row.teamId} className="hover:bg-slate-800/30">
                          <td className="px-5 py-3.5 text-slate-400 font-medium">{idx + 1}</td>
                          <td className="px-5 py-3.5 font-semibold text-white">{row.teamName}</td>
                          <td className="px-5 py-3.5 text-slate-300">{row.sport}</td>
                          <td className="px-5 py-3.5 text-slate-300">{row.played}</td>
                          <td className="px-5 py-3.5 text-emerald-400 font-medium">{row.won}</td>
                          <td className="px-5 py-3.5 text-slate-400">{row.drawn}</td>
                          <td className="px-5 py-3.5 text-red-400">{row.lost}</td>
                          <td className="px-5 py-3.5 font-bold text-cyan-400">{row.points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
