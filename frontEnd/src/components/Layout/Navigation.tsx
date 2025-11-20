import { NavLink } from "@/components/NavLink";
import { BarChart3, Brain, GitBranch } from "lucide-react";

const Navigation = () => {
  const navItems = [
    { to: "/", label: "Data Visualization", icon: BarChart3 },
    { to: "/predict", label: "Predict Severity", icon: Brain },
    { to: "/cluster", label: "Cluster Analysis", icon: GitBranch },
  ];

  return (
    <nav className="bg-card border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className="flex items-center gap-2 px-6 py-4 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors relative"
              activeClassName="text-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary"
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
