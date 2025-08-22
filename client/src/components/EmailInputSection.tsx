import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EmailInputSectionProps {
  emails: string[];
  onEmailsChange: (emails: string[]) => void;
  onStartValidation: (emails: string[]) => void;
}

export default function EmailInputSection({ emails, onEmailsChange, onStartValidation }: EmailInputSectionProps) {
  const [emailText, setEmailText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/upload-emails', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: (data) => {
      const newEmails = Array.from(new Set([...emails, ...data.emails]));
      onEmailsChange(newEmails);
      setEmailText(data.emails.join('\n'));
      toast({
        title: "File Uploaded",
        description: `Found ${data.emails.length} email addresses`,
      });
    },
    onError: () => {
      toast({
        title: "Upload Failed",
        description: "Could not process the uploaded file",
        variant: "destructive",
      });
    }
  });

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setEmailText(text);
      
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const foundEmails = text.match(emailRegex) || [];
      const uniqueEmails = Array.from(new Set([...emails, ...foundEmails]));
      
      onEmailsChange(uniqueEmails);
      toast({
        title: "Clipboard Pasted",
        description: `Found ${foundEmails.length} email addresses`,
      });
    } catch (err) {
      toast({
        title: "Clipboard Error",
        description: "Could not access clipboard",
        variant: "destructive",
      });
    }
  };

  const handleTextChange = (text: string) => {
    setEmailText(text);
    
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const foundEmails = text.match(emailRegex) || [];
    const uniqueEmails = Array.from(new Set(foundEmails));
    
    onEmailsChange(uniqueEmails);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleStartValidation = () => {
    if (emails.length === 0) {
      toast({
        title: "Error",
        description: "Please provide at least one email address",
        variant: "destructive",
      });
      return;
    }
    onStartValidation(emails);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <i className="fas fa-envelope text-primary mr-2" />
          Email Input Methods
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Clipboard Paste */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 flex items-center">
              <i className="fas fa-clipboard text-gray-500 mr-2" />
              Paste from Clipboard
            </h3>
            <Textarea
              value={emailText}
              onChange={(e) => handleTextChange(e.target.value)}
              rows={6}
              placeholder="Paste email addresses (one per line)&#10;&#10;john.doe@company.com&#10;jane.smith@startup.io&#10;contact@business.net"
              className="w-full resize-none"
              data-testid="textarea-email-input"
            />
            <Button
              onClick={handlePasteFromClipboard}
              variant="outline"
              className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
              data-testid="button-paste-clipboard"
            >
              <i className="fas fa-paste mr-2" />
              Paste from Clipboard
            </Button>
          </div>

          {/* File Upload */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 flex items-center">
              <i className="fas fa-upload text-gray-500 mr-2" />
              Upload File
            </h3>
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
              data-testid="dropzone-file-upload"
            >
              <i className="fas fa-cloud-upload-alt text-gray-400 text-3xl mb-4" />
              <p className="text-gray-600 mb-2">Drag and drop your file here</p>
              <p className="text-sm text-gray-500 mb-4">Supports CSV, TXT files up to 10MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt"
                className="hidden"
                onChange={handleFileSelect}
                data-testid="input-file-upload"
              />
              <Button
                type="button"
                variant="outline"
                className="bg-gray-100 text-gray-700 hover:bg-gray-200"
                data-testid="button-browse-files"
              >
                <i className="fas fa-folder-open mr-2" />
                Browse Files
              </Button>
            </div>
            <div className="text-sm text-gray-500">
              <i className="fas fa-info-circle mr-1" />
              Accepted formats: CSV (comma-separated), TXT (one email per line)
            </div>
          </div>
        </div>

        {/* Email Count Summary */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Total emails ready for validation:</span>
            <span className="font-semibold text-gray-900" data-testid="text-email-count">
              {emails.length}
            </span>
          </div>
        </div>

        {/* Continue Button */}
        <div className="mt-6">
          <Button
            onClick={handleStartValidation}
            className="bg-emerald-600 text-white hover:bg-emerald-700 font-medium px-8 py-3"
            data-testid="button-start-validation"
          >
            <i className="fas fa-check-circle mr-2" />
            Start Email Validation
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
