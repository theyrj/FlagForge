import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FlagActivity } from "@shared/schema";

export function RealtimeActivity() {
  const { data: activities = [] } = useQuery<FlagActivity[]>({
    queryKey: ['/api/activities'],
    queryFn: async () => {
      const response = await fetch('/api/activities?limit=10');
      if (!response.ok) throw new Error('Failed to fetch activities');
      return response.json();
    },
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (hours >= 1) {
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (minutes >= 1) {
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };

  const getActivityColor = (action: string) => {
    switch (action) {
      case 'enabled':
      case 'created':
        return 'bg-success';
      case 'updated':
        return 'bg-warning';
      case 'disabled':
      case 'deleted':
        return 'bg-error';
      default:
        return 'bg-gray-400';
    }
  };

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'enabled':
        return '✓';
      case 'disabled':
        return '✕';
      case 'updated':
        return '↻';
      case 'created':
        return '+';
      case 'deleted':
        return '−';
      default:
        return '•';
    }
  };

  return (
    <Card className="bg-surface" data-testid="realtime-activity-panel">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900">
            Real-time Activity
          </CardTitle>
          <div className="w-2 h-2 bg-success rounded-full animate-pulse" data-testid="activity-indicator"></div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length === 0 ? (
            <div className="text-center text-gray-500 py-4" data-testid="no-activities">
              No recent activities
            </div>
          ) : (
            activities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3" data-testid={`activity-${activity.id}`}>
                <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs ${getActivityColor(activity.action)}`}>
                  {getActivityIcon(activity.action)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900" data-testid={`activity-details-${activity.id}`}>
                    {activity.details}
                  </p>
                  <p className="text-xs text-gray-500" data-testid={`activity-time-${activity.id}`}>
                    {getTimeAgo(activity.timestamp.toString())}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
