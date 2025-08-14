import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertFeatureFlagSchema } from "@shared/schema";
import type { InsertFeatureFlag } from "@shared/schema";

interface FlagModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FlagModal({ isOpen, onClose }: FlagModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState<InsertFeatureFlag>({
    key: "",
    name: "",
    description: "",
    enabled: false,
    environment: "development",
  });

  const createFlagMutation = useMutation({
    mutationFn: async (data: InsertFeatureFlag) => {
      // Validate the data
      const validatedData = insertFeatureFlagSchema.parse(data);
      return apiRequest('POST', '/api/flags', validatedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/flags'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: "Success",
        description: "Feature flag created successfully.",
      });
      onClose();
      setFormData({
        key: "",
        name: "",
        description: "",
        enabled: false,
        environment: "development",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create feature flag. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.key || !formData.name) {
      toast({
        title: "Validation Error",
        description: "Flag key and display name are required.",
        variant: "destructive",
      });
      return;
    }

    createFlagMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof InsertFeatureFlag, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Generate key from name
  const generateKey = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };

  const handleNameChange = (name: string) => {
    handleInputChange('name', name);
    if (!formData.key || formData.key === generateKey(formData.name)) {
      handleInputChange('key', generateKey(name));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl" data-testid="flag-modal">
        <DialogHeader>
          <DialogTitle>Create New Feature Flag</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Display Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="New Feature"
                required
                data-testid="input-flag-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="key">Flag Key</Label>
              <Input
                id="key"
                value={formData.key}
                onChange={(e) => handleInputChange('key', e.target.value)}
                placeholder="new-feature-key"
                className="font-mono"
                required
                data-testid="input-flag-key"
              />
              <p className="text-xs text-gray-500">Use kebab-case for flag keys</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description || ""}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Describe what this feature flag controls..."
              rows={3}
              data-testid="textarea-flag-description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="environment">Environment</Label>
              <Select 
                value={formData.environment} 
                onValueChange={(value) => handleInputChange('environment', value)}
              >
                <SelectTrigger data-testid="select-flag-environment">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="development">Development</SelectItem>
                  <SelectItem value="staging">Staging</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="initialState">Initial State</Label>
              <Select 
                value={formData.enabled?.toString() || 'false'} 
                onValueChange={(value) => handleInputChange('enabled', value === 'true')}
              >
                <SelectTrigger data-testid="select-flag-initial-state">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="false">Disabled</SelectItem>
                  <SelectItem value="true">Enabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              disabled={createFlagMutation.isPending}
              data-testid="button-cancel-flag"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="bg-primary text-white hover:bg-blue-700"
              disabled={createFlagMutation.isPending}
              data-testid="button-create-flag"
            >
              {createFlagMutation.isPending ? "Creating..." : "Create Flag"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
