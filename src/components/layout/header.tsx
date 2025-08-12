import type { FC } from 'react';
import { Train } from 'lucide-react';

const Header: FC = () => {
  return (
    <header className="bg-card/30 backdrop-blur-lg border-b border-border/50 sticky top-0 z-10">
      <div className="container mx-auto max-w-4xl px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Train className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground tracking-tight">
              Station Hopper
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
