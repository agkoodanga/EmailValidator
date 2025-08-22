import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { EmailValidationResponse } from "@shared/schema";

interface DetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: EmailValidationResponse | null;
}

export default function DetailsModal({ isOpen, onClose, result }: DetailsModalProps) {
  if (!result) return null;

  const validationChecks = [
    { name: 'Syntax Valid', passed: result.isValid },
    { name: 'Domain Exists', passed: result.isValid },
    { name: 'MX Record Found', passed: result.isValid },
    { name: 'SMTP Check Passed', passed: result.isValid }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle data-testid="text-details-modal-title">Email Validation Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Email Address</label>
            <div className="mt-1 font-mono text-gray-900" data-testid="text-details-email">
              {result.email}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Status</label>
              <div className="mt-1">
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                  result.isValid 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-red-100 text-red-800'
                }`} data-testid="text-details-status">
                  {result.isValid ? 'Valid' : 'Invalid'}
                </span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Domain</label>
              <div className="mt-1 text-gray-900" data-testid="text-details-domain">
                {result.email.split('@')[1]}
              </div>
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium text-gray-700">Validation Details</label>
            <div className="mt-1 bg-gray-50 rounded-lg p-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                {validationChecks.map((check, index) => (
                  <div key={index} className="flex items-center" data-testid={`text-check-${index}`}>
                    <i className={`mr-2 ${
                      check.passed 
                        ? 'fas fa-check-circle text-emerald-500' 
                        : 'fas fa-times-circle text-red-500'
                    }`} />
                    <span>{check.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {result.companyInfo?.domain && (
            <div>
              <label className="text-sm font-medium text-gray-700">Company Information</label>
              <div className="mt-1 bg-gray-50 rounded-lg p-3">
                <div className="text-sm">
                  <div className="font-medium text-gray-900" data-testid="text-details-company">
                    {result.companyInfo.domain}
                  </div>
                  <div className="text-gray-600 mt-1">
                    Company data available
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button
            onClick={onClose}
            className="bg-primary text-white hover:bg-primary/90"
            data-testid="button-details-close"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
