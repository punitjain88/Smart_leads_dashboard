import { useCallback, useEffect, useState } from 'react';
import {
  CreateLeadInput,
  Lead,
  LeadFilters,
  PaginationMeta,
  UpdateLeadInput,
} from '../types';
import { leadsApi, getErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { LeadFiltersBar } from '../components/leads/LeadFiltersBar';
import { LeadTable } from '../components/leads/LeadTable';
import { LeadForm } from '../components/leads/LeadForm';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { Pagination } from '../components/ui/Pagination';

const initialFilters: LeadFilters = {
  page: 1,
  status: '',
  source: '',
  search: '',
  sort: 'latest',
};

export function DashboardPage() {
  const [filters, setFilters] = useState<LeadFilters>(initialFilters);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const debouncedSearch = useDebounce(filters.search);

  const fetchLeads = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await leadsApi.getAll({
        ...filters,
        search: debouncedSearch,
      });
      setLeads(response.data || []);
      setMeta(response.meta || null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [filters, debouncedSearch]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleFilterChange = (updates: Partial<LeadFilters>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  const handleCreate = async (data: CreateLeadInput) => {
    await leadsApi.create(data);
    setIsModalOpen(false);
    fetchLeads();
  };

  const handleUpdate = async (data: UpdateLeadInput) => {
    if (!editingLead) return;
    await leadsApi.update(editingLead._id, data);
    setEditingLead(null);
    fetchLeads();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await leadsApi.delete(deleteTarget._id);
      setDeleteTarget(null);
      fetchLeads();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const blob = await leadsApi.exportCsv({
        status: filters.status,
        source: filters.source,
        search: debouncedSearch,
        sort: filters.sort,
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `leads-export-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Leads Dashboard
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage and track your sales leads
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleExport}
            isLoading={isExporting}
          >
            Export CSV
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>Add Lead</Button>
        </div>
      </div>

      <LeadFiltersBar filters={filters} onFilterChange={handleFilterChange} />

      {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

      {isLoading ? (
        <LoadingSpinner message="Loading leads..." />
      ) : leads.length === 0 ? (
        <EmptyState
          title="No leads found"
          description={
            filters.search || filters.status || filters.source
              ? 'Try adjusting your filters or search query.'
              : 'Get started by adding your first lead.'
          }
          action={
            !filters.search && !filters.status && !filters.source ? (
              <Button onClick={() => setIsModalOpen(true)}>Add Lead</Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <LeadTable
            leads={leads}
            onEdit={(lead) => setEditingLead(lead)}
            onDelete={(lead) => setDeleteTarget(lead)}
          />
          {meta && (
            <Pagination
              meta={meta}
              onPageChange={(page) => handleFilterChange({ page })}
            />
          )}
        </>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Lead"
      >
        <LeadForm
          onSubmit={(data) => handleCreate(data as CreateLeadInput)}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={!!editingLead}
        onClose={() => setEditingLead(null)}
        title="Edit Lead"
      >
        {editingLead && (
          <LeadForm
            initialData={editingLead}
            onSubmit={(data) => handleUpdate(data as UpdateLeadInput)}
            onCancel={() => setEditingLead(null)}
          />
        )}
      </Modal>

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Lead"
      >
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
          Are you sure you want to delete{' '}
          <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
