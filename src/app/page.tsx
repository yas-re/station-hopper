'use client';

import type { FC } from 'react';
import { useState, useEffect } from 'react';
import { getTravelSummaries, type StationSummary } from '@/lib/actions';
import type { StationData } from '@/lib/types';
import { DRIVE_TIME_MIN, HOME_ADDRESS, WORK_ADDRESS } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/layout/header';
import LoadingSkeletons from '@/components/loading-skeletons';
import StationCard from '@/components/station-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Home, Briefcase, ArrowRight } from 'lucide-react';

const parseTravelTime = (summary: string): number => {
  const timeMatch = summary.match(/\d+/);
  return timeMatch ? parseInt(timeMatch[0], 10) : Infinity;
};

const Page: FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [recommendedStation, setRecommendedStation] = useState<StationData | null>(null);
  const [alternativeStations, setAlternativeStations] = useState<StationData[]>([]);
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchAndProcessData = async () => {
      try {
        setLoading(true);
        const summaries: StationSummary[] = await getTravelSummaries();

        const stations: StationData[] = summaries.map(summary => {
          const trainTime = parseTravelTime(summary.summary);
          return {
            name: summary.name,
            driveTime: DRIVE_TIME_MIN,
            trainTime: trainTime,
            totalTime: DRIVE_TIME_MIN + trainTime,
            summary: summary.summary,
          };
        });

        stations.sort((a, b) => a.totalTime - b.totalTime);

        setRecommendedStation(stations[0] || null);
        setAlternativeStations(stations.slice(1));
      } catch (error) {
        console.error('Failed to fetch travel summaries:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not load travel information. Please try again later.',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAndProcessData();
  }, [toast]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <Card className="mb-8 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl">Your Daily Commute</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between text-sm sm:text-base">
            <div className="flex items-center gap-2">
              <Home className="h-5 w-5 text-primary" />
              <span>{HOME_ADDRESS}</span>
            </div>
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <span>{WORK_ADDRESS}</span>
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <LoadingSkeletons />
        ) : (
          <>
            {recommendedStation && (
              <section id="recommendation" className="mb-12" aria-labelledby="recommendation-heading">
                <h2 id="recommendation-heading" className="text-3xl font-bold tracking-tight text-foreground mb-4">
                  Top Recommendation
                </h2>
                <StationCard station={recommendedStation} isRecommended />
              </section>
            )}

            {alternativeStations.length > 0 && (
              <section id="alternatives" className="mb-12" aria-labelledby="alternatives-heading">
                <h2 id="alternatives-heading" className="text-3xl font-bold tracking-tight text-foreground mb-4">
                  Other Options
                </h2>
                <div className="grid gap-6 md:grid-cols-2">
                  {alternativeStations.map(station => (
                    <StationCard key={station.name} station={station} />
                  ))}
                </div>
              </section>
            )}
            
            <section id="settings" aria-labelledby="settings-heading">
              <h2 id="settings-heading" className="text-3xl font-bold tracking-tight text-foreground mb-4">
                Settings
              </h2>
              <Card>
                <CardHeader>
                  <CardTitle>Departure Reminders</CardTitle>
                  <CardDescription>Get notifications for optimal departure times.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-4">
                    <Switch
                      id="reminders-switch"
                      checked={remindersEnabled}
                      onCheckedChange={setRemindersEnabled}
                      aria-label="Toggle departure reminders"
                    />
                    <Label htmlFor="reminders-switch" className="flex-grow">
                      Enable Reminders
                    </Label>
                  </div>
                  {remindersEnabled && (
                    <p className="text-sm text-muted-foreground mt-4 p-3 bg-accent/20 rounded-md border border-accent/30">
                      Station Hopper will request permission to send notifications to provide timely departure alerts.
                    </p>
                  )}
                </CardContent>
              </Card>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default Page;
