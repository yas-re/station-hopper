'use client';

import type {FC} from 'react';
import {useState, useEffect} from 'react';
import {useFieldArray, useForm, useFormContext} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import * as z from 'zod';
import {getTravelSummaries, type StationSummary} from '@/lib/actions';
import type {StationData} from '@/lib/types';
import {STATIONS, HOME_ADDRESS, WORK_ADDRESS} from '@/lib/mock-data';
import {useToast} from '@/hooks/use-toast';
import Header from '@/components/layout/header';
import LoadingSkeletons from '@/components/loading-skeletons';
import StationCard from '@/components/station-card';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {Trash2, Plus, ArrowRight, Briefcase, Home} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const stationSchema = z.object({
  name: z.string().min(1, 'Station name is required.'),
  driveTime: z.coerce.number().min(1, 'Drive time must be at least 1.'),
});

const commutePlanSchema = z.object({
  homeAddress: z.string().min(1, 'Home address is required.'),
  workAddress: z.string().min(1, 'Work address is required.'),
  morningCommute: z.object({
    stations: z.array(stationSchema),
  }),
  returnCommute: z.object({
    stations: z.array(stationSchema),
  }),
});

type CommutePlanFormValues = z.infer<typeof commutePlanSchema>;

const Page: FC = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [recommendedStation, setRecommendedStation] =
    useState<StationData | null>(null);
  const [alternativeStations, setAlternativeStations] = useState<
    StationData[]
  >([]);
  const {toast} = useToast();

  const form = useForm<CommutePlanFormValues>({
    resolver: zodResolver(commutePlanSchema),
    defaultValues: {
      homeAddress: HOME_ADDRESS,
      workAddress: WORK_ADDRESS,
      morningCommute: {
        stations: STATIONS.map(s => ({name: s.name, driveTime: 10})),
      },
      returnCommute: {
        stations: STATIONS.map(s => ({name: s.name, driveTime: 15})),
      },
    },
  });

  const {
    fields: morningFields,
    append: morningAppend,
    remove: morningRemove,
  } = useFieldArray({
    control: form.control,
    name: 'morningCommute.stations',
  });

  const {
    fields: returnFields,
    append: returnAppend,
    remove: returnRemove,
  } = useFieldArray({
    control: form.control,
    name: 'returnCommute.stations',
  });

  const onSubmit = async (data: CommutePlanFormValues) => {
    try {
      setLoading(true);
      setRecommendedStation(null);
      setAlternativeStations([]);
      const stationNames = [
        ...new Set(data.morningCommute.stations.map(s => s.name)),
      ];
      const summaries: StationSummary[] = await getTravelSummaries(stationNames);

      const stations: StationData[] = data.morningCommute.stations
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
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Commute Details</CardTitle>
                <CardDescription>
                  Enter your home and work locations to get started.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="homeAddress"
                    render={({field}) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Home className="h-4 w-4" /> Home Address
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Orpington" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="workAddress"
                    render={({field}) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4" /> Work Address
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Central London"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <StationManager
                title="Morning Commute"
                description="Stations to drive to in the morning."
                fieldArrayName="morningCommute.stations"
              />
              <StationManager
                title="Return Commute"
                description="Stations to drive/cab from in the evening."
                fieldArrayName="returnCommute.stations"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Calculating...' : 'Find Best Route'}
            </Button>
          </form>
        </Form>

        {loading && <LoadingSkeletons />}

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

interface StationManagerProps {
  title: string;
  description: string;
  fieldArrayName: 'morningCommute.stations' | 'returnCommute.stations';
}

const StationManager: FC<StationManagerProps> = ({
  title,
  description,
  fieldArrayName,
}) => {
  const {control} = useFormContext<CommutePlanFormValues>();
  const {fields, append, remove} = useFieldArray({
    control,
    name: fieldArrayName,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-start gap-2">
            <div className="grid flex-1 grid-cols-2 gap-2">
              <FormField
                control={control}
                name={`${fieldArrayName}.${index}.name`}
                render={({field}) => (
                  <FormItem>
                    <FormLabel className="sr-only">Station</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select station" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STATIONS.map(s => (
                          <SelectItem key={s.id} value={s.name}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={`${fieldArrayName}.${index}.driveTime`}
                render={({field}) => (
                  <FormItem>
                    <FormLabel className="sr-only">Drive Time</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input type="number" {...field} className="pr-12" />
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-muted-foreground">
                          mins
                        </span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(index)}
              className="mt-1 shrink-0"
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Remove</span>
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => append({name: '', driveTime: 10})}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Station
        </Button>
      </CardContent>
    </Card>
  );
};

export default Page;
