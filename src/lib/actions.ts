'use server';

import {summarizeGoogleMapsData} from '@/ai/flows/summarize-google-maps-data';
import {getMockMapsData} from '@/lib/mock-data';

export type StationSummary = {
  name: string;
  summary: string;
  travelTimeMinutes: number;
};

export async function getTravelSummaries(
  stationNames: string[]
): Promise<StationSummary[]> {
  try {
    const summaries: StationSummary[] = await Promise.all(
      stationNames.map(async stationName => {
        const mockData = getMockMapsData(stationName);
        // Add a small delay to simulate network latency
        await new Promise(resolve =>
          setTimeout(resolve, Math.random() * 500 + 200)
        );
        const result = await summarizeGoogleMapsData({
          googleMapsData: JSON.stringify(mockData),
        });
        return {
          name: stationName,
          summary: result.summary,
          travelTimeMinutes: result.travelTimeMinutes,
        };
      })
    );
    return summaries;
  } catch (error) {
    console.error('Error in getTravelSummaries:', error);
    throw new Error('Failed to get travel summaries from AI flow.');
  }
}
