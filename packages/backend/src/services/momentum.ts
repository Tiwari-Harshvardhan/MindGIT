import { prisma } from '../config/database.js';

interface CreateIntentionInput {
  projectId: string;
  userId: string;
  content: string;
  context?: string;
  priority?: number;
}

export class MomentumService {
  static async setIntention(input: CreateIntentionInput): Promise<any> {
    // Mark previous intentions as completed
    await prisma.intention.updateMany({
      where: {
        projectId: input.projectId,
        userId: input.userId,
        isCompleted: false,
      },
      data: {
        isCompleted: true,
        completedAt: new Date(),
      },
    });

    // Create new intention
    return prisma.intention.create({
      data: {
        projectId: input.projectId,
        userId: input.userId,
        content: input.content,
        context: input.context || null,
        priority: input.priority || 0,
        isCompleted: false,
      },
    });
  }

  static async getCurrentIntention(projectId: string, userId: string): Promise<any | null> {
    return prisma.intention.findFirst({
      where: {
        projectId,
        userId,
        isCompleted: false,
      },
      orderBy: { priority: 'desc' },
    });
  }

  static async completeIntention(intentionId: string, userId: string): Promise<any> {
    return prisma.intention.update({
      where: { id: intentionId },
      data: {
        isCompleted: true,
        completedAt: new Date(),
      },
    });
  }

  static async getRecentIntentions(projectId: string, userId: string, limit = 10): Promise<any[]> {
    return prisma.intention.findMany({
      where: { projectId, userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  static async getMomentumContext(projectId: string, userId: string): Promise<any> {
    const [currentIntention, recentIntentions, recentDecisions, recentEvents] = await Promise.all([
      this.getCurrentIntention(projectId, userId),
      this.getRecentIntentions(projectId, userId, 5),
      prisma.decision.findMany({
        where: { projectId, userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.event.findMany({
        where: { projectId, userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    return {
      currentIntention,
      recentIntentions,
      recentDecisions,
      recentEvents,
    };
  }
}