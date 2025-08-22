import { Button } from "@/components/ui/button";

interface HeaderProps {
  onShowRecentProjects: () => void;
}

export default function Header({ onShowRecentProjects }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-envelope-check text-white text-lg" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900" data-testid="app-title">
                Email Validator Pro
              </h1>
              <p className="text-sm text-gray-500" data-testid="app-subtitle">
                by AG KOODANGA
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              className="text-gray-500 hover:text-gray-700"
              data-testid="button-settings"
            >
              <i className="fas fa-cog text-lg" />
            </button>
            <Button 
              onClick={onShowRecentProjects}
              className="bg-primary text-white hover:bg-primary/90"
              data-testid="button-recent-projects"
            >
              <i className="fas fa-history mr-2" />
              Recent Projects
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
