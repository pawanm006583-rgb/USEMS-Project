import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SectionHeading, SkeletonBlock } from '../EditorialUI';
import { NEWS_FEATURED_IMAGE } from '../../utils/sportImages';
import { formatDate } from '../../utils/formatters';

export default function AnnouncementsSection({ announcements = [], loading = false }) {
  const lead = announcements[0];
  const secondary = announcements.slice(1, 3);

  return (
    <section id="announcements" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
      <SectionHeading
        eyebrow="Athletics Desk"
        title="Announcements & News"
        subtitle="Official university sports bulletins, schedule notices, and tournament dispatches."
        actionTo="/login"
        actionLabel="Student Portal"
      />

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SkeletonBlock className="lg:col-span-7 h-80" />
          <div className="lg:col-span-5 space-y-4">
            <SkeletonBlock className="h-36" />
            <SkeletonBlock className="h-36" />
          </div>
        </div>
      ) : announcements.length === 0 ? (
        <div className="border border-zinc-800 bg-[#111114] p-10 text-center text-sm text-zinc-400">
          No announcements published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Featured Editorial Announcement */}
          {lead && (
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 group bg-[#111114] border border-zinc-800 overflow-hidden flex flex-col"
            >
              <div className="h-60 sm:h-72 overflow-hidden relative">
                <img
                  src={NEWS_FEATURED_IMAGE}
                  alt={lead.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-transparent to-transparent" />
                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-[#A3E635] text-[#09090B] text-[10px] font-extrabold uppercase tracking-widest">
                    {lead.priority || 'Bulletin'}
                  </span>
                  <span className="px-2.5 py-1 bg-[#09090B]/80 border border-zinc-700 text-zinc-200 text-[10px] font-bold uppercase tracking-wider">
                    {lead.targetAudience === 'all' ? 'Campus-Wide' : lead.targetAudience}
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    {formatDate(lead.createdAt)}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#FAFAFA] mt-1.5 leading-tight">
                    {lead.title}
                  </h3>
                  <p className="text-sm text-zinc-400 mt-3 leading-relaxed">{lead.content}</p>
                </div>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#A3E635] mt-5 hover:underline"
                >
                  <span>Read More</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.article>
          )}

          {/* Secondary Announcements */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {secondary.map((a, idx) => (
              <motion.article
                key={a._id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="flex-1 bg-[#111114] border border-zinc-800 hover:border-zinc-700 p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-400">
                      {a.targetAudience === 'all' ? 'Official Notice' : a.targetAudience}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 ${
                        a.priority === 'urgent'
                          ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                          : 'bg-zinc-800 text-zinc-300'
                      }`}
                    >
                      {a.priority}
                    </span>
                  </div>
                  <h4 className="font-display text-xl font-bold uppercase text-[#FAFAFA] leading-snug">
                    {a.title}
                  </h4>
                  <p className="text-xs text-zinc-400 mt-2.5 leading-relaxed line-clamp-3">{a.content}</p>
                </div>
                <div className="flex items-center justify-between mt-5 pt-3 border-t border-zinc-800/80 text-xs">
                  <span className="text-zinc-500">{formatDate(a.createdAt)}</span>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-[#A3E635] hover:underline"
                  >
                    Read More <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
