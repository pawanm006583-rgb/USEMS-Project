import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
import { SectionHeading, SkeletonBlock } from '../EditorialUI';
import { getSportImage } from '../../utils/sportImages';
import { formatDate } from '../../utils/formatters';

export default function FeaturedEvents({ events = [], loading = false }) {
  const lead = events[0];
  const supporting = events.slice(1, 4);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
      <SectionHeading
        eyebrow="Championship Calendar"
        title="Featured Sports Events"
        subtitle="Open university tournaments, varsity qualifiers, and inter-departmental leagues."
        actionTo="/events"
        actionLabel="All Tournaments"
      />

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <SkeletonBlock className="lg:col-span-7 h-[460px]" />
          <div className="lg:col-span-5 space-y-4">
            <SkeletonBlock className="h-[140px]" />
            <SkeletonBlock className="h-[140px]" />
            <SkeletonBlock className="h-[140px]" />
          </div>
        </div>
      ) : events.length === 0 ? (
        <div className="border border-zinc-800 bg-[#111114] p-10 text-center text-sm text-zinc-400">
          No upcoming events published at this time.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Large Featured Event Card */}
          {lead && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7"
            >
              <Link
                to={`/events/${lead._id}`}
                className="group relative block h-[440px] lg:h-[520px] overflow-hidden border border-zinc-800 bg-[#111114]"
              >
                <img
                  src={getSportImage(lead.sportCategory?.name)}
                  alt={lead.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/60 to-transparent" />
                <div className="absolute top-0 left-0 w-0 group-hover:w-full h-[3px] bg-[#A3E635] transition-all duration-500" />

                <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 bg-[#A3E635] text-[#09090B] text-[11px] font-extrabold uppercase tracking-[0.16em]">
                    {lead.sportCategory?.name || 'Championship'}
                  </span>
                  <span className="px-3 py-1 bg-[#09090B]/85 border border-zinc-700 text-zinc-200 text-[11px] font-bold uppercase tracking-[0.14em]">
                    {lead.status}
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#FAFAFA] leading-none group-hover:text-[#A3E635] transition-colors">
                    {lead.name}
                  </h3>
                  <p className="text-sm text-zinc-300 mt-3 line-clamp-2 max-w-xl">{lead.description}</p>

                  <div className="flex flex-wrap items-center gap-5 mt-5 pt-4 border-t border-zinc-800/90 text-xs text-zinc-300">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#A3E635]" />
                      {formatDate(lead.eventStartDate)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-sky-400" />
                      {lead.venue?.name}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-zinc-400" />
                      {Math.max(0, lead.maxParticipants - (lead.registeredCount || 0))} Slots Left
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.14em] text-[#A3E635]">
                      View Event <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          )}

          {/* Supporting Event Cards */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            {supporting.map((ev, idx) => (
              <motion.div
                key={ev._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="flex-1"
              >
                <Link
                  to={`/events/${ev._id}`}
                  className="group relative flex h-full min-h-[160px] overflow-hidden border border-zinc-800 hover:border-zinc-600 bg-[#111114] transition-all"
                >
                  <div className="w-32 sm:w-40 shrink-0 relative overflow-hidden">
                    <img
                      src={getSportImage(ev.sportCategory?.name)}
                      alt={ev.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#111114]/80" />
                  </div>

                  <div className="flex-1 p-5 flex flex-col justify-between relative">
                    <div className="absolute top-0 left-0 w-0 group-hover:w-full h-[2px] bg-[#A3E635] transition-all duration-300" />
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A3E635]">
                          {ev.sportCategory?.name}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                          {ev.eventType}
                        </span>
                      </div>
                      <h4 className="font-display text-xl font-bold uppercase text-[#FAFAFA] leading-tight group-hover:text-[#A3E635] transition-colors line-clamp-2">
                        {ev.name}
                      </h4>
                    </div>

                    <div className="flex items-center justify-between text-xs text-zinc-400 mt-3 pt-2.5 border-t border-zinc-800/80">
                      <span>{formatDate(ev.eventStartDate)} • {ev.venue?.name}</span>
                      <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-[#A3E635] group-hover:translate-x-1 transition-all shrink-0" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
