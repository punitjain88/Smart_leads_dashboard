import { Response, NextFunction } from 'express';
import { FilterQuery } from 'mongoose';
import { Lead, ILead } from '../models/Lead';
import { AuthRequest, LeadQueryParams, LeadSource, LeadStatus } from '../types';
import { ApiError } from '../middleware/errorHandler';
import { buildPaginationMeta, leadsToCsv } from '../utils/helpers';

const DEFAULT_LIMIT = 10;

const buildLeadFilter = (params: LeadQueryParams): FilterQuery<ILead> => {
  const filter: FilterQuery<ILead> = {};

  if (params.status) {
    filter.status = params.status;
  }

  if (params.source) {
    filter.source = params.source;
  }

  if (params.search) {
    const searchRegex = new RegExp(params.search, 'i');
    filter.$or = [{ name: searchRegex }, { email: searchRegex }];
  }

  return filter;
};

export const createLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const lead = await Lead.create({
      ...req.body,
      createdBy: req.user.userId,
    });

    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

export const getLeads = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt(String(req.query.page || '1'), 10);
    const limit = parseInt(String(req.query.limit || DEFAULT_LIMIT), 10);
    const sort = (req.query.sort as LeadQueryParams['sort']) || 'latest';

    const filter = buildLeadFilter({
      status: req.query.status as LeadStatus | undefined,
      source: req.query.source as LeadSource | undefined,
      search: req.query.search as string | undefined,
    });

    const sortOrder = sort === 'oldest' ? 1 : -1;
    const skip = (page - 1) * limit;

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'name email'),
      Lead.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Leads retrieved successfully',
      data: leads,
      meta: buildPaginationMeta(page, limit, total),
    });
  } catch (error) {
    next(error);
  }
};

export const getLeadById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id).populate(
      'createdBy',
      'name email'
    );

    if (!lead) {
      throw new ApiError(404, 'Lead not found');
    }

    res.status(200).json({
      success: true,
      message: 'Lead retrieved successfully',
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

export const updateLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email');

    if (!lead) {
      throw new ApiError(404, 'Lead not found');
    }

    res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      throw new ApiError(404, 'Lead not found');
    }

    res.status(200).json({
      success: true,
      message: 'Lead deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const exportLeadsCsv = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const filter = buildLeadFilter({
      status: req.query.status as LeadStatus | undefined,
      source: req.query.source as LeadSource | undefined,
      search: req.query.search as string | undefined,
    });

    const sort = (req.query.sort as LeadQueryParams['sort']) || 'latest';
    const sortOrder = sort === 'oldest' ? 1 : -1;

    const leads = await Lead.find(filter).sort({ createdAt: sortOrder });

    const csv = leadsToCsv(
      leads.map((lead) => ({
        name: lead.name,
        email: lead.email,
        status: lead.status,
        source: lead.source,
        createdAt: lead.createdAt,
      }))
    );
    const filename = `leads-export-${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};
