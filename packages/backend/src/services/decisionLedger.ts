import { prisma } from '../config/database.js';

interface CreateDecisionInput {
  projectId: string;
  userId: string;
  decision: string;
  reason: string;
  alternatives?: string[];
  confidence?: number;
  context?: string;
  relatedTo?: string[];
}

export class DecisionService {
  static async createDecision(input: CreateDecisionInput): Promise<any> {
    return prisma.decision.create({
      data: {
        projectId: input.projectId,
        userId: input.userId,
        decision: input.decision,
        reason: input.reason,
        alternatives: input.alternatives || [],
        confidence: input.confidence || 0.5,
        context: input.context || null,
        relatedTo: input.relatedTo || [],
      },
    });
  }

  static async getDecisions(projectId: string, userId: string): Promise<any[]> {
    return prisma.decision.findMany({
      where: { projectId, userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getDecision(decisionId: string, userId: string): Promise<any | null> {
    return prisma.decision.findFirst({
      where: { id: decisionId, userId },
    });
  }

  static async getDecisionsByDateRange(
    projectId: string,
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<any[]> {
    return prisma.decision.findMany({
      where: {
        projectId,
        userId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async searchDecisions(projectId: string, userId: string, query: string): Promise<any[]> {
    return prisma.decision.findMany({
      where: {
        projectId,
        userId,
        OR: [
          { decision: { contains: query, mode: 'insensitive' } },
          { reason: { contains: query, mode: 'insensitive' } },
          { context: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getDecisionHistory(projectId: string, userId: string): Promise<any[]> {
    const decisions = await this.getDecisions(projectId, userId);
    return decisions.map((d) => ({
      id: d.id,
      decision: d.decision,
      reason: d.reason,
      alternatives: d.alternatives,
      confidence: d.confidence,
      createdAt: d.createdAt,
    }));
  }
}