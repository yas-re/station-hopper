import type { FC } from 'react';
import Link from 'next/link';
import { Train, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Header: FC = () => {
  return (
    <header className="bg-card/30 backdrop-blur-lg border-b border-border/50 sticky top-0 z-10">
      <div className="container mx-auto max-w-4xl px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
            <Train className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">
              Station Hopper
            </h1>
          </Link>
          <Button asChild variant="ghost" size="icon">
            <Link href="/settings">
              <Settings />
              <span className="sr-only">Settings</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
