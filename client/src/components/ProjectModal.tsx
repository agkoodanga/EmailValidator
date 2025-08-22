import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Project } from "@shared/schema";

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  onLoadProject: (project: Project) => void;
}

export default function ProjectModal({ isOpen, onClose, project, onLoadProject }: ProjectModalProps) {
  if (!project) return null;

  const handleLoadProject = () => {
    onLoadProject(project);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle data-testid="text-modal-title">Project Details</DialogTitle>
          <DialogDescription>
            View and load project information
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Project Name</label>
            <div className="mt-1 text-gray-900" data-testid="text-project-name">
              {project.name}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Created</label>
              <div className="mt-1 text-gray-900" data-testid="text-project-created">
                {new Date(project.createdAt).toLocaleDateString()}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Total Emails</label>
              <div className="mt-1 text-gray-900" data-testid="text-project-total-emails">
                {project.totalEmails || 0}
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Valid Emails</label>
              <div className="mt-1 text-emerald-600 font-semibold" data-testid="text-project-valid-emails">
                {project.validEmails || 0}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Success Rate</label>
              <div className="mt-1 text-emerald-600 font-semibold" data-testid="text-project-success-rate">
                {project.successRate || '0%'}
              </div>
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700">Type</label>
            <div className="mt-1 text-gray-900 capitalize" data-testid="text-project-type">
              {project.type.replace('_', ' ')}
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            data-testid="button-modal-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={handleLoadProject}
            className="bg-primary text-white hover:bg-primary/90"
            data-testid="button-modal-load"
          >
            Load Project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
