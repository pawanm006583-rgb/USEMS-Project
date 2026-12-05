import { useState, useEffect } from 'react';
import { Check, X, Search } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';
import { PageHeader, LoadingSpinner, EmptyState, StatusBadge, Modal } from '../../components/UI';

export default function ManageRegistrationsPage() {
  const { addToast } = useToast();
  const [registrations, setRegistrations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [rejectModal, setRejectModal] = useState({ open: false, regId: null, studentName: '', reason: '' });

  const fetchRegs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (statusFilter) params.append('status', statusFilter);
      if (search) params.append('search', search);
      const res = await api.get(`/registrations?${params.toString()}`);
      setRegistrations(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchRegs, 250);
    return () => clearTimeout(t);
  }, [statusFilter, search]);

  const handleApprove = async (id) => {
    try {
      await api.put(`/registrations/${id}/review`, { status: 'approved' });
      addToast('Registration approved and student notified.');
      fetchRegs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Approval failed.', 'error');
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/registrations/${rejectModal.regId}/review`, {
        status: 'rejected',
        rejectionReason: rejectModal.reason,
      });
      addToast('Registration rejected and student notified.');
      setRejectModal({ open: false, regId: null, studentName: '', reason: '' });
      fetchRegs();
    } catch (err) {
      addToast(err.response?.data?.message || 'Rejection failed.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Manage Registrations"
        subtitle="Review student event entries, verify eligibility, and approve or reject applications."
      />

      <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, or event..."
            className="w-full pl-9 pr-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : registrations.length === 0 ? (
        <EmptyState title="No registrations found" description="Try adjusting your status filter or search query." />
      ) : (
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0F172A] text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Type / Team</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {registrations.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{r.student?.name}</p>
                      <p className="text-xs text-slate-400">
                        {r.student?.studentId || r.student?.email} • {r.student?.department}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-slate-200">{r.event?.name}</p>
                      <p className="text-xs text-slate-400">{r.event?.sportCategory?.name}</p>
                    </td>
                    <td className="px-5 py-4 text-xs capitalize text-slate-300">
                      {r.registrationType}
                      {r.team && <span className="block text-cyan-400">{r.team.name}</span>}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">{formatDateTime(r.createdAt)}</td>
                    <td className="px-5 py-4"><StatusBadge status={r.status} /></td>
                    <td className="px-5 py-4 text-right">
                      {r.status === 'pending' && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleApprove(r._id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 text-xs font-medium"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() =>
                              setRejectModal({
                                open: true,
                                regId: r._id,
                                studentName: r.student?.name,
                                reason: '',
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 text-xs font-medium"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={rejectModal.open}
        onClose={() => setRejectModal({ open: false, regId: null, studentName: '', reason: '' })}
        title={`Reject Registration: ${rejectModal.studentName}`}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Rejection Reason *</label>
            <textarea
              rows={3}
              required
              value={rejectModal.reason}
              onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
              placeholder="Explain why this registration is being declined..."
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectModal({ open: false, regId: null, studentName: '', reason: '' })}
              className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold">
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
