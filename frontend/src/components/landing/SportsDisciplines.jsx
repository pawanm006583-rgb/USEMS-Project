import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '../EditorialUI';
import { getSportImage } from '../../utils/sportImages';

const DEFAULT_DESCRIPTIONS = {
  Cricket: 'T15 & T20 inter-departmental leagues under floodlights.',
  Football: '11-a-side turf championships and varsity cup qualifiers.',
  Basketball: '5v5 indoor arena hardwood competitions.',
  Volleyball: 'High-intensity collegiate 6v6 set-play tournaments.',
  Badminton: 'BWF synthetic court singles and doubles knockouts.',
  Athletics: '100m, 400m track sprints, relays, and field trials.',
  'Table Tennis': 'ITTF rapid-fire 11-point best-of-5 championships.',
  Chess: 'FIDE-rated Swiss rapid and blitz mind-sport classics.',
};

export default function SportsDisciplines({ categories = [] }) {
  const list = categories.length > 0
    ? categories
    : Object.keys(DEFAULT_DESCRIPTIONS).map((name, i) => ({
        _id: String(i),
        name,
        description: DEFAULT_DESCRIPTIONS[name],
      }));

  return (
    <section id="sports" className="bg-[#0D0D10] border-y border-zinc-800/90 py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Official Disciplines"
          title="Sports & Athletics"
          subtitle="Eight competitive disciplines governed by standardized university scoring rules and certified coordinators."
          actionTo="/events"
          actionLabel="Explore All Sports"
        />

        {/* Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-[230px]">
          {list.slice(0, 8).map((sport, idx) => {
            const isTall = idx === 0 || idx === 5;
            const isWide = idx === 1 || idx === 6;
            const spanClass = isTall
              ? 'lg:row-span-2'
              : isWide
              ? 'lg:col-span-2'
              : '';

            return (
              <motion.div
                key={sport._id || sport.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: (idx % 4) * 0.06 }}
                className={spanClass}
              >
                <Link
                  to={`/events?sport=${encodeURIComponent(sport.name)}`}
                  className="group relative block w-full h-full overflow-hidden border border-zinc-800 bg-[#111114]"
                >
                  <img
                    src={getSportImage(sport.name)}
                    alt={sport.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/45 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A3E635] block mb-1">
                          0{idx + 1}
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#FAFAFA] leading-none group-hover:text-[#A3E635] transition-colors">
                          {sport.name}
                        </h3>
                        <p className="text-xs text-zinc-300 mt-1.5 line-clamp-2 max-w-xs">
                          {sport.description || DEFAULT_DESCRIPTIONS[sport.name]}
                        </p>
                      </div>
                      <span className="w-8 h-8 border border-zinc-700 group-hover:border-[#A3E635] group-hover:bg-[#A3E635] group-hover:text-[#09090B] text-zinc-300 flex items-center justify-center shrink-0 transition-colors">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
