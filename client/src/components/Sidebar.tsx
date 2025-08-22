import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Project } from "@shared/schema";

interface SidebarProps {
  projects: Project[];
  onLoadProject: (project: Project) => void;
  onViewAllProjects: () => void;
}

export default function Sidebar({ projects, onLoadProject, onViewAllProjects }: SidebarProps) {
  // Mock stats - in a real app, these would come from an API
  const stats = {
    todayCount: 1247,
    monthCount: 18532,
    successRate: "73.2%",
    apiCredits: 8734
  };

  const recentProjects = projects.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <i className="fas fa-chart-bar text-primary mr-2" />
            Quick Stats
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Today's Validations</span>
              <span className="font-semibold text-gray-900" data-testid="text-today-count">
                {stats.todayCount.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">This Month</span>
              <span className="font-semibold text-gray-900" data-testid="text-month-count">
                {stats.monthCount.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Success Rate</span>
              <span className="font-semibold text-emerald-600" data-testid="text-success-rate">
                {stats.successRate}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">API Credits</span>
              <span className="font-semibold text-primary" data-testid="text-api-credits">
                {stats.apiCredits.toLocaleString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Projects */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 flex items-center">
              <i className="fas fa-folder text-primary mr-2" />
              Recent Projects
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewAllProjects}
              className="text-primary hover:text-primary/80"
              data-testid="button-view-all-projects"
            >
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {recentProjects.map((project, index) => (
              <div
                key={project.id}
                className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => onLoadProject(project)}
                data-testid={`card-project-${index}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate" data-testid={`text-project-name-${index}`}>
                      {project.name}
                    </div>
                    <div className="text-xs text-gray-500" data-testid={`text-project-info-${index}`}>
                      {new Date(project.createdAt).toLocaleDateString()} • {project.totalEmails || 0} emails
                    </div>
                  </div>
                  <div className="ml-2">
                    <span className="text-xs text-emerald-600 font-medium" data-testid={`text-success-rate-${index}`}>
                      {project.successRate || '0%'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            
            {recentProjects.length === 0 && (
              <div className="text-center py-4 text-gray-500 text-sm">
                No projects yet
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pro Tips */}
      <div className="bg-blue-50 rounded-xl border border-blue-200 p-6">
        <h3 className="font-semibold text-blue-900 mb-4 flex items-center">
          <i className="fas fa-lightbulb text-blue-600 mr-2" />
          Pro Tips
        </h3>
        <div className="space-y-3 text-sm text-blue-800">
          <div className="flex items-start">
            <i className="fas fa-check-circle text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
            <div>Use specific search terms like "contact email" for better email discovery</div>
          </div>
          <div className="flex items-start">
            <i className="fas fa-check-circle text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
            <div>Upload CSV files with a "email" column header for best results</div>
          </div>
          <div className="flex items-start">
            <i className="fas fa-check-circle text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
            <div>Save projects to track validation history over time</div>
          </div>
        </div>
      </div>
    </div>
  );
}
