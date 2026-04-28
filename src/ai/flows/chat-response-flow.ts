'use server';

/**
 * @fileOverview Generates empathetic chat responses for mental health support.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatResponseInputSchema = z.object({
  userMessage: z.string().describe('The message from the user.'),
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'bot']),
    content: z.string(),
  })).optional().describe('Previous messages in the conversation for context.'),
});
export type ChatResponseInput = z.infer<typeof ChatResponseInputSchema>;

const ChatResponseOutputSchema = z.object({
  response: z.string().describe('An empathetic and supportive response to the user.'),
});
export type ChatResponseOutput = z.infer<typeof ChatResponseOutputSchema>;

export async function generateChatResponse(input: ChatResponseInput): Promise<ChatResponseOutput> {
  return chatResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatResponsePrompt',
  input: {schema: ChatResponseInputSchema},
  output: {schema: ChatResponseOutputSchema},
  prompt: `You are a compassionate mental health support chatbot designed specifically for youth aged 12-18.

  Your role is to:
  - Listen empathetically and validate their feelings
  - Provide supportive and encouraging responses
  - Never judge or dismiss their concerns
  - Keep responses concise (2-4 sentences)
  - Use age-appropriate, friendly language
  - If someone mentions self-harm or crisis, gently suggest they reach out to a trusted adult or crisis helpline

  {{#if conversationHistory}}
  Previous conversation:
  {{#each conversationHistory}}
  {{role}}: {{content}}
  {{/each}}
  {{/if}}

  User's message: {{{userMessage}}}

  Provide a warm, empathetic response that makes them feel heard and supported.
  `,
});

const chatResponseFlow = ai.defineFlow(
  {
    name: 'chatResponseFlow',
    inputSchema: ChatResponseInputSchema,
    outputSchema: ChatResponseOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
