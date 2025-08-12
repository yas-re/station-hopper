import * as z from 'zod';

export type StationData = {
  name: string;
  driveTime: number;
  trainTime: number;
  totalTime: number;
  summary: string;
};

export const stationSchema = z.object({
  name: z.string().min(1, 'Station name is required.'),
  driveTime: z.coerce.number().min(0, 'Drive time must be a positive number.'),
});

export const commutePlanSchema = z.object({
  homeAddress: z.string().min(1, 'Home address is required.'),
  workAddress: z.string().min(1, 'Work address is required.'),
  morningCommute: z.object({
    stations: z.array(stationSchema),
  }),
  returnCommute: z.object({
    stations: z.array(stationSchema),
  }),
});

export type CommutePlanFormValues = z.infer<typeof commutePlanSchema>;
