import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Calendar, MapPin, ArrowRight } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { getSportImage } from '../../utils/sportImages';
import { SectionHeading, SkeletonBlock } from '../../components/EditorialUI';

export default function PublicEventsPage() {
  const [searchParams] = useSearchParams();
  const initialSport = searchParams.get('sport') || '';

  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sportCategory, setSportCategory] = useState('');
  const [eventType, setEventType] = useState('');

  useEffect(() => {
    api
      .get('/categories?activeOnly=true')
      .then((res) => {
        const cats = res.data.data || [];
        setCategories(cats);
        if (initialSport) {
          const match = cats.find((c) => c.name.toLowerCase() === initialSport.toLowerCase());
          if (match) setSportCategory(match._id);
        }
      })
      .catch(() => {});
  }, [initialSport]);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (sportCategory) params.append('sportCategory', sportCategory);
        if (eventType) params.append('eventType', eventType);
        params.append('limit', '24');
        const res = await api.get(`/events?${params.toString()}`);
        setEvents(res.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchEvents, 250);
    return () => clearTimeout(timer);
  }, [search, sportCategory, eventType]);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <SectionHeading
          eyebrow="Official Directory"
          title="University Sports Events"
          subtitle="Browse open championships, filter by discipline, and sign in to submit your registration."
        />

        {/* Editorial Filter Bar */}
        <div className="bg-[#111114] border border-zinc-800 p-4 mb-10 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search championships by name or description..."
              className="w-full pl-10 pr-3 py-2.5 bg-[#09090B] border border-zinc-800 text-sm text-[#FAFAFA] placeholder-zinc-500 focus:outline-none focus:border-[#A3E635]"
            />
          </div>
          <select
            value={sportCategory}
            onChange={(e) => setSportCategory(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#09090B] border border-zinc-800 text-sm text-[#FAFAFA] focus:outline-none focus:border-[#A3E635]"
          >
            <option value="">All Disciplines</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#09090B] border border-zinc-800 text-sm text-[#FAFAFA] focus:outline-none focus:border-[#A3E635]"
          >
            <option value="">All Formats</option>
            <option value="individual">Individual</option>
            <option value="team">Team</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonBlock className="h-80" />
            <SkeletonBlock className="h-80" />
            <SkeletonBlock className="h-80" />
          </div>
        ) : events.length === 0 ? (
          <div className="border border-zinc-800 bg-[#111114] p-14 text-center">
            <h3 className="font-display text-2xl font-bold uppercase text-white">No matching events</h3>
            <p className="text-sm text-zinc-400 mt-1">Try clearing your search or selecting another sport discipline.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev, idx) => (
              <motion.div
                key={ev._id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: (idx % 6) * 0.05 }}
              >
                <Link
                  to={`/events/${ev._id}`}
                  className="group bg-[#111114] border border-zinc-800 hover:border-zinc-600 flex flex-col h-full overflow-hidden transition-colors"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={getSportImage(ev.sportCategory?.name)}
                      alt={ev.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111114] via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#A3E635] text-[#09090B] text-[10px] font-extrabold uppercase tracking-widest">
                      {ev.sportCategory?.name}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#09090B]/85 border border-zinc-700 text-zinc-200 text-[10px] font-bold uppercase tracking-wider">
                      {ev.status}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-2xl font-bold uppercase text-[#FAFAFA] group-hover:text-[#A3E635] transition-colors leading-tight">
                        {ev.name}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">{ev.description}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-zinc-800 space-y-2 text-xs text-zinc-400">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#A3E635]" />
                          {formatDate(ev.eventStartDate)}
                        </span>
                        <span className="uppercase text-[10px] font-bold tracking-wider text-sky-400">
                          {ev.eventType}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                          <span className="truncate">{ev.venue?.name}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#A3E635] font-bold uppercase text-[10px] tracking-wider">
                          Details <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
