import { BarChart3 } from "lucide-react";

const Header = () => {
  return (
    <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10">
            <BarChart3 className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Traffic Accident Data Analytics Project
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              CRISP-DM Methodology Implementation
            </p>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span>Mohamed Taher Ben Slama & Helmi Ben Fraj</span>
              <span className="text-border">|</span>
              <span>T-IINFO TD 2</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
