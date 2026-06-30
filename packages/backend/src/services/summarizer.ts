import { openai, DEFAULT_MODEL, isOpenRouterConfigured } from '../config/openrouter.js';
import { prisma } from '../config/database.js';

export class SnapshotService {
  static async generateSnapshot(
    projectId: string,
    events: any[],
    userId: string
  ): Promise<any> {
    // Get project info
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    // Get recent decisions
    const decisions = await prisma.decision.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Get recent intentions
    const intentions = await prisma.intention.findMany({
      where: { projectId, isCompleted: false },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    // Check if OpenRouter is configured
    if (!isOpenRouterConfigured()) {
      console.warn('⚠️ OpenRouter not configured. Using fallback summary.');
      return this.fallbackSummary(projectId, events, decisions, intentions, userId);
    }

    try {
      const summaryData = await this.generateAISummary(
        project?.name || 'Unknown Project',
        events,
        decisions,
        intentions
      );

      // Save snapshot
      const snapshot = await prisma.snapshot.create({
        data: {
          projectId,
          userId,
          date: new Date(),
          summary20: summaryData.summary20,
          summary2m: summaryData.summary2m,
          summary10m: summaryData.summary10m || null,
          progress: summaryData.progress || [],
          decisions: summaryData.decisions || [],
          blockers: summaryData.blockers || [],
          nextActions: summaryData.nextActions || [],
        },
      });

      return snapshot;
    } catch (error) {
      console.error('❌ Snapshot generation failed:', error);
      return this.fallbackSummary(projectId, events, decisions, intentions, userId);
    }
  }

  private static async generateAISummary(
    projectName: string,
    events: any[],
    decisions: any[],
    intentions: any[]
  ): Promise<any> {
    const prompt = this.buildSummaryPrompt(projectName, events, decisions, intentions);

    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: 'system',
          content: `You are a project summary generator. Create a comprehensive project snapshot.
          
          Output format (JSON):
          {
            "summary20": "50-80 word summary (20 second read)",
            "summary2m": "300-500 word summary (2 minute read)",
            "summary10m": "1000-2000 word detailed summary (10 minute read)",
            "progress": ["Accomplishment 1", "Accomplishment 2"],
            "decisions": [{"decision": "...", "reason": "..."}],
            "blockers": ["Blocker 1", "Blocker 2"],
            "nextActions": ["Action 1", "Action 2"]
          }`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.2,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  }

  private static buildSummaryPrompt(
    projectName: string,
    events: any[],
    decisions: any[],
    intentions: any[]
  ): string {
    return `
    Generate a snapshot for project: ${projectName}
    
    Today's events:
    ${events.map((e: any) => `- ${e.content}`).join('\n')}
    
    Recent decisions:
    ${decisions.map((d: any) => `- ${d.decision} (${d.reason})`).join('\n')}
    
    Pending intentions:
    ${intentions.map((i: any) => `- ${i.content}`).join('\n')}
    `;
  }

  private static async fallbackSummary(
  projectId: string,
  events: any[],
  decisions: any[],
  intentions: any[],
  userId: string
): Promise<any> {
  const progress = events.filter((e: any) => e.type === 'TASK').map((e: any) => e.content);
  const blockers = events.filter((e: any) => e.type === 'BLOCKER').map((e: any) => e.content);
  const nextActions = intentions.map((i: any) => i.content);
  
  // Get project name
  const project = await prisma.project.findUnique({
    where: { id: projectId }
  });
  
  const projectName = project?.name || 'Unknown Project';
  
  // Generate meaningful summaries
  const summary20 = `📋 ${projectName}: ${progress.length > 0 ? `Completed: ${progress.slice(0,2).join(', ')}` : 'No tasks completed yet'}. ${blockers.length > 0 ? `Blockers: ${blockers[0]}` : 'No blockers'}. Next: ${nextActions[0] || 'Review progress'}`;
  
  const summary2m = `## ${projectName} - Progress Update\n\n` +
    `**Completed Tasks:**\n${progress.map(t => `- ${t}`).join('\n') || 'None yet'}\n\n` +
    `**Blockers:**\n${blockers.map(b => `- ${b}`).join('\n') || 'None'}\n\n` +
    `**Next Actions:**\n${nextActions.map(a => `- ${a}`).join('\n') || 'Review and plan next steps'}`;
  
  return await prisma.snapshot.create({
    data: {
      projectId,
      userId,
      date: new Date(),
      summary20,
      summary2m,
      summary10m: summary2m + '\n\n' + `Full events: ${events.length} events captured.`,
      progress: progress.length > 0 ? progress : ['No tasks completed'],
      decisions: decisions.map((d: any) => ({ decision: d.decision, reason: d.reason })),
      blockers: blockers.length > 0 ? blockers : ['No blockers reported'],
      nextActions: nextActions.length > 0 ? nextActions : ['Review progress and plan next steps'],
    },
  });
}

  static async getLatestSnapshot(projectId: string, userId: string) {
    return prisma.snapshot.findFirst({
      where: { projectId, userId },
      orderBy: { date: 'desc' },
    });
  }

  static async getSnapshots(projectId: string, userId: string) {
    return prisma.snapshot.findMany({
      where: { projectId, userId },
      orderBy: { date: 'desc' },
    });
  }
}