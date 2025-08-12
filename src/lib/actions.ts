'use server';

import {summarizeGoogleMapsData} from '@/ai/flows/summarize-google-maps-data';
import {HOME_ADDRESS} from '@/lib/mock-data';

export type StationSummary = {
  name: string;
  summary: string;
  travelTimeMinutes: number;
};

export async function getTravelSummaries(
  stationNames: string[],
  origin: string = HOME_ADDRESS
): Promise<StationSummary[]> {
  try {
    const apiKey = process.env.DISTANCE_MATRIX_API_KEY;
    if (!apiKey) {
      throw new Error('DISTANCE_MATRIX_API_KEY not set in environment variables.');
    }

    const summaries: StationSummary[] = await Promise.all(
      stationNames.map(async stationName => {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(
            origin
          )}&destinations=${encodeURIComponent(
            stationName
          )}&key=${apiKey}`
        );

        if (!response.ok) {
          throw new Error(`Google Maps API request failed with status ${response.status}`);
        }

        const data = await response.json();
        const travelTimeSeconds = data.rows[0].elements[0].duration.value;

        const result = await summarizeGoogleMapsData({
          googleMapsData: JSON.stringify(data),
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
