import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, LoadingSpinner, StatusBadge, Modal, ConfirmDialog } from '../../components/UI';

const INITIAL_CAT = {
  name: '',
  description: '',
  scoringType: 'points',
  minTeamSize: 1,
  maxTeamSize: 15,
  isActive: true,
};

export default function ManageCategoriesPage() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_CAT);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories');
      setCategories(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(INITIAL_CAT);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name,
      description: cat.description || '',
      scoringType: cat.scoringType,
      minTeamSize: cat.minTeamSize,
      maxTeamSize: cat.maxTeamSize,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        addToast('Sport category updated.');
      } else {
        await api.post('/categories', form);
        addToast('Sport category created.');
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save category.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/categories/${deleteTarget._id}`);
      addToast('Category deleted.');
      fetchCategories();
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Manage Sports Categories"
        subtitle="Configure supported university sports and their scoring rule engines."
        actions={
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Sport</span>
          </button>
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <div key={cat._id} className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-base font-bold text-white">{cat.name}</h3>
                  <StatusBadge status={cat.isActive ? 'active' : 'inactive'} />
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{cat.description}</p>
                <div className="mt-3 space-y-1 text-xs text-slate-400">
                  <p>
                    Scoring: <span className="text-cyan-400 capitalize">{cat.scoringType.replace('_', ' ')}</span>
                  </p>
                  <p>Squad: {cat.minTeamSize}–{cat.maxTeamSize} players</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end gap-1">
                <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-800">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => setDeleteTarget(cat)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Sport Category' : 'Add Sport Category'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Sport Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Scoring Rule Type</label>
            <select
              value={form.scoringType}
              onChange={(e) => setForm({ ...form, scoringType: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            >
              <option value="points">Points (Basketball, etc.)</option>
              <option value="goals">Goals (Football, Hockey)</option>
              <option value="sets">Sets (Volleyball, Badminton, TT)</option>
              <option value="runs_wickets">Runs &amp; Wickets (Cricket)</option>
              <option value="time_distance">Time / Distance (Athletics)</option>
              <option value="win_loss">Win / Loss / Draw (Chess)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Min Squad Size</label>
              <input
                type="number"
                min={1}
                value={form.minTeamSize}
                onChange={(e) => setForm({ ...form, minTeamSize: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Max Squad Size</label>
              <input
                type="number"
                min={1}
                value={form.maxTeamSize}
                onChange={(e) => setForm({ ...form, maxTeamSize: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 bg-[#0B1120] border border-slate-700 rounded-lg text-sm text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold">
              Save Category
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Sport Category"
        message={`Delete "${deleteTarget?.name}"?`}
        confirmText="Delete"
      />
    </DashboardLayout>
  );
}
