import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function AnalyticsPanel() {
  // Mock analytics data - in real implementation, this would come from API
  const analyticsData = [
    {
      metric: "Conversion Rate",
      value: "+12.4%",
      progress: 65,
      color: "bg-success",
      trend: "positive"
    },
    {
      metric: "User Engagement",
      value: "+8.2%",
      progress: 45,
      color: "bg-warning",
      trend: "positive"
    },
    {
      metric: "Error Rate",
      value: "-2.1%",
      progress: 15,
      color: "bg-success",
      trend: "negative"
    }
  ];

  return (
    <Card className="bg-surface" data-testid="analytics-panel">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">
          Quick Analytics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {analyticsData.map((item, index) => (
          <div key={index} data-testid={`analytics-metric-${index}`}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">{item.metric}</span>
              <span className={`text-sm font-medium ${
                item.trend === 'positive' ? 'text-success' : 'text-success'
              }`}>
                {item.value}
              </span>
            </div>
            <Progress 
              value={item.progress} 
              className="w-full h-2"
              data-testid={`progress-${index}`}
            />
          </div>
        ))}
        
        <Button 
          variant="ghost" 
          className="w-full mt-4 text-primary hover:text-blue-700 justify-center"
          data-testid="button-detailed-analytics"
        >
          View Detailed Analytics
          <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </CardContent>
    </Card>
  );
}
