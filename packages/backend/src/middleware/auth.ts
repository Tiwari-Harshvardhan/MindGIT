import { Request, Response, NextFunction } from 'express';
import { config } from '../config/index.js';
import { prisma } from '../config/database.js';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'] || req.query.apiKey;
  
  console.log('🔑 Auth - API Key:', apiKey);
  console.log('🔑 Auth - Expected Key:', config.apiKey);
  
  if (!apiKey || apiKey !== config.apiKey) {
    console.log('❌ Auth failed - Invalid API key');
    return res.status(401).json({
      success: false,
      error: 'Invalid or missing API key',
    });
  }
  
  // Get the actual user from database
  try {
    // Try to find user by API key first
    let user = await prisma.user.findFirst({
      where: { apiKey: String(apiKey) }
    });
    
    // If not found, get the first user
    if (!user) {
      console.log('👤 No user found with API key, getting first user...');
      user = await prisma.user.findFirst();
    }
    
    if (user) {
      req.user = { id: user.id, apiKey: String(apiKey) };
      console.log('👤 Auth user found:', user.email, 'ID:', user.id);
    } else {
      console.error('❌ No user found in database!');
      return res.status(401).json({
        success: false,
        error: 'User not found',
      });
    }
  } catch (error) {
    console.error('❌ Auth error:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication error',
    });
  }
  
  next();
};

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        apiKey: string;
      };
    }
  }
}