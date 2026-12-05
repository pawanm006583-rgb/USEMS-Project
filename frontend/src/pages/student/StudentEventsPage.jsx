import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, MapPin, Filter } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge } from '../../components/UI';

export default function StudentEventsPage() {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sportCategory, setSportCategory] = useState('');
  const [eventType, setEventType] = useState('');

  useEffect(() => {
    api.get('/categories?activeOnly=true').then((res) => setCategories(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (sportCategory) params.append('sportCategory', sportCategory);
        if (eventType) params.append('eventType', eventType);
        params.append('limit', '30');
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
    <DashboardLayout>
      <PageHeader title="Browse Sports Events" subtitle="Explore open university tournaments and submit your registration." />

      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 mb-6 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events..."
            className="w-full pl-9 pr-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <select
            value={sportCategory}
            onChange={(e) => setSportCategory(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
          >
            <option value="">All Sports</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
          >
            <option value="">All Types</option>
            <option value="individual">Individual</option>
            <option value="team">Team</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : events.length === 0 ? (
        <EmptyState title="No events found" description="Try adjusting your search or filter criteria." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => (
            <Link
              key={ev._id}
              to={`/student/events/${ev._id}`}
              className="group bg-[#111827] border border-slate-800 hover:border-blue-500/40 rounded-xl p-5 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    {ev.sportCategory?.name}
                  </span>
                  <StatusBadge status={ev.status} />
                </div>
                <h3 className="text-base font-semibold text-white group-hover:text-blue-400 transition-colors">
                  {ev.name}
                </h3>
                <p className="text-xs text-slate-400 mt-2 line-clamp-2">{ev.description}</p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800 space-y-1.5 text-xs text-slate-400">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> {formatDate(ev.eventStartDate)}
                  </span>
                  <span className="capitalize px-2 py-0.5 rounded bg-slate-800 text-slate-300">{ev.eventType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{ev.venue?.name}</span>
                  </span>
                  <span>{ev.registeredCount || 0}/{ev.maxParticipants}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
