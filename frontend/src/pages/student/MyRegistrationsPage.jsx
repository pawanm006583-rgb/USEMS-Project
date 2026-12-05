import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge, ConfirmDialog } from '../../components/UI';

export default function MyRegistrationsPage() {
  const { addToast } = useToast();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);

  const fetchRegs = async () => {
    try {
      const res = await api.get('/registrations/my');
      setRegistrations(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegs();
  }, []);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await api.put(`/registrations/${cancelTarget._id}/cancel`);
      addToast('Registration cancelled.');
      fetchRegs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not cancel registration.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="My Registrations"
        subtitle="Track approval status and manage your event entries."
        actions={
          <Link
            to="/student/events"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
          >
            Browse Events
          </Link>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : registrations.length === 0 ? (
        <EmptyState
          title="No registrations yet"
          description="You haven't registered for any sports events yet."
          action={
            <Link to="/student/events" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold">
              Explore Events
            </Link>
          }
        />
      ) : (
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0F172A] text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Event</th>
                  <th className="px-5 py-3.5 font-medium">Sport</th>
                  <th className="px-5 py-3.5 font-medium">Type / Team</th>
                  <th className="px-5 py-3.5 font-medium">Event Date</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {registrations.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <Link to={`/student/events/${r.event?._id}`} className="font-medium text-white hover:text-blue-400">
                        {r.event?.name}
                      </Link>
                      {r.rejectionReason && (
                        <p className="text-xs text-red-400 mt-1">Reason: {r.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-300">{r.event?.sportCategory?.name}</td>
                    <td className="px-5 py-4 text-slate-300 capitalize">
                      {r.registrationType}
                      {r.team && <span className="text-cyan-400 block text-xs">{r.team.name}</span>}
                    </td>
                    <td className="px-5 py-4 text-slate-400">{formatDate(r.event?.eventStartDate)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {['pending', 'approved'].includes(r.status) && (
                        <button
                          onClick={() => setCancelTarget(r)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
        title="Cancel Registration"
        message={`Are you sure you want to cancel your registration for "${cancelTarget?.event?.name}"?`}
        confirmText="Cancel Registration"
      />
    </DashboardLayout>
  );
}
