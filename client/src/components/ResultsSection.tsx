import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmailValidationResponse } from "@shared/schema";

interface ResultsSectionProps {
  results: EmailValidationResponse[];
  onExportCsv: () => void;
  onSaveProject: () => void;
  onShowDetails: (result: EmailValidationResponse) => void;
}

export default function ResultsSection({ results, onExportCsv, onSaveProject, onShowDetails }: ResultsSectionProps) {
  const [filter, setFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  
  const itemsPerPage = 20;
  
  // Filter results
  const filteredResults = results.filter(result => {
    const matchesFilter = result.email.toLowerCase().includes(filter.toLowerCase());
    const matchesStatus = statusFilter === "all" || 
                         (statusFilter === "valid" && result.isValid) ||
                         (statusFilter === "invalid" && !result.isValid) ||
                         (statusFilter === "company" && result.companyInfo?.domain);
    return matchesFilter && matchesStatus;
  });
  
  // Pagination
  const totalPages = Math.ceil(filteredResults.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedResults = filteredResults.slice(startIndex, startIndex + itemsPerPage);
  
  const totalEmails = results.length;
  const validEmails = results.filter(r => r.isValid).length;
  const invalidEmails = totalEmails - validEmails;
  const companiesFound = results.filter(r => r.companyInfo?.domain).length;
  
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedEmails(paginatedResults.map(r => r.email));
    } else {
      setSelectedEmails([]);
    }
  };
  
  const handleSelectEmail = (email: string, checked: boolean) => {
    if (checked) {
      setSelectedEmails([...selectedEmails, email]);
    } else {
      setSelectedEmails(selectedEmails.filter(e => e !== email));
    }
  };
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="fas fa-chart-line text-primary mr-2" />
              Validation Results
            </h2>
            <div className="flex items-center space-x-3">
              <Button
                onClick={onExportCsv}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
                data-testid="button-export-csv"
              >
                <i className="fas fa-download mr-2" />
                Export CSV
              </Button>
              <Button
                onClick={onSaveProject}
                variant="outline"
                className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200"
                data-testid="button-save-project"
              >
                <i className="fas fa-save mr-2" />
                Save Project
              </Button>
            </div>
          </div>
          
          {/* Results Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-gray-900" data-testid="text-total-emails">
                {totalEmails}
              </div>
              <div className="text-sm text-gray-600">Total Emails</div>
            </div>
            <div className="bg-emerald-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-emerald-600" data-testid="text-valid-emails">
                {validEmails}
              </div>
              <div className="text-sm text-gray-600">
                Valid ({totalEmails > 0 ? Math.round((validEmails / totalEmails) * 100) : 0}%)
              </div>
            </div>
            <div className="bg-red-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-red-600" data-testid="text-invalid-emails">
                {invalidEmails}
              </div>
              <div className="text-sm text-gray-600">
                Invalid ({totalEmails > 0 ? Math.round((invalidEmails / totalEmails) * 100) : 0}%)
              </div>
            </div>
            <div className="bg-amber-50 rounded-lg p-4">
              <div className="text-2xl font-bold text-amber-600" data-testid="text-companies-found">
                {companiesFound}
              </div>
              <div className="text-sm text-gray-600">Companies</div>
            </div>
          </div>
        </div>

        {/* Results Table */}
        <div className="overflow-x-auto">
          <div className="p-6">
            {/* Table Controls */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Input
                    type="text"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    placeholder="Filter results..."
                    className="pl-10 pr-4 py-2"
                    data-testid="input-filter-results"
                  />
                  <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40" data-testid="select-status-filter">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="valid">Valid Only</SelectItem>
                    <SelectItem value="invalid">Invalid Only</SelectItem>
                    <SelectItem value="company">With Company Info</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="text-sm text-gray-600" data-testid="text-pagination-info">
                Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredResults.length)} of {filteredResults.length} results
              </div>
            </div>

            {/* Table */}
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 font-medium text-gray-900">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300"
                      checked={selectedEmails.length === paginatedResults.length && paginatedResults.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      data-testid="checkbox-select-all"
                    />
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-gray-900">
                    Email Address <i className="fas fa-sort ml-1 text-gray-400" />
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-gray-900">
                    Status <i className="fas fa-sort ml-1 text-gray-400" />
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-gray-900">
                    Company <i className="fas fa-sort ml-1 text-gray-400" />
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-gray-900">Details</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedResults.map((result, index) => (
                  <tr key={result.email} className="hover:bg-gray-50" data-testid={`row-result-${index}`}>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        checked={selectedEmails.includes(result.email)}
                        onChange={(e) => handleSelectEmail(result.email, e.target.checked)}
                        data-testid={`checkbox-email-${index}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900" data-testid={`text-email-${index}`}>
                        {result.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        result.isValid 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-red-100 text-red-800'
                      }`} data-testid={`status-${index}`}>
                        <i className={`mr-1 ${result.isValid ? 'fas fa-check-circle' : 'fas fa-times-circle'}`} />
                        {result.isValid ? 'Valid' : 'Invalid'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {result.companyInfo?.domain ? (
                        <div className="text-sm">
                          <div className="font-medium text-gray-900" data-testid={`text-company-${index}`}>
                            {result.companyInfo.domain}
                          </div>
                          <div className="text-gray-500">{result.companyInfo.domain}</div>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        className="text-primary hover:text-primary/80 text-sm"
                        onClick={() => onShowDetails(result)}
                        data-testid={`button-show-details-${index}`}
                      >
                        <i className="fas fa-info-circle mr-1" />
                        View Details
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <button
                          className="text-gray-400 hover:text-gray-600"
                          onClick={() => copyToClipboard(result.email)}
                          data-testid={`button-copy-${index}`}
                        >
                          <i className="fas fa-copy" />
                        </button>
                        {result.companyInfo?.domain && (
                          <button
                            className="text-gray-400 hover:text-gray-600"
                            onClick={() => window.open(`https://${result.companyInfo.domain}`, '_blank')}
                            data-testid={`button-visit-${index}`}
                          >
                            <i className="fas fa-external-link-alt" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredResults.length)} of {filteredResults.length} results
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  data-testid="button-prev-page"
                >
                  <i className="fas fa-chevron-left" />
                </Button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const page = i + 1;
                  const isActive = page === currentPage;
                  return (
                    <Button
                      key={page}
                      variant={isActive ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className={isActive ? "bg-primary text-white" : ""}
                      data-testid={`button-page-${page}`}
                    >
                      {page}
                    </Button>
                  );
                })}
                
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  data-testid="button-next-page"
                >
                  <i className="fas fa-chevron-right" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
