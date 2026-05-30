import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtPayload } from '../types';

export const generateToken = (payload: JwtPayload): string => {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.jwtSecret, options);
};

export const buildPaginationMeta = (
  page: number,
  limit: number,
  total: number
) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit) || 1,
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

export const escapeCsvValue = (value: string): string => {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
};

export const leadsToCsv = (
  leads: Array<{
    name: string;
    email: string;
    status: string;
    source: string;
    createdAt: Date;
  }>
): string => {
  const headers = ['Name', 'Email', 'Status', 'Source', 'Created At'];
  const rows = leads.map((lead) =>
    [
      escapeCsvValue(lead.name),
      escapeCsvValue(lead.email),
      escapeCsvValue(lead.status),
      escapeCsvValue(lead.source),
      escapeCsvValue(lead.createdAt.toISOString()),
    ].join(',')
  );

  return [headers.join(','), ...rows].join('\n');
};
