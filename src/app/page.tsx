'use client';

import type {FC} from 'react';
import {useState, useEffect} from 'react';
import {getTravelSummaries, type StationSummary} from '@/lib/actions';
import type {StationData} from '@/lib/types';
import {useToast} from '@/hooks/use-toast';
import Header from '@/components/layout/header';
import LoadingSkeletons from '@/components/loading-skeletons';
import StationCard from '@/components/station-card';
import {Button} from '@/components/ui/button';
import {useCommutePlan} from '@/hooks/use-commute-plan';
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs';

const Page: FC = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [recommendedStation, setRecommendedStation] =
    useState<StationData | null>(null);
  const [alternativeStations, setAlternativeStations] = useState<
    StationData[]
  >([]);
  const {toast} = useToast();
  const {commutePlan, isLoaded} = useCommutePlan();
  const [commuteDirection, setCommuteDirection] = useState<
    'morning' | 'return'
  >('morning');

  const calculateRoutes = async () => {
    if (!commutePlan) return;

    try {
      setLoading(true);
      setRecommendedStation(null);
      setAlternativeStations([]);

      const commuteInfo =
        commuteDirection === 'morning'
          ? commutePlan.morningCommute
          : commutePlan.returnCommute;

      const stationNames = [...new Set(commuteInfo.stations.map(s => s.name))];
      const summaries: StationSummary[] =
        await getTravelSummaries(stationNames);

      if (!Array.isArray(summaries)) {
        console.error('getTravelSummaries did not return an array.');
        throw new Error('Failed to retrieve travel summaries.');
      }

      const stations: StationData[] = commuteInfo.stations
        .map(stationInfo => {
          const summary = summaries.find(s => s.name === stationInfo.name);
          if (!summary) return null;

          const trainTime = summary.travelTimeMinutes;
          return {
            name: stationInfo.name,
            driveTime: stationInfo.driveTime,
            trainTime: trainTime,
            totalTime: stationInfo.driveTime + trainTime,
            summary: summary.summary,
          };
        })
        .filter((s): s is StationData => s !== null);

      stations.sort((a, b) => a.totalTime - b.totalTime);

      setRecommendedStation(stations[0] || null);
      setAlternativeStations(stations.slice(1));
    } catch (error) {
      console.error('Failed to fetch travel summaries:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description:
          'Could not load travel information. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="flex flex-col items-center gap-6">
          <Tabs
            value={commuteDirection}
            onValueChange={value =>
              setCommuteDirection(value as 'morning' | 'return')
            }
            className="w-full max-w-md"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="morning">To Work</TabsTrigger>
              <TabsTrigger value="return">To Home</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button
            onClick={calculateRoutes}
            className="w-full max-w-xs"
            disabled={loading || !isLoaded}
          >
            {loading ? 'Calculating...' : 'Find Best Route'}
          </Button>
        </div>

        {loading && <div className="mt-12"><LoadingSkeletons /></div>}

        {!loading && (recommendedStation || alternativeStations.length > 0) && (
          <div className="mt-12">
            {recommendedStation && (
              <section
                id="recommendation"
                className="mb-12"
                aria-labelledby="recommendation-heading"
              >
                <h2
                  id="recommendation-heading"
                  className="mb-4 text-3xl font-bold tracking-tight text-foreground"
                >
                  Top Recommendation
                </h2>
                <StationCard station={recommendedStation} isRecommended />
              </section>
            )}

            {alternativeStations.length > 0 && (
              <section
                id="alternatives"
                aria-labelledby="alternatives-heading"
              >
                <h2
                  id="alternatives-heading"
                  className="mb-4 text-3xl font-bold tracking-tight text-foreground"
                >
                  Other Options
                </h2>
                <div className="grid gap-6 md:grid-cols-2">
                  {alternativeStations.map(station => (
                    <StationCard key={station.name} station={station} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Page;
