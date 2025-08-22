import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ApiKeySection() {
  const [apiKey, setApiKey] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: currentApiKey, isLoading } = useQuery({
    queryKey: ['/api/api-keys/current'],
  });

  const saveApiKeyMutation = useMutation({
    mutationFn: async (rapidApiKey: string) => {
      return apiRequest('POST', '/api/api-keys', { rapidApiKey });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "API key saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/api-keys/current'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save API key",
        variant: "destructive",
      });
    }
  });

  const handleSaveApiKey = () => {
    if (!apiKey.trim()) {
      toast({
        title: "Error",
        description: "Please enter an API key",
        variant: "destructive",
      });
      return;
    }
    saveApiKeyMutation.mutate(apiKey);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <i className="fas fa-key text-primary mr-2" />
            API Configuration
          </h2>
          <span className={`px-3 py-1 text-sm font-medium rounded-full ${
            (currentApiKey as any)?.rapidApiKey 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`} data-testid="status-api-connection">
            <i className={`mr-1 ${
              (currentApiKey as any)?.rapidApiKey ? 'fas fa-check-circle' : 'fas fa-times-circle'
            }`} />
            {(currentApiKey as any)?.rapidApiKey ? 'Connected' : 'Not Connected'}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              RapidAPI Key
            </label>
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your RapidAPI key"
              className="w-full"
              data-testid="input-api-key"
            />
          </div>
          <div className="flex items-end">
            <Button
              onClick={handleSaveApiKey}
              disabled={saveApiKeyMutation.isPending || isLoading}
              className="w-full bg-primary text-white hover:bg-primary/90"
              data-testid="button-save-api-key"
            >
              <i className="fas fa-save mr-2" />
              Save Key
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
