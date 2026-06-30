import { Router, type Router as ExpressRouter } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { prisma } from '../config/database.js';
import projectRoutes from './projects.js';
import snapshotRoutes from './snapshots.js';
import decisionRoutes from './decisions.js';

const router: ExpressRouter = Router();

// Apply auth to all routes
router.use(authMiddleware);

// Mount routes
router.use('/projects', projectRoutes);
router.use('/snapshots', snapshotRoutes);
router.use('/decisions', decisionRoutes);

// Events endpoint - for extension to send captured conversations
router.post('/events', async (req, res, next) => {
  try {
    console.log('📥 Received event:', req.body);
    
    const { ExtractorService } = await import('../services/extractor.js');
    const eventData = req.body;
    
    const { ProjectService } = await import('../services/projectResolver.js');
    
    // Get or create a user
    let user = await prisma.user.findFirst();
    
    if (!user) {
      // Create a default user if none exists
      console.log('👤 No user found, creating default user...');
      user = await prisma.user.create({
        data: {
          email: 'default@mindgit.com',
          name: 'Default User',
          apiKey: 'default-api-key',
        },
      });
      console.log('✅ Created default user:', user.email);
    }
    
    const userId = user.id;
    console.log('👤 Using user:', user.email, userId);
    
    const projectResult = await ProjectService.resolveProject(
      {
        messages: eventData.messages || [],
        threadTitle: eventData.threadTitle,
        metadata: eventData.metadata
      },
      userId
    );
    
    console.log('📁 Project resolved:', projectResult.project.name);
    const projectId = projectResult.project.id;
    
    const events = await ExtractorService.processConversation(
      projectId,
      eventData,
      userId
    );
    
    console.log('✅ Events saved:', events.length);
    
    res.json({
      success: true,
      events: events,
      project: projectResult.project,
      isNewProject: projectResult.isNew
    });
  } catch (error) {
    console.error('❌ Events endpoint error:', error);
    next(error);
  }
});

export default router;