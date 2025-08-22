import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import Header from "@/components/Header";
import ApiKeySection from "@/components/ApiKeySection";
import WebSearchSection from "@/components/WebSearchSection";
import EmailInputSection from "@/components/EmailInputSection";
import ProgressSection from "@/components/ProgressSection";
import ResultsSection from "@/components/ResultsSection";
import Sidebar from "@/components/Sidebar";
import ProjectModal from "@/components/ProjectModal";
import DetailsModal from "@/components/DetailsModal";

import { 
  EmailValidationResponse, 
  WebSearchResult, 
  ProcessingProgress,
  Project
} from "@shared/schema";

export default function EmailValidator() {
  const [emails, setEmails] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<ProcessingProgress>({
    processed: 0,
    total: 0,
    percentage: 0,
    validCount: 0,
    invalidCount: 0
  });
  const [results, setResults] = useState<EmailValidationResponse[]>([]);
  const [searchResults, setSearchResults] = useState<WebSearchResult[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedResult, setSelectedResult] = useState<EmailValidationResponse | null>(null);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch projects
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
  });

  // Validation mutation
  const validateEmailsMutation = useMutation({
    mutationFn: async (emailList: string[]) => {
      const response = await apiRequest('POST', '/api/validate-emails', { emails: emailList });
      return response.json();
    },
    onSuccess: (data) => {
      setResults(data.results);
      setProgress({
        processed: data.results.length,
        total: data.results.length,
        percentage: 100,
        validCount: data.progress.validCount,
        invalidCount: data.progress.invalidCount
      });
      setIsProcessing(false);
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      
      toast({
        title: "Validation Complete",
        description: `Processed ${data.results.length} emails. ${data.progress.validCount} valid, ${data.progress.invalidCount} invalid.`,
      });
    },
    onError: () => {
      setIsProcessing(false);
      toast({
        title: "Validation Failed",
        description: "Could not validate emails. Please check your API key.",
        variant: "destructive",
      });
    }
  });

  const handleStartValidation = (emailList: string[]) => {
    setIsProcessing(true);
    setResults([]);
    setProgress({
      processed: 0,
      total: emailList.length,
      percentage: 0,
      validCount: 0,
      invalidCount: 0
    });
    
    validateEmailsMutation.mutate(emailList);
  };

  const handleCancelProcessing = () => {
    setIsProcessing(false);
    setProgress({
      processed: 0,
      total: 0,
      percentage: 0,
      validCount: 0,
      invalidCount: 0
    });
  };

  const handleSearchResults = (searchData: WebSearchResult[]) => {
    setSearchResults(searchData);
  };

  const handleEmailsFound = (foundEmails: string[]) => {
    const uniqueEmails = Array.from(new Set([...emails, ...foundEmails]));
    setEmails(uniqueEmails);
  };

  const handleExportCsv = () => {
    if (results.length === 0) {
      toast({
        title: "No Results",
        description: "No validation results to export",
        variant: "destructive",
      });
      return;
    }

    const csvHeaders = ['Email', 'Valid', 'Domain', 'Company'];
    const csvRows = results.map(result => [
      result.email,
      result.isValid ? 'Yes' : 'No',
      result.email.split('@')[1],
      result.companyInfo?.domain || ''
    ]);

    const csvContent = [csvHeaders, ...csvRows]
      .map(row => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `email_validation_results_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Export Complete",
      description: "CSV file has been downloaded",
    });
  };

  const handleSaveProject = () => {
    toast({
      title: "Project Saved",
      description: "Your validation results have been saved automatically",
    });
  };

  const handleLoadProject = (project: Project) => {
    if (project.type === 'email_validation' && Array.isArray(project.results)) {
      setResults(project.results);
      setIsProcessing(false);
      setProgress({
        processed: project.totalEmails || 0,
        total: project.totalEmails || 0,
        percentage: 100,
        validCount: project.validEmails || 0,
        invalidCount: (project.totalEmails || 0) - (project.validEmails || 0)
      });
    } else if (project.type === 'web_search' && Array.isArray(project.results)) {
      setSearchResults(project.results);
      const allEmails = project.results.flatMap((result: WebSearchResult) => result.emails || []);
      setEmails(Array.from(new Set(allEmails)));
    }
    
    toast({
      title: "Project Loaded",
      description: `Loaded "${project.name}"`,
    });
  };

  const handleShowDetails = (result: EmailValidationResponse) => {
    setSelectedResult(result);
    setShowDetailsModal(true);
  };

  const handleShowRecentProjects = () => {
    setShowProjectModal(true);
  };

  const handleViewAllProjects = () => {
    setShowProjectModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onShowRecentProjects={handleShowRecentProjects} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Main Panel */}
          <div className="xl:col-span-3 space-y-6">
            <ApiKeySection />
            
            <WebSearchSection 
              onSearchResults={handleSearchResults}
              onEmailsFound={handleEmailsFound}
            />
            
            <EmailInputSection
              emails={emails}
              onEmailsChange={setEmails}
              onStartValidation={handleStartValidation}
            />
            
            {isProcessing && (
              <ProgressSection
                progress={progress}
                onCancel={handleCancelProcessing}
              />
            )}
            
            {results.length > 0 && !isProcessing && (
              <ResultsSection
                results={results}
                onExportCsv={handleExportCsv}
                onSaveProject={handleSaveProject}
                onShowDetails={handleShowDetails}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="xl:col-span-1">
            <Sidebar
              projects={projects}
              onLoadProject={handleLoadProject}
              onViewAllProjects={handleViewAllProjects}
            />
          </div>
        </div>
      </div>

      <ProjectModal
        isOpen={showProjectModal}
        onClose={() => setShowProjectModal(false)}
        project={selectedProject}
        onLoadProject={handleLoadProject}
      />

      <DetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        result={selectedResult}
      />
    </div>
  );
}
