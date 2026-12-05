import { motion } from 'framer-motion';
import { Calendar, MapPin, Trophy } from 'lucide-react';
import { SectionHeading, SkeletonBlock } from '../EditorialUI';
import { formatDate } from '../../utils/formatters';

const getInitials = (name = 'TBD') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

export default function FixturesSection({ matches = [], loading = false }) {
  return (
    <section id="fixtures" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
      <SectionHeading
        eyebrow="Match Center"
        title="Fixtures & Scoreboard"
        subtitle="Live tournament fixtures, verified match scorelines, and venue schedules."
        actionTo="/login"
        actionLabel="Full Match Center"
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SkeletonBlock className="h-48" />
          <SkeletonBlock className="h-48" />
          <SkeletonBlock className="h-48" />
        </div>
      ) : matches.length === 0 ? (
        <div className="border border-zinc-800 bg-[#111114] p-10 text-center text-sm text-zinc-400">
          No fixtures scheduled yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {matches.slice(0, 6).map((m, idx) => {
            const sideA = m.participantType === 'team' ? m.teamA?.name : m.playerA?.name;
            const sideB = m.participantType === 'team' ? m.teamB?.name : m.playerB?.name;
            const isLive = m.status === 'ongoing';
            const isCompleted = m.status === 'completed';

            return (
              <motion.div
                key={m._id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: (idx % 3) * 0.07 }}
                className={`bg-[#111114] border p-5 flex flex-col justify-between ${
                  isLive
                    ? 'border-[#A3E635]/60'
                    : isCompleted
                    ? 'border-zinc-800'
                    : 'border-zinc-800 hover:border-zinc-700'
                }`}
              >
                <div>
                  {/* Scoreboard Header */}
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-800/90">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400 truncate">
                      {m.sportCategory?.name} • {m.event?.name}
                    </span>
                    {isLive ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#A3E635] text-[#09090B] text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#09090B] animate-pulse" />
                        LIVE
                      </span>
                    ) : isCompleted ? (
                      <span className="px-2 py-0.5 bg-zinc-800 text-zinc-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                        FINAL
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-sky-500/10 border border-sky-500/30 text-sky-400 text-[10px] font-bold uppercase tracking-wider shrink-0">
                        UPCOMING
                      </span>
                    )}
                  </div>

                  {/* Scoreboard Matchup */}
                  <div className="py-5 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 bg-zinc-900 border border-zinc-700 flex items-center justify-center font-display font-bold text-xs text-[#A3E635] shrink-0">
                          {getInitials(sideA)}
                        </span>
                        <span
                          className={`text-sm font-semibold truncate ${
                            isCompleted && m.winnerSide === 'A' ? 'text-[#FAFAFA]' : 'text-zinc-300'
                          }`}
                        >
                          {sideA || 'TBD'}
                        </span>
                      </div>
                      <span className="font-display text-2xl font-extrabold text-[#FAFAFA] tabular-nums">
                        {isCompleted || isLive ? m.scoreA : '—'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 bg-zinc-900 border border-zinc-700 flex items-center justify-center font-display font-bold text-xs text-sky-400 shrink-0">
                          {getInitials(sideB)}
                        </span>
                        <span
                          className={`text-sm font-semibold truncate ${
                            isCompleted && m.winnerSide === 'B' ? 'text-[#FAFAFA]' : 'text-zinc-300'
                          }`}
                        >
                          {sideB || 'TBD'}
                        </span>
                      </div>
                      <span className="font-display text-2xl font-extrabold text-[#FAFAFA] tabular-nums">
                        {isCompleted || isLive ? m.scoreB : '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Metadata */}
                <div className="pt-3 border-t border-zinc-800/90 text-[11px] text-zinc-400 space-y-1">
                  {isCompleted && m.winnerName ? (
                    <div className="flex items-center gap-1.5 text-[#A3E635] font-semibold">
                      <Trophy className="w-3.5 h-3.5" />
                      <span>Winner: {m.winnerName}</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                        {formatDate(m.matchDate)} • {m.startTime}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-zinc-500">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="truncate">{m.venue?.name}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
