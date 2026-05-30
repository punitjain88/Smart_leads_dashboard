import { FormEvent, useState } from 'react';
import {
  CreateLeadInput,
  LEAD_SOURCES,
  LEAD_STATUSES,
  Lead,
  LeadSource,
  LeadStatus,
  UpdateLeadInput,
} from '../../types';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';

interface LeadFormProps {
  initialData?: Lead;
  onSubmit: (data: CreateLeadInput | UpdateLeadInput) => Promise<void>;
  onCancel: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  source?: string;
}

export function LeadForm({ initialData, onSubmit, onCancel }: LeadFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [status, setStatus] = useState<LeadStatus>(initialData?.status || 'New');
  const [source, setSource] = useState<LeadSource | ''>(initialData?.source || '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!name.trim()) newErrors.name = 'Name is required';
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!source) newErrors.source = 'Source is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        email: email.trim(),
        status,
        source: source as LeadSource,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        placeholder="Enter lead name"
      />
      <Input
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        placeholder="Enter email address"
      />
      <Select
        label="Status"
        value={status}
        onChange={(e) => setStatus(e.target.value as typeof status)}
        options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
      />
      <Select
        label="Source"
        value={source}
        onChange={(e) => setSource(e.target.value as typeof source)}
        error={errors.source}
        placeholder="Select source"
        options={LEAD_SOURCES.map((s) => ({ value: s, label: s }))}
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {initialData ? 'Update Lead' : 'Create Lead'}
        </Button>
      </div>
    </form>
  );
}
