'use server';

/**
 * @fileOverview This flow analyzes voting patterns and flags suspicious activities that may indicate fraudulent behavior.
 *
 * - detectVoteFraud - A function that handles the detection of fraudulent voting activities.
 * - DetectVoteFraudInput - The input type for the detectVoteFraud function.
 * - DetectVoteFraudOutput - The return type for the detectVoteFraud function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectVoteFraudInputSchema = z.object({
  voteAddresses: z
    .array(z.string())
    .describe('An array of voter addresses to analyze for fraudulent activity.'),
  electionDetails: z
    .string()
    .describe('Details about the election, including candidates and voting rules.'),
});
export type DetectVoteFraudInput = z.infer<typeof DetectVoteFraudInputSchema>;

const DetectVoteFraudOutputSchema = z.object({
  isFraudulent: z
    .boolean()
    .describe('Whether or not the voting patterns indicate fraudulent activity.'),
  fraudExplanation: z
    .string()
    .describe('An explanation of why the voting patterns are considered fraudulent.'),
});
export type DetectVoteFraudOutput = z.infer<typeof DetectVoteFraudOutputSchema>;

export async function detectVoteFraud(input: DetectVoteFraudInput): Promise<DetectVoteFraudOutput> {
  return detectVoteFraudFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectVoteFraudPrompt',
  input: {schema: DetectVoteFraudInputSchema},
  output: {schema: DetectVoteFraudOutputSchema},
  prompt: `You are an expert in detecting fraudulent voting activity.

You will be provided with a list of voter addresses and details about the election.
Your task is to analyze the voting patterns and determine if there is any suspicious activity that may indicate fraud.

Consider factors such as:
- Multiple votes originating from the same address.
- Unusual voting patterns that deviate significantly from expected distributions.
- Any other anomalies that suggest fraudulent behavior.

Election Details: {{{electionDetails}}}
Voter Addresses: {{{voteAddresses}}}

Based on your analysis, determine whether the voting patterns are fraudulent and provide an explanation for your reasoning.
Set the isFraudulent output field to true if you suspect fraud, and provide a detailed explanation in the fraudExplanation field.`,
});

const detectVoteFraudFlow = ai.defineFlow(
  {
    name: 'detectVoteFraudFlow',
    inputSchema: DetectVoteFraudInputSchema,
    outputSchema: DetectVoteFraudOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
