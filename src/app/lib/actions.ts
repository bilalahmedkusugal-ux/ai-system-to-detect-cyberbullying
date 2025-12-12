'use server';

import { generateSuggestedReplies, GenerateSuggestedRepliesOutput } from '@/ai/flows/generate-suggested-replies';

export async function getSuggestedReplies(message: string): Promise<string[]> {
  if (!message) {
    return [];
  }
  
  try {
    const result: GenerateSuggestedRepliesOutput = await generateSuggestedReplies({ message });
    return result.suggestedReplies;
  } catch (error) {
    console.error('Error generating suggested replies:', error);
    // Return a default set of replies on error, as a fallback
    return [
      "I'm not comfortable with this conversation.",
      "Let's change the subject.",
      "This topic is making me upset.",
    ];
  }
}
