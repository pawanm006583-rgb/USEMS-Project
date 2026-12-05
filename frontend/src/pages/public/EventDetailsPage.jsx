import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, ShieldCheck, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { getSportImage } from '../../utils/sportImages';
import { LoadingSpinner, StatusBadge } from '../../components/UI';

export default function EventDetailsPage({ inDashboard = false }) {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [myTeams, setMyTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchEvent = async () => {
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data.data);
      if (user?.role === 'student' && res.data.data.eventType === 'team') {
        const teamsRes = await api.get('/teams?myTeams=true');
        const approved = (teamsRes.data.data || []).filter(
          (t) =>
            t.myMembershipStatus === 'approved' &&
            String(t.sportCategory?._id) === String(res.data.data.sportCategory?._id)
        );
        setMyTeams(approved);
        if (approved.length > 0) setSelectedTeamId(approved[0]._id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id, user]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/registrations', {
        eventId: event._id,
        teamId: event.eventType === 'team' ? selectedTeamId : undefined,
        notes,
      });
      addToast('Registration submitted! Pending administrator approval.');
      fetchEvent();
    } catch (err) {
      addToast(err.response?.data?.message || 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const Wrapper = inDashboard ? DashboardLayout : PublicLayout;

  if (loading) {
    return (
      <Wrapper>
        <LoadingSpinner text="Loading event details..." />
      </Wrapper>
    );
  }

  if (!event) {
    return (
      <Wrapper>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h2 className="font-display text-3xl font-bold uppercase text-white">Event Not Found</h2>
          <p className="text-sm text-zinc-400 mt-2">This event may have been removed or is not yet published.</p>
          <Link to="/events" className="inline-block mt-4 text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline">
            Back to Events
          </Link>
        </div>
      </Wrapper>
    );
  }

  const deadlinePassed = new Date() > new Date(event.registrationDeadline);
  const capacityReached = (event.registeredCount || 0) >= event.maxParticipants;
  const canRegister = event.status === 'published' && !deadlinePassed && !capacityReached && !event.myRegistration;

  return (
    <Wrapper>
      {/* Hero Banner */}
      <div className="relative h-64 sm:h-80 border-b border-zinc-800 overflow-hidden bg-[#111114]">
        <img
          src={getSportImage(event.sportCategory?.name)}
          alt={event.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/70 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 max-w-6xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-zinc-300 hover:text-[#A3E635] w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="px-2.5 py-1 bg-[#A3E635] text-[#09090B] text-[10px] font-extrabold uppercase tracking-widest">
                {event.sportCategory?.name}
              </span>
              <span className="px-2.5 py-1 bg-zinc-900/90 border border-zinc-700 text-zinc-200 text-[10px] font-bold uppercase tracking-wider">
                {event.eventType} Event
              </span>
              <StatusBadge status={event.status} />
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase text-[#FAFAFA] leading-none">
              {event.name}
            </h1>
          </div>
        </div>
      </div>

      <div className={inDashboard ? 'pt-6' : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10'}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#111114] border border-zinc-800 p-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#A3E635] mb-3">
                Championship Overview
              </h2>
              <p className="text-sm text-zinc-300 leading-relaxed">{event.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6 pt-6 border-t border-zinc-800 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-[#A3E635] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">Event Dates</p>
                    <p className="text-[#FAFAFA] font-medium mt-0.5">
                      {formatDate(event.eventStartDate)} — {formatDate(event.eventEndDate)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">Registration Deadline</p>
                    <p className="text-[#FAFAFA] font-medium mt-0.5">{formatDate(event.registrationDeadline)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">Venue</p>
                    <p className="text-[#FAFAFA] font-medium mt-0.5">{event.venue?.name}</p>
                    <p className="text-xs text-zinc-400">{event.venue?.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="w-4 h-4 text-[#A3E635] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">Capacity</p>
                    <p className="text-[#FAFAFA] font-medium mt-0.5">
                      {event.registeredCount || 0} / {event.maxParticipants} registered
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#111114] border border-zinc-800 p-6 space-y-5">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#A3E635] mb-2 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Eligibility Criteria
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed">{event.eligibilityCriteria}</p>
              </div>
              <div className="pt-5 border-t border-zinc-800">
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 mb-2">
                  Rules &amp; Instructions
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">{event.rules}</p>
              </div>
            </div>
          </div>

          {/* Registration Sidebar */}
          <div className="space-y-6">
            <div className="bg-[#111114] border border-zinc-800 p-6 relative">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#A3E635]" />
              <h2 className="font-display text-2xl font-bold uppercase text-[#FAFAFA] mb-4">
                Event Registration
              </h2>

              {!user ? (
                <div className="space-y-3">
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Sign in with your university student account to submit your registration for this championship.
                  </p>
                  <Link
                    to="/login"
                    className="block w-full text-center px-4 py-3 bg-[#A3E635] hover:bg-[#BEF264] text-[#09090B] text-xs font-extrabold uppercase tracking-[0.14em] transition-colors"
                  >
                    Sign In to Register
                  </Link>
                  <Link
                    to="/register"
                    className="block w-full text-center px-4 py-3 border border-zinc-700 hover:border-[#A3E635] text-zinc-200 text-xs font-bold uppercase tracking-[0.14em] transition-colors"
                  >
                    Create Student Account
                  </Link>
                </div>
              ) : user.role !== 'student' ? (
                <p className="text-sm text-zinc-400">
                  Logged in as <span className="text-white capitalize">{user.role}</span>. Only student accounts can submit event registrations.
                </p>
              ) : event.myRegistration ? (
                <div className="p-4 bg-[#09090B] border border-zinc-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#A3E635]" />
                      Registration Recorded
                    </span>
                    <StatusBadge status={event.myRegistration.status} />
                  </div>
                  {event.myRegistration.team && (
                    <p className="text-xs text-zinc-400">
                      Team: <span className="text-zinc-200">{event.myRegistration.team.name}</span>
                    </p>
                  )}
                  <Link
                    to="/student/registrations"
                    className="block text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline pt-1"
                  >
                    View in My Registrations
                  </Link>
                </div>
              ) : !canRegister ? (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {event.status !== 'published'
                      ? `Registration is closed (Event status: ${event.status}).`
                      : deadlinePassed
                      ? 'The registration deadline for this event has passed.'
                      : 'Maximum participant capacity has been reached.'}
                  </span>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  {event.eventType === 'team' && (
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                        Select Approved Team ({event.sportCategory?.name})
                      </label>
                      {myTeams.length === 0 ? (
                        <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                          You are not an approved member of any {event.sportCategory?.name} team yet.{' '}
                          <Link to="/student/teams" className="underline text-[#A3E635]">
                            Create or join a team
                          </Link>{' '}
                          first.
                        </div>
                      ) : (
                        <select
                          value={selectedTeamId}
                          onChange={(e) => setSelectedTeamId(e.target.value)}
                          required
                          className="w-full px-3 py-2.5 bg-[#09090B] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#A3E635]"
                        >
                          {myTeams.map((t) => (
                            <option key={t._id} value={t._id}>
                              {t.name} ({t.memberCount}/{t.maxSize})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Notes / Position (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any relevant athletic notes or preferred position..."
                      className="w-full px-3 py-2.5 bg-[#09090B] border border-zinc-800 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#A3E635]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || (event.eventType === 'team' && myTeams.length === 0)}
                    className="w-full px-4 py-3.5 bg-[#A3E635] hover:bg-[#BEF264] disabled:opacity-50 disabled:cursor-not-allowed text-[#09090B] text-xs font-extrabold uppercase tracking-[0.16em] transition-colors"
                  >
                    {submitting ? 'Submitting...' : 'Submit Registration'}
                  </button>
                </form>
              )}
            </div>

            {event.coordinator && (
              <div className="bg-[#111114] border border-zinc-800 p-5">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-2">
                  Assigned Coordinator
                </h3>
                <p className="text-sm font-semibold text-[#FAFAFA]">{event.coordinator.name}</p>
                <p className="text-xs text-zinc-400 mt-0.5">{event.coordinator.email}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Wrapper>
  );
}
