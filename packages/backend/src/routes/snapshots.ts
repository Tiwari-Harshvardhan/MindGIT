import { Router } from 'express';
import { SnapshotService } from '../services/summarizer.js';
import { prisma } from '../config/database.js';

const router = Router();

// Get all snapshots (for dashboard)
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      // Get first user
      const user = await prisma.user.findFirst();
      if (!user) {
        return res.json({ success: true, snapshots: [] });
      }
      const snapshots = await prisma.snapshot.findMany({
        where: { userId: user.id },
        include: { project: true },
        orderBy: { date: 'desc' },
        take: 20,
      });
      return res.json({ success: true, snapshots });
    }
    
    const snapshots = await prisma.snapshot.findMany({
      where: { userId },
      include: { project: true },
      orderBy: { date: 'desc' },
      take: 20,
    });
    res.json({ success: true, snapshots });
  } catch (error) {
    next(error);
  }
});

// Get latest snapshots
router.get('/latest', async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      const user = await prisma.user.findFirst();
      if (!user) {
        return res.json({ success: true, snapshots: [] });
      }
      const snapshots = await prisma.snapshot.findMany({
        where: { userId: user.id },
        include: { project: true },
        orderBy: { date: 'desc' },
        take: 5,
      });
      return res.json({ success: true, snapshots });
    }
    
    const snapshots = await prisma.snapshot.findMany({
      where: { userId },
      include: { project: true },
      orderBy: { date: 'desc' },
      take: 5,
    });
    res.json({ success: true, snapshots });
  } catch (error) {
    next(error);
  }
});

// Generate daily snapshot for a project
router.post('/:projectId', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { events } = req.body;
    const userId = req.user?.id;
    
    if (!userId) {
      const user = await prisma.user.findFirst();
      if (!user) {
        return res.status(400).json({ success: false, error: 'No user found' });
      }
      const snapshot = await SnapshotService.generateSnapshot(projectId, events || [], user.id);
      return res.json({ success: true, snapshot });
    }
    
    const snapshot = await SnapshotService.generateSnapshot(projectId, events || [], userId);
    res.json({ success: true, snapshot });
  } catch (error) {
    next(error);
  }
});

// Get latest snapshot for a project
router.get('/:projectId/latest', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      const user = await prisma.user.findFirst();
      if (!user) {
        return res.json({ success: true, snapshot: null });
      }
      const snapshot = await prisma.snapshot.findFirst({
        where: { projectId, userId: user.id },
        orderBy: { date: 'desc' },
      });
      return res.json({ success: true, snapshot });
    }
    
    const snapshot = await prisma.snapshot.findFirst({
      where: { projectId, userId },
      orderBy: { date: 'desc' },
    });
    res.json({ success: true, snapshot });
  } catch (error) {
    next(error);
  }
});

// Get all snapshots for a project
router.get('/:projectId', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      const user = await prisma.user.findFirst();
      if (!user) {
        return res.json({ success: true, snapshots: [] });
      }
      const snapshots = await prisma.snapshot.findMany({
        where: { projectId, userId: user.id },
        orderBy: { date: 'desc' },
      });
      return res.json({ success: true, snapshots });
    }
    
    const snapshots = await prisma.snapshot.findMany({
      where: { projectId, userId },
      orderBy: { date: 'desc' },
    });
    res.json({ success: true, snapshots });
  } catch (error) {
    next(error);
  }
});

export default router;