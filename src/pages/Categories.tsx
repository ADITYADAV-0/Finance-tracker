import { useState, useEffect, useCallback } from 'react';
import { categoryService } from '@/services/categoryService';
import { useToast } from '@/context/ToastContext';
import Modal from '@/components/Modal';
import CategoryForm from '@/components/CategoryForm';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import EmptyState from '@/components/EmptyState';
import {
  Plus,
  Pencil,
  Trash2,
  Tag,
  Tags,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
} from 'lucide-react';
import type { Category } from '@/types';
import type { CategoryFormData } from '@/services/categoryService';

const iconComponents: Record<string, React.ReactNode> = {
  Tag: <Tag className="w-5 h-5" />,
  Briefcase: <Shield className="w-5 h-5" />,
  Laptop: <Tag className="w-5 h-5" />,
  TrendingUp: <ArrowUpRight className="w-5 h-5" />,
  UtensilsCrossed: <Tag className="w-5 h-5" />,
  Car: <Tag className="w-5 h-5" />,
  ShoppingCart: <Tag className="w-5 h-5" />,
  Gamepad2: <Tag className="w-5 h-5" />,
  GraduationCap: <Tag className="w-5 h-5" />,
  Heart: <Tag className="w-5 h-5" />,
  Receipt: <Tag className="w-5 h-5" />,
  Home: <Tag className="w-5 h-5" />,
  Plane: <Tag className="w-5 h-5" />,
  Gift: <Tag className="w-5 h-5" />,
  DollarSign: <Tag className="w-5 h-5" />,
};

export default function Categories() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'Income' | 'Expense'>('Expense');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      addToast('Failed to load categories', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreate = async (data: CategoryFormData) => {
    try {
      await categoryService.create(data);
      addToast('Category created successfully', 'success');
      setShowAddModal(false);
      loadCategories();
    } catch (error: any) {
      addToast(error.response?.data?.message || 'Failed to create category', 'error');
    }
  };

  const handleUpdate = async (data: CategoryFormData) => {
    if (!editingCategory) return;
    try {
      await categoryService.update(editingCategory._id, data);
      addToast('Category updated successfully', 'success');
      setEditingCategory(null);
      loadCategories();
    } catch (error: any) {
      addToast(error.response?.data?.message || 'Failed to update category', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await categoryService.delete(deleteTarget);
      addToast('Category deleted successfully', 'success');
      setDeleteTarget(null);
      loadCategories();
    } catch (error: any) {
      addToast(error.response?.data?.message || 'Failed to delete category', 'error');
    }
  };

  const filteredCategories = categories.filter((cat) => cat.type === activeTab);

  // Color mapping for categories
  const getCategoryColor = (index: number, type: string) => {
    const colors = type === 'Income'
      ? ['bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400']
      : ['bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400',
         'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-400',
         'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400',
         'bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800 text-pink-700 dark:text-pink-400',
         'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-400',
         'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-400',
         'bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-400'];
    return colors[index % colors.length];
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Categories</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-700 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('Income')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === 'Income'
              ? 'bg-white dark:bg-slate-600 text-emerald-600 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <ArrowUpRight className="w-4 h-4" />
          Income
        </button>
        <button
          onClick={() => setActiveTab('Expense')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === 'Expense'
              ? 'bg-white dark:bg-slate-600 text-red-600 dark:text-red-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <ArrowDownRight className="w-4 h-4" />
          Expense
        </button>
      </div>

      {/* Categories Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
          ))}
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <EmptyState
            icon={<Tags className="w-8 h-8" />}
            title={`No ${activeTab.toLowerCase()} categories`}
            description="Add a custom category to organize your transactions."
            action={
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Category
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map((category, index) => (
            <div
              key={category._id}
              className={`p-4 rounded-xl border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${getCategoryColor(index, category.type)}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/80 dark:bg-slate-800/50">
                    {iconComponents[category.icon] || <Tag className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {category.name}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 mt-1 text-xs ${
                        category.type === 'Income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {category.type === 'Income' ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3" />
                      )}
                      {category.type}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {category.isDefault && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300">
                      Default
                    </span>
                  )}
                  {!category.isDefault && (
                    <>
                      <button
                        onClick={() => setEditingCategory(category)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(category._id)}
                        className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Category"
      >
        <CategoryForm
          initialData={{ type: activeTab }}
          onSubmit={handleCreate}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingCategory}
        onClose={() => setEditingCategory(null)}
        title="Edit Category"
      >
        {editingCategory && (
          <CategoryForm
            initialData={{
              name: editingCategory.name,
              type: editingCategory.type,
              icon: editingCategory.icon,
            }}
            onSubmit={handleUpdate}
            onCancel={() => setEditingCategory(null)}
            submitLabel="Update Category"
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={!!deleteTarget}
        title="Delete Category"
        message="Are you sure you want to delete this category? This will not affect existing transactions."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
