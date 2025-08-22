import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProcessingProgress } from "@shared/schema";

interface ProgressSectionProps {
  progress: ProcessingProgress;
  onCancel: () => void;
}

export default function ProgressSection({ progress, onCancel }: ProgressSectionProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <i className="fas fa-spinner fa-spin text-primary mr-2" />
          Processing Emails
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Progress</span>
            <span className="font-semibold" data-testid="text-progress-percent">
              {Math.round(progress.percentage)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-primary h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
              data-testid="progress-bar-validation"
            />
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="font-semibold text-gray-900" data-testid="text-processed-count">
                {progress.processed}
              </div>
              <div className="text-gray-500">Processed</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-emerald-600" data-testid="text-valid-count">
                {progress.validCount}
              </div>
              <div className="text-gray-500">Valid</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-red-600" data-testid="text-invalid-count">
                {progress.invalidCount}
              </div>
              <div className="text-gray-500">Invalid</div>
            </div>
          </div>
          <Button
            onClick={onCancel}
            variant="outline"
            className="w-full bg-red-100 text-red-700 border-red-200 hover:bg-red-200"
            data-testid="button-cancel-processing"
          >
            <i className="fas fa-times mr-2" />
            Cancel Processing
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
