import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Settings, Clock, Users, MapPin, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { FeatureFlagWithSegments } from "@shared/schema";

interface FeatureFlagCardProps {
  flag: FeatureFlagWithSegments;
}

export function FeatureFlagCard({ flag }: FeatureFlagCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isToggling, setIsToggling] = useState(false);

  const toggleMutation = useMutation({
    mutationFn: async () => {
      setIsToggling(true);
      return apiRequest('POST', `/api/flags/${flag.id}/toggle`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/flags'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: `Flag ${flag.enabled ? 'disabled' : 'enabled'}`,
        description: `${flag.name} has been ${flag.enabled ? 'disabled' : 'enabled'} successfully.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to toggle feature flag. Please try again.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsToggling(false);
    },
  });

  const getEnvironmentBadge = (environment: string, enabled: boolean) => {
    if (!enabled) {
      return (
        <Badge variant="secondary" className="bg-gray-100 text-gray-800">
          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-1"></div>
          Disabled
        </Badge>
      );
    }

    switch (environment) {
      case 'production':
        return (
          <Badge className="bg-green-100 text-green-800">
            <div className="w-1.5 h-1.5 bg-success rounded-full mr-1"></div>
            Production
          </Badge>
        );
      case 'staging':
        return (
          <Badge className="bg-orange-100 text-orange-800">
            <div className="w-1.5 h-1.5 bg-warning rounded-full mr-1"></div>
            Staging
          </Badge>
        );
      case 'development':
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <div className="w-1.5 h-1.5 bg-primary rounded-full mr-1"></div>
            Development
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-1"></div>
            {environment}
          </Badge>
        );
    }
  };

  const getSegmentInfo = () => {
    if (flag.segments.length === 0) {
      return {
        icon: <Globe className="w-3 h-3 mr-1" />,
        text: "Global rollout"
      };
    }

    const segment = flag.segments[0];
    const criteria = segment.criteria as any;
    
    if (criteria.regions && criteria.regions.length > 0) {
      return {
        icon: <MapPin className="w-3 h-3 mr-1" />,
        text: criteria.regions.join(', ')
      };
    }

    if (criteria.trafficPercentage) {
      return {
        icon: <Users className="w-3 h-3 mr-1" />,
        text: `${criteria.trafficPercentage}% of users`
      };
    }

    return {
      icon: <Users className="w-3 h-3 mr-1" />,
      text: "Custom segment"
    };
  };

  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (hours >= 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ago`;
    } else if (hours >= 1) {
      return `${hours}h ago`;
    } else {
      return `${minutes}m ago`;
    }
  };

  const segmentInfo = getSegmentInfo();

  return (
    <div 
      className="px-6 py-4 hover:bg-gray-50 transition-colors"
      data-testid={`flag-card-${flag.key}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <Switch
                checked={flag.enabled}
                onCheckedChange={() => toggleMutation.mutate()}
                disabled={isToggling}
                data-testid={`toggle-${flag.key}`}
              />
            </div>
            <div>
              <h4 className="font-medium text-gray-900 font-mono" data-testid={`flag-name-${flag.key}`}>
                {flag.key}
              </h4>
              <p className="text-sm text-gray-600" data-testid={`flag-description-${flag.key}`}>
                {flag.description}
              </p>
            </div>
          </div>
          
          <div className="mt-2 flex items-center space-x-4">
            {getEnvironmentBadge(flag.environment, flag.enabled)}
            
            <span className="text-sm text-gray-500 flex items-center">
              {segmentInfo.icon}
              {segmentInfo.text}
            </span>
            
            <span className="text-sm text-gray-500 flex items-center">
              <Clock className="w-3 h-3 mr-1" />
              Updated {getTimeAgo(new Date(flag.updatedAt))}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="sm"
            className="p-2 text-gray-400 hover:text-gray-600"
            data-testid={`button-analytics-${flag.key}`}
          >
            <BarChart3 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            className="p-2 text-gray-400 hover:text-gray-600"
            data-testid={`button-settings-${flag.key}`}
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
