import type { FC } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Car, Train, Sparkles } from 'lucide-react';
import type { StationData } from '@/lib/types';
import { cn } from '@/lib/utils';

interface StationCardProps {
  station: StationData;
  isRecommended?: boolean;
}

const StationCard: FC<StationCardProps> = ({ station, isRecommended = false }) => {
  return (
    <Card className={cn(
      'transition-all duration-300 hover:shadow-lg',
      isRecommended ? 'border-primary border-2 shadow-primary/20' : 'border-border'
    )}>
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-2xl">{station.name}</CardTitle>
          {isRecommended && (
            <Badge variant="default" className="bg-primary hover:bg-primary/90">
              <Sparkles className="mr-2 h-4 w-4" />
              Recommended
            </Badge>
          )}
        </div>
        <CardDescription>Estimated travel details to Central London.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-3">
            <Clock className="h-6 w-6 text-primary" />
            <span className="font-semibold text-foreground">Total Time</span>
          </div>
          <span className="text-2xl font-bold text-primary">{station.totalTime} mins</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Car className="h-5 w-5 text-muted-foreground" />
            <span>Drive to station:</span>
            <span className="font-medium text-foreground ml-auto">{station.driveTime} mins</span>
          </div>
          <div className="flex items-center gap-2">
            <Train className="h-5 w-5 text-muted-foreground" />
            <span>Train to work:</span>
            <span className="font-medium text-foreground ml-auto">{station.trainTime} mins</span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <p className="text-xs text-muted-foreground italic">{station.summary}</p>
      </CardFooter>
    </Card>
  );
};

export default StationCard;
