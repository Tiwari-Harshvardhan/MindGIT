import { openai, DEFAULT_MODEL, isOpenRouterConfigured } from '../config/openrouter.js';
import { prisma } from '../config/database.js';

// Local enum
enum EventType {
  DECISION = 'DECISION',
  TASK = 'TASK',
  BLOCKER = 'BLOCKER',
  INSIGHT = 'INSIGHT',
  QUESTION = 'QUESTION',
  GOAL = 'GOAL',
  GENERAL = 'GENERAL',
}

export class ExtractorService {
  static async processConversation(
    projectId: string,
    conversationData: any,
    userId: string
  ): Promise<any[]> {
    try {
      // Save raw conversation
      const conversation = await prisma.conversation.create({
        data: {
          projectId,
          userId,
          platform: conversationData.platform || 'unknown',
          threadTitle: conversationData.threadTitle || 'Untitled',
          messages: conversationData.messages || [],
          metadata: conversationData.metadata || {},
          processed: false,
        },
      });

      // Extract events using AI (with fallback)
      let events = [];
      try {
        events = await this.extractEvents(conversationData.messages, projectId);
      } catch (error) {
        console.warn('⚠️ AI extraction failed, using fallback:', error.message);
        events = this.fallbackExtraction(conversationData.messages);
      }

      // Save extracted events
      const savedEvents: any[] = [];
      for (const event of events) {
        try {
          const saved = await prisma.event.create({
            data: {
              projectId,
              userId,
              conversationId: conversation.id,
              type: event.type || 'GENERAL',
              content: event.content || 'Extracted from conversation',
              confidence: event.confidence || 0.3,
              metadata: event.metadata || {},
            },
          });
          savedEvents.push(saved);

          // If it's a decision, also add to decision ledger
          if (event.type === 'DECISION') {
            await prisma.decision.create({
              data: {
                projectId,
                userId,
                decision: event.content || 'Unknown decision',
                reason: event.reason || 'Extracted from conversation',
                alternatives: event.alternatives || [],
                confidence: event.confidence || 0.3,
                context: event.context || conversationData.threadTitle,
              },
            });
          }
        } catch (error) {
          console.warn('⚠️ Failed to save event:', error.message);
        }
      }

      // Mark conversation as processed
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { processed: true },
      });

      return savedEvents;
    } catch (error) {
      console.error('❌ Process conversation error:', error);
      return [];
    }
  }

  private static async extractEvents(
    messages: any[],
    projectId: string
  ): Promise<any[]> {
    // Check if OpenRouter is configured
    if (!isOpenRouterConfigured() || !DEFAULT_MODEL) {
      console.warn('⚠️ OpenRouter not configured. Using fallback extraction.');
      return this.fallbackExtraction(messages);
    }

    try {
      const prompt = this.buildExtractionPrompt(messages);
      
      const response = await openai.chat.completions.create({
        model: DEFAULT_MODEL,
        messages: [
          {
            role: 'system',
            content: `You are a knowledge extraction system. Extract structured events from conversations.
            
            Event types:
            - DECISION: A choice made (e.g., "We'll use LightGBM")
            - TASK: An action item (e.g., "Clean the LST data")
            - BLOCKER: An obstacle (e.g., "Missing NDVI data")
            - INSIGHT: A learning or discovery (e.g., "NDVI correlates with heat")
            - QUESTION: An open question (e.g., "What temporal interpolation method?")
            - GOAL: An objective (e.g., "Build district-level heat model")
            
            Return JSON only. Include:
            - events: array of events
            - project: detected project name (if any)
            - summary: brief summary of the conversation`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.1,
        response_format: { type: 'json_object' },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return result.events || [];
    } catch (error) {
      console.error('❌ Extraction failed:', error);
      return this.fallbackExtraction(messages);
    }
  }

  private static buildExtractionPrompt(messages: any[]): string {
    const conversationText = messages
      .map((m: any) => `${m.role}: ${m.content}`)
      .join('\n\n');

    return `
    Extract events from this conversation:
    
    ${conversationText}
    
    Return JSON with:
    {
      "events": [
        {
          "type": "DECISION|TASK|BLOCKER|INSIGHT|QUESTION|GOAL",
          "content": "Description of the event",
          "confidence": 0.9,
          "reason": "For decisions only: why was this chosen?",
          "alternatives": ["For decisions only: what were the alternatives?"],
          "context": "Additional context if needed"
        }
      ],
      "project": "Detected project name",
      "summary": "Brief summary of the conversation"
    }
    `;
  }

  private static fallbackExtraction(messages: any[]): any[] {
  const events: any[] = [];
  const text = messages.map((m: any) => m.content).join(' ');
  
  // Only create events if there's real content
  if (text.length < 20) return events;
  
  // Look for real decision keywords with context
  const decisionMatch = text.match(/decide|choose|pick|use|will|going to|should|recommend|select|implement/i);
  if (decisionMatch && text.length > 50) {
    const sentences = text.split(/[.!?]+/);
    const decisionSentence = sentences.find(s => 
      /decide|choose|pick|use|will|going to|should|recommend/i.test(s)
    );
    if (decisionSentence && decisionSentence.length > 10) {
      events.push({
        type: 'DECISION',
        content: decisionSentence.trim(),
        confidence: 0.4,
        reason: 'Extracted from conversation context',
        alternatives: [],
      });
    }
  }
  
  // Look for real task keywords
  const taskMatch = text.match(/need to|should|must|task|action|do this|next step|todo|to do/i);
  if (taskMatch && text.length > 30) {
    const sentences = text.split(/[.!?]+/);
    const taskSentence = sentences.find(s => 
      /need to|should|must|task|action|do this|next step|todo/i.test(s)
    );
    if (taskSentence && taskSentence.length > 10) {
      events.push({
        type: 'TASK',
        content: taskSentence.trim(),
        confidence: 0.4,
      });
    }
  }
  
  return events;
}
}