import { Router, type Router as ExpressRouter } from 'express';
import { ProjectService } from '../services/projectResolver.js';
import { SnapshotService } from '../services/summarizer.js';
import { DecisionService } from '../services/decisionLedger.js';
import { ExtractorService } from '../services/extractor.js';
import { prisma } from '../config/database.js';

const router: ExpressRouter = Router();

// Get all projects
router.get('/', async (req, res, next) => {
  try {
    console.log('📊 GET /projects - User:', req.user);
    
    // Get the user ID from the request
    let userId = req.user?.id;
    
    // If no user ID, get the first user from database
    if (!userId) {
      const user = await prisma.user.findFirst();
      if (user) {
        userId = user.id;
        console.log('👤 Using first user:', user.email);
      } else {
        console.error('❌ No user found in database!');
        return res.json({ success: true, projects: [] });
      }
    }
    
    const projects = await ProjectService.getProjects(userId);
    console.log(`📊 Found ${projects.length} projects for user ${userId}`);
    
    res.json({ success: true, projects });
  } catch (error) {
    console.error('❌ Projects endpoint error:', error);
    next(error);
  }
});

// Get single project
router.get('/:projectId', async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const userId = req.user?.id;
    
    console.log(`🔍 Getting project: ${projectId} for user: ${userId}`);
    
    if (!userId) {
      const user = await prisma.user.findFirst();
      if (!user) {
        return res.status(404).json({ success: false, error: 'No user found' });
      }
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId: user.id },
      });
      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }
      return res.json({ success: true, project });
    }
    
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId },
    });
    
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    
    res.json({ success: true, project });
  } catch (error) {
    console.error('❌ Error fetching project:', error);
    next(error);
  }
});

// Get project context
router.get('/:projectId/context', async (req, res, next) => {
  try {
    const context = await ProjectService.getContext(req.params.projectId, req.user!.id);
    res.json({ success: true, context });
  } catch (error) {
    next(error);
  }
});

// Create new project
router.post('/', async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const project = await ProjectService.createProject(name, description, req.user!.id);
    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
});

// Process conversation and extract events
router.post('/:projectId/process', async (req, res, next) => {
  try {
    const { conversation } = req.body;
    const events = await ExtractorService.processConversation(
      req.params.projectId,
      conversation,
      req.user!.id
    );
    res.json({ success: true, events });
  } catch (error) {
    next(error);
  }
});

export default router;