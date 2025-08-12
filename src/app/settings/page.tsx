'use client';

import type {FC} from 'react';
import {useEffect} from 'react';
import {useFieldArray, useForm, useFormContext} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import * as z from 'zod';
import {useToast} from '@/hooks/use-toast';
import Header from '@/components/layout/header';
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
import {Trash2, Plus, Briefcase, Home} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {STATIONS} from '@/lib/mock-data';
import {useCommutePlan} from '@/hooks/use-commute-plan';
import {commutePlanSchema} from '@/lib/types';
import type {CommutePlanFormValues} from '@/lib/types';

const SettingsPage: FC = () => {
  const {toast} = useToast();
  const {commutePlan, setCommutePlan, isLoaded} = useCommutePlan();

  const form = useForm<CommutePlanFormValues>({
    resolver: zodResolver(commutePlanSchema),
    defaultValues: commutePlan,
  });

  useEffect(() => {
    if (isLoaded) {
      form.reset(commutePlan);
    }
  }, [isLoaded, commutePlan, form]);

  const onSubmit = (data: CommutePlanFormValues) => {
    setCommutePlan(data);
    toast({
      title: 'Settings Saved',
      description: 'Your commute plan has been updated.',
    });
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <main className="container mx-auto max-w-4xl px-4 py-8">
          <p>Loading settings...</p>
        </main>
      </div>
    );
  }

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

            <Button type="submit" className="w-full">
              Save Settings
            </Button>
          </form>
        </Form>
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

export default SettingsPage;
