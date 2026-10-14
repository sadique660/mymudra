import type { Request, Response, NextFunction } from 'express';
import { DashboardService } from './dashboard.service.js';

export async function getUserDashboardHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const dashboard = await DashboardService.getUserDashboard(userId);
    res.json(dashboard);
  } catch (error) {
    next(error);
  }
}

export async function getManagerDashboardHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const dashboard = await DashboardService.getManagerDashboard(userId);
    res.json(dashboard);
  } catch (error) {
    next(error);
  }
}

export async function getStatsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await DashboardService.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

export async function getActivityHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const activities = await DashboardService.getActivity(limit);
    res.json(activities);
  } catch (error) {
    next(error);
  }
}

export async function getLeadStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const statusData = await DashboardService.getLeadStatusDistribution();
    res.json(statusData);
  } catch (error) {
    next(error);
  }
}

export async function getLeadSourcesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const sources = await DashboardService.getLeadSources();
    res.json(sources);
  } catch (error) {
    next(error);
  }
}

export async function getTopPerformersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = parseInt(req.query.limit as string) || 5;
    const performers = await DashboardService.getTopPerformers(limit);
    res.json(performers);
  } catch (error) {
    next(error);
  }
}

export async function getUpcomingFollowupsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = parseInt(req.query.limit as string) || 5;
    const followups = await DashboardService.getUpcomingFollowups(limit);
    res.json(followups);
  } catch (error) {
    next(error);
  }
}

export async function getRecentVisitsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = parseInt(req.query.limit as string) || 5;
    const visits = await DashboardService.getRecentVisits(limit);
    res.json(visits);
  } catch (error) {
    next(error);
  }
}
