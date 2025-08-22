import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { WebSearchResult } from "@shared/schema";

interface WebSearchSectionProps {
  onSearchResults: (results: WebSearchResult[]) => void;
  onEmailsFound: (emails: string[]) => void;
}

const searchSuggestions = [
  'Y Combinator companies',
  'Tech startups hiring',
  'Remote job postings',
  'SaaS companies 2024',
  'Web development agencies',
  'Digital marketing firms'
];

export default function WebSearchSection({ onSearchResults, onEmailsFound }: WebSearchSectionProps) {
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { toast } = useToast();

  const searchMutation = useMutation({
    mutationFn: async (searchQuery: string) => {
      const response = await apiRequest('POST', '/api/web-search', { query: searchQuery });
      return response.json();
    },
    onSuccess: (data) => {
      onSearchResults(data.results);
      
      // Extract all emails from search results
      const allEmails = data.results.flatMap((result: WebSearchResult) => result.emails);
      if (allEmails.length > 0) {
        onEmailsFound(allEmails);
        toast({
          title: "Search Complete",
          description: `Found ${allEmails.length} email addresses across ${data.results.length} websites`,
        });
      } else {
        toast({
          title: "Search Complete",
          description: `Found ${data.results.length} websites but no email addresses`,
        });
      }
    },
    onError: () => {
      toast({
        title: "Search Failed",
        description: "Unable to perform web search. Please check your API key.",
        variant: "destructive",
      });
    }
  });

  const handleSearch = () => {
    if (!query.trim()) {
      toast({
        title: "Error",
        description: "Please enter a search query",
        variant: "destructive",
      });
      return;
    }
    searchMutation.mutate(query);
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
  };

  const filteredSuggestions = searchSuggestions.filter(s => 
    s.toLowerCase().includes(query.toLowerCase()) && s !== query
  );

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <i className="fas fa-search text-primary mr-2" />
          Web Search & Email Discovery
        </h2>
        <div className="space-y-4">
          <div className="relative">
            <Input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              placeholder="Search for companies, job postings, or industries..."
              className="w-full pr-12"
              data-testid="input-search-query"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
              <i className="fas fa-search text-gray-400" />
            </div>
            
            {showSuggestions && query && filteredSuggestions.length > 0 && (
              <div className="absolute w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 z-10">
                {filteredSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="p-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                    onClick={() => handleSuggestionClick(suggestion)}
                    data-testid={`suggestion-${index}`}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2">
            {searchSuggestions.map((suggestion, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full cursor-pointer hover:bg-gray-200 transition-colors"
                onClick={() => setQuery(suggestion)}
                data-testid={`tag-${index}`}
              >
                {suggestion}
              </span>
            ))}
          </div>
          
          <Button
            onClick={handleSearch}
            disabled={searchMutation.isPending}
            className="bg-primary text-white hover:bg-primary/90"
            data-testid="button-search-web"
          >
            {searchMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2" />
                Searching...
              </>
            ) : (
              <>
                <i className="fas fa-globe mr-2" />
                Search Web
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
