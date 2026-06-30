import { prisma } from '../config/database.js';

export class ProjectService {
  static async getProjects(userId: string): Promise<any[]> {
    return prisma.project.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  static async createProject(name: string, description: string | undefined, userId: string): Promise<any> {
    // Check if project already exists
    const existing = await prisma.project.findFirst({
      where: {
        userId,
        name: {
          equals: name,
          mode: 'insensitive',
        },
      },
    });
    
    if (existing) {
      return existing;
    }
    
    return prisma.project.create({
      data: {
        name,
        description: description || '',
        userId,
        status: 'ACTIVE',
      },
    });
  }

  static async resolveProject(
    conversation: { messages: any[]; threadTitle?: string; metadata?: any },
    userId: string
  ): Promise<{ project: any; isNew: boolean; confidence: number }> {
    // Try to detect project name from conversation
    const detectedProject = await this.detectProjectName(conversation);

    // If a valid project name is detected
    if (detectedProject) {
      // Check if project exists for this user
      const existing = await prisma.project.findFirst({
        where: {
          userId,
          name: {
            equals: detectedProject,
            mode: 'insensitive',
          },
        },
      });

      if (existing) {
        return { project: existing, isNew: false, confidence: 0.9 };
      }

      // Create new project
      const project = await prisma.project.create({
        data: {
          name: detectedProject,
          userId,
          description: `Project: ${detectedProject}`,
        },
      });

      return { project, isNew: true, confidence: 0.8 };
    }

    // No project detected - use existing "UrbanCool" or create one
    let urbanCool = await prisma.project.findFirst({
      where: {
        userId,
        name: 'UrbanCool',
      },
    });

    if (!urbanCool) {
      // Check if there are any projects
      const existingProjects = await this.getProjects(userId);
      
      if (existingProjects.length > 0) {
        // Use the first project
        return { project: existingProjects[0], isNew: false, confidence: 0.3 };
      }
      
      // Create default project
      urbanCool = await prisma.project.create({
        data: {
          name: 'UrbanCool',
          userId,
          description: 'Default project for UrbanCool',
        },
      });
    }

    return { project: urbanCool, isNew: false, confidence: 0.5 };
  }

  private static async detectProjectName(conversation: { messages: any[]; threadTitle?: string }): Promise<string | null> {
    // Check thread title first
    if (conversation.threadTitle && 
        conversation.threadTitle !== 'Untitled' && 
        conversation.threadTitle !== 'Recents' &&
        conversation.threadTitle !== 'New Chat') {
      return conversation.threadTitle;
    }

    // Get all messages text
    const fullText = conversation.messages.map((m: any) => m.content).join(' ');
    
    // Look for explicit project mentions
    const patterns = [
      /project\s+(?:called|named|is)\s+["']?([A-Za-z0-9\s]+)["']?/i,
      /working\s+on\s+["']?([A-Za-z0-9\s]+)["']?/i,
      /building\s+["']?([A-Za-z0-9\s]+)["']?/i,
    ];

    for (const pattern of patterns) {
      const match = fullText.match(pattern);
      if (match) {
        let name = match[1].trim();
        name = name.replace(/^(called|named|for|about)\s+/i, '');
        if (name.length > 2 && name.length < 50 && 
            !['Recents', 'General', 'Untitled', 'Test', 'Chat', 'New Chat'].includes(name) &&
            !name.includes('LightGBM') && 
            !name.includes('dataset') &&
            !name.includes('feature store') &&
            !name.includes('question')) {
          return name;
        }
      }
    }

    return null;
  }

  static async getContext(projectId: string, userId: string): Promise<any> {
    const snapshot = await prisma.snapshot.findFirst({
      where: { projectId, userId },
      orderBy: { date: 'desc' },
    });

    const intentions = await prisma.intention.findMany({
      where: {
        projectId,
        userId,
        isCompleted: false,
      },
      orderBy: { priority: 'desc' },
    });

    const decisions = await prisma.decision.findMany({
      where: { projectId, userId },
      orderBy: { createdAt: 'desc' },
      take: 3,
    });

    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    return {
      summary: snapshot?.summary20 || 'No snapshot available yet.',
      status: project?.status || 'ACTIVE',
      lastActivity: snapshot?.date || new Date(),
      recentDecisions: decisions,
      currentIntentions: intentions,
      nextActions: intentions.map((i: any) => i.content),
    };
  }
}