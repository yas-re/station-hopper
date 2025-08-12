'use server';
/**
 * @fileOverview Summarizes Google Maps API data to extract essential travel information.
 *
 * - summarizeGoogleMapsData - A function that summarizes Google Maps data.
 * - SummarizeGoogleMapsDataInput - The input type for the summarizeGoogleMapsData function.
 * - SummarizeGoogleMapsDataOutput - The return type for the summarizeGoogleMapsData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeGoogleMapsDataInputSchema = z.object({
  googleMapsData: z
    .string()
    .describe('The raw JSON response from the Google Maps Distance Matrix API.'),
});
export type SummarizeGoogleMapsDataInput = z.infer<
  typeof SummarizeGoogleMapsDataInputSchema
>;

const SummarizeGoogleMapsDataOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise summary of the Google Maps data, including travel time and mode of transport for each station.'
    ),
  travelTimeMinutes: z.number().describe('The travel time in minutes.')
});
export type SummarizeGoogleMapsDataOutput = z.infer<
  typeof SummarizeGoogleMapsDataOutputSchema
>;

export async function summarizeGoogleMapsData(
  input: SummarizeGoogleMapsDataInput
): Promise<SummarizeGoogleMapsDataOutput> {
  return summarizeGoogleMapsDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeGoogleMapsDataPrompt',
  input: {schema: SummarizeGoogleMapsDataInputSchema},
  output: {schema: SummarizeGoogleMapsDataOutputSchema},
  prompt: `You are an AI assistant that summarizes travel information from Google Maps API responses.

  Given the following Google Maps API data:
  \"\"\"{{googleMapsData}}\"\"\" 

  Extract the travel time in minutes and provide a concise summary.
  The summary should be easy to understand and help the user quickly identify the best option without sifting through unnecessary data.
  Focus on the fastest routes.
  The travelTimeMinutes should be an integer representing the total travel time.
  `,
});

const summarizeGoogleMapsDataFlow = ai.defineFlow(
  {
    name: 'summarizeGoogleMapsDataFlow',
    inputSchema: SummarizeGoogleMapsDataInputSchema,
    outputSchema: SummarizeGoogleMapsDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
