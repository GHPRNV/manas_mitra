'use server';

import {
  generateAffirmation,
  type GenerateAffirmationInput,
} from '@/ai/flows/daily-affirmations';
import {
  empatheticResponseToDailyCheckin,
  type EmpatheticResponseToDailyCheckinInput,
} from '@/ai/flows/empathetic-response-to-daily-checkin';
import {
  contextualResourceRecommendation
} from '@/ai/flows/contextual-resource-recommendation';
import { 
  analyzeStory,
  type AnalyzeStoryInput 
} from '@/ai/flows/story-analysis-flow';
import {
  analyzeChoices,
  type AnalyzeChoicesInput,
  type AnalyzeChoicesOutput,
} from '@/ai/flows/choice-analysis-flow';
import {
    voiceAgent as voiceAgentFlow,
    type ConversationInput,
} from '@/ai/flows/voice-agent-flow';

// --- Server-side rate limiting ---
const callTimestamps: Record<string, number> = {};
const MIN_INTERVAL_MS = 4000; // ~15 RPM for free tier

async function serverThrottle(key: string): Promise<void> {
  const now = Date.now();
  const last = callTimestamps[key] ?? 0;
  const wait = MIN_INTERVAL_MS - (now - last);
  if (wait > 0) {
    await new Promise((r) => setTimeout(r, wait));
  }
  callTimestamps[key] = Date.now();
}


export async function getAffirmation(input: GenerateAffirmationInput) {
  try {
    await serverThrottle('affirmation');
    const { affirmation } = await generateAffirmation(input);
    return affirmation;
  } catch (error: any) {
    console.error("Failed to generate affirmation:", error);

    // Check if it's a rate limit error
    if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('Too Many Requests')) {
      console.warn("Rate limit exceeded for affirmations, using fallback");
      return "Take a deep breath. You are capable, strong, and worthy of peace.";
    }

    // Return a default, uplifting affirmation as a fallback
    return "You have the strength to overcome any challenge. Believe in yourself.";
  }
}

export async function getCheckInResponse(
  input: EmpatheticResponseToDailyCheckinInput & { checkInData: string }
) {
  const { checkInData, ...empatheticInput } = input;

  try {
    // Make calls sequential instead of parallel to reduce burst rate
    await serverThrottle('checkin_empathetic');
    const empatheticResponse = await empatheticResponseToDailyCheckin(empatheticInput);

    // Small delay before second call
    await serverThrottle('checkin_resource');
    const resourceRecommendation = await contextualResourceRecommendation({ checkInData });

    return {
      response: empatheticResponse.response,
      recommendation: resourceRecommendation.resourceRecommendation,
    };
  } catch (error) {
    console.error("Failed to get check-in response:", error);
    return {
      response: "Thank you for sharing. It takes courage to acknowledge your feelings. Remember to be kind to yourself.",
      recommendation: "Consider trying a simple breathing exercise to help center yourself. You can find some in our Resources section."
    };
  }
}

export async function getStoryAnalysis(input: AnalyzeStoryInput) {
  try {
    await serverThrottle('story_analysis');
    const analysis = await analyzeStory(input);
    return analysis;
  } catch (error) {
    console.error("Failed to get story analysis:", error);
    return {
      analysis: "Thank you for sharing your story. It's a wonderful act of creativity to bring a new world to life with your words.",
      identifiedFeeling: "Creative"
    };
  }
}

export async function getChoiceAnalysis(input: AnalyzeChoicesInput): Promise<AnalyzeChoicesOutput> {
    try {
        await serverThrottle('choice_analysis');
        const analysis = await analyzeChoices(input);
        return analysis;
    } catch (error) {
        console.error("Failed to get choice analysis:", error);
        return {
            tendency: "Reflective",
            analysis: "You took a moment to think through your choices. This shows a thoughtful and reflective approach to situations."
        };
    }
}

export async function voiceAgent(input: ConversationInput) {
    try {
        await serverThrottle('voice_agent');
        const response = await voiceAgentFlow(input);
        return response;
    } catch (error: any) {
        console.error("Error in voice agent flow:", error);

        // Check if it's a rate limit error
        if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('Too Many Requests')) {
            console.warn("Rate limit exceeded for voice agent, using fallback response");
            return {
                response: "I'm here to listen. Take your time and share what's on your mind. I'm here for you."
            };
        }

        return { response: "I'm having a little trouble understanding. Could you please say that again?" };
    }
}

// NOTE: Gemini TTS removed to save API quota.
// The voice agent now uses free browser-based SpeechSynthesis on the client side.


