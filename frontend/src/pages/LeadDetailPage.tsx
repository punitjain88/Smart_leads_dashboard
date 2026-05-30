import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Lead, STATUS_COLORS } from '../types';
import { leadsApi, getErrorMessage } from '../services/api';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { LeadForm } from '../components/leads/LeadForm';

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [lead, setLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const fetchLead = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const response = await leadsApi.getById(id);
        setLead(response.data || null);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };

    fetchLead();
  }, [id]);

  const handleUpdate = async (data: Parameters<typeof leadsApi.update>[1]) => {
    if (!id) return;
    const response = await leadsApi.update(id, data);
    setLead(response.data || null);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await leadsApi.delete(id);
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading lead details..." />;
  }

  if (error || !lead) {
    return (
      <div className="space-y-4">
        <ErrorAlert message={error || 'Lead not found'} />
        <Link to="/">
          <Button variant="secondary">Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link to="/" className="hover:text-primary-600">
          Dashboard
        </Link>
        <span>/</span>
        <span className="text-gray-900 dark:text-white">{lead.name}</span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {lead.name}
          </h1>
          <span
            className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLORS[lead.status]}`}
          >
            {lead.status}
          </span>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>
            Delete
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Email
            </dt>
            <dd className="mt-1 text-sm text-gray-900 dark:text-white">
              {lead.email}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Source
            </dt>
            <dd className="mt-1 text-sm text-gray-900 dark:text-white">
              {lead.source}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Created By
            </dt>
            <dd className="mt-1 text-sm text-gray-900 dark:text-white">
              {lead.createdBy.name}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Created At
            </dt>
            <dd className="mt-1 text-sm text-gray-900 dark:text-white">
              {new Date(lead.createdAt).toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Last Updated
            </dt>
            <dd className="mt-1 text-sm text-gray-900 dark:text-white">
              {new Date(lead.updatedAt).toLocaleString()}
            </dd>
          </div>
        </dl>
      </div>

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit Lead"
      >
        <LeadForm
          initialData={lead}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
        />
      </Modal>

      <Modal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Delete Lead"
      >
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
          Are you sure you want to delete <strong>{lead.name}</strong>?
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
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
