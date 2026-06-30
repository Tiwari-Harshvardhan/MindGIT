import { Router } from 'express';
import { DecisionService } from '../services/decisionLedger.js';
import { prisma } from '../config/database.js';

const router = Router();

// Get all decisions (for dashboard)
router.get('/', async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      const user = await prisma.user.findFirst();
      if (!user) {
        return res.json({ success: true, decisions: [] });
      }
      const decisions = await prisma.decision.findMany({
        where: { userId: user.id },
        include: { project: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
      return res.json({ success: true, decisions });
    }
    
    const decisions = await prisma.decision.findMany({
      where: { userId },
      include: { project: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json({ success: true, decisions });
  } catch (error) {
    next(error);
  }
});

// Get decisions for a project
router.get('/:projectId', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    
    if (!userId) {
      const user = await prisma.user.findFirst();
      if (!user) {
        return res.json({ success: true, decisions: [] });
      }
      const decisions = await prisma.decision.findMany({
        where: { projectId, userId: user.id },
        orderBy: { createdAt: 'desc' },
      });
      return res.json({ success: true, decisions });
    }
    
    const decisions = await prisma.decision.findMany({
      where: { projectId, userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, decisions });
  } catch (error) {
    next(error);
  }
});

// Get decision by ID
router.get('/:projectId/:decisionId', async (req, res, next) => {
  try {
    const decision = await DecisionService.getDecision(
      req.params.decisionId,
      req.user!.id
    );
    res.json({ success: true, decision });
  } catch (error) {
    next(error);
  }
});

// Create new decision
router.post('/:projectId', async (req, res, next) => {
  try {
    const { decision, reason, alternatives, confidence, context } = req.body;
    const newDecision = await DecisionService.createDecision({
      projectId: req.params.projectId,
      userId: req.user!.id,
      decision,
      reason,
      alternatives: alternatives || [],
      confidence: confidence || 0.5,
      context,
    });
    res.json({ success: true, decision: newDecision });
  } catch (error) {
    next(error);
  }
});

export default router;