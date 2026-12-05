import { motion } from 'framer-motion';
import { ArrowRight, Calendar, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HERO_IMAGE } from '../../utils/sportImages';
import { formatDate } from '../../utils/formatters';
import { Button } from '../EditorialUI';

export default function Hero({ featuredEvent }) {
  return (
    <section className="relative min-h-[92vh] flex items-end pb-14 pt-32 overflow-hidden border-b border-zinc-800/90">
      {/* Full-bleed background image with subtle scale animation */}
      <motion.div
        initial={{ scale: 1.08, opacity: 0.7 }}
        animate={{ scale: 1.02, opacity: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 z-0"
      >
        <img
          src={HERO_IMAGE}
          alt="University athletes competing in stadium"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/70 to-[#09090B]/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/55 to-transparent" />
      </motion.div>

      {/* Subtle architectural grid lines */}
      <div
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          {/* Editorial Headline & CTAs */}
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-flex items-center gap-2.5 mb-5"
            >
              <span className="w-8 h-[2px] bg-[#A3E635]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#A3E635]">
                University Sports Event Management System
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-5xl sm:text-7xl lg:text-[5.5rem] font-extrabold uppercase tracking-tight text-[#FAFAFA] leading-[0.9] max-w-4xl"
            >
              Where Campus{' '}
              <span className="text-[#A3E635]">Champions</span>{' '}
              Are Made.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="text-base sm:text-lg text-zinc-300 mt-6 max-w-2xl leading-relaxed"
            >
              One platform. Every sport. Every athlete. Every victory. Experience university sports through a connected digital athletics ecosystem.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.45 }}
              className="flex flex-wrap items-center gap-4 mt-9"
            >
              <Button to="/events" variant="primary">
                <span>Explore Events</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button to="/register" variant="secondary">
                <span>Join The Athletics Community</span>
              </Button>
            </motion.div>
          </div>

          {/* Upcoming Championship Info Panel */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4"
          >
            <div className="bg-[#111114]/90 backdrop-blur-md border border-zinc-800 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-[#A3E635]" />
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-400 mb-3">
                <span className="flex items-center gap-1.5 text-[#A3E635]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Next Championship
                </span>
                <span>{featuredEvent ? featuredEvent.sportCategory?.name : '2026 Season'}</span>
              </div>

              {featuredEvent ? (
                <>
                  <h3 className="font-display text-2xl font-bold uppercase text-[#FAFAFA] leading-tight">
                    {featuredEvent.name}
                  </h3>
                  <div className="mt-4 space-y-2 text-xs text-zinc-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#A3E635]" />
                      <span>Starts {formatDate(featuredEvent.eventStartDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-sky-400" />
                      <span>{featuredEvent.venue?.name || 'Main University Stadium'}</span>
                    </div>
                  </div>
                  <div className="mt-5 pt-4 border-t border-zinc-800 flex items-center justify-between">
                    <span className="text-xs text-zinc-400">
                      <strong className="text-[#FAFAFA]">{featuredEvent.registeredCount || 0}</strong> /{' '}
                      {featuredEvent.maxParticipants} Entries
                    </span>
                    <Link
                      to={`/events/${featuredEvent._id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#A3E635] hover:underline"
                    >
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </>
              ) : (
                <p className="text-sm text-zinc-400">
                  Inter-departmental championships and varsity qualifiers open for student athlete registration.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
