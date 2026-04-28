import { NextRequest, NextResponse } from 'next/server';
import { generateChatResponse } from '@/ai/flows/chat-response-flow';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userMessage, conversationHistory } = body;

    if (!userMessage || typeof userMessage !== 'string') {
      return NextResponse.json(
        { error: 'Invalid request: userMessage is required' },
        { status: 400 }
      );
    }

    const result = await generateChatResponse({
      userMessage,
      conversationHistory: conversationHistory || [],
    });

    return NextResponse.json({ response: result.response });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}
