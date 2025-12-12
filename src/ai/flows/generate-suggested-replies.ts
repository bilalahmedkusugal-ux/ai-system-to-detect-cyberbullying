'use server';

/**
 * @fileOverview Generates suggested replies for toxic messages.
 *
 * - generateSuggestedReplies - A function that generates suggested replies for toxic messages.
 * - GenerateSuggestedRepliesInput - The input type for the generateSuggestedReplies function.
 * - GenerateSuggestedRepliesOutput - The return type for the generateSuggestedReplies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSuggestedRepliesInputSchema = z.object({
  message: z.string().describe('The toxic message to generate replies for.'),
});

export type GenerateSuggestedRepliesInput = z.infer<typeof GenerateSuggestedRepliesInputSchema>;

const GenerateSuggestedRepliesOutputSchema = z.object({
  suggestedReplies: z.array(z.string()).describe('The suggested replies for the toxic message.'),
});

export type GenerateSuggestedRepliesOutput = z.infer<typeof GenerateSuggestedRepliesOutputSchema>;

export async function generateSuggestedReplies(
  input: GenerateSuggestedRepliesInput
): Promise<GenerateSuggestedRepliesOutput> {
  return generateSuggestedRepliesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSuggestedRepliesPrompt',
  input: {schema: GenerateSuggestedRepliesInputSchema},
  output: {schema: GenerateSuggestedRepliesOutputSchema},
  prompt: `You are a helpful AI assistant that generates suggested replies for toxic messages.

  Given the following toxic message, generate 3 suggested replies that are non-aggressive and aim to de-escalate the situation.

  Toxic Message: {{{message}}}

  The suggested replies should be appropriate and helpful in countering cyberbullying.

  Output the suggested replies as a JSON array of strings.`,
});

const generateSuggestedRepliesFlow = ai.defineFlow(
  {
    name: 'generateSuggestedRepliesFlow',
    inputSchema: GenerateSuggestedRepliesInputSchema,
    outputSchema: GenerateSuggestedRepliesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
