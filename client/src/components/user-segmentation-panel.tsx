import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

export function UserSegmentationPanel() {
  const [trafficPercentage, setTrafficPercentage] = useState([25]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>(['US']);
  const [selectedUserTypes, setSelectedUserTypes] = useState<string[]>(['beta']);

  const regions = [
    { id: 'US', label: 'United States', percentage: '45%' },
    { id: 'EU', label: 'Europe', percentage: '30%' },
    { id: 'APAC', label: 'Asia Pacific', percentage: '25%' },
  ];

  const userTypes = [
    { id: 'beta', label: 'Beta Testers', count: '500' },
    { id: 'premium', label: 'Premium Users', count: '12.5K' },
    { id: 'free', label: 'Free Users', count: '1.2M' },
  ];

  const handleRegionChange = (regionId: string, checked: boolean) => {
    if (checked) {
      setSelectedRegions([...selectedRegions, regionId]);
    } else {
      setSelectedRegions(selectedRegions.filter(r => r !== regionId));
    }
  };

  const handleUserTypeChange = (userTypeId: string, checked: boolean) => {
    if (checked) {
      setSelectedUserTypes([...selectedUserTypes, userTypeId]);
    } else {
      setSelectedUserTypes(selectedUserTypes.filter(u => u !== userTypeId));
    }
  };

  return (
    <Card className="bg-surface" data-testid="user-segmentation-panel">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">
          User Segmentation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Geographic Region
          </label>
          <div className="space-y-2">
            {regions.map((region) => (
              <div key={region.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={region.id}
                    checked={selectedRegions.includes(region.id)}
                    onCheckedChange={(checked) => handleRegionChange(region.id, checked as boolean)}
                    data-testid={`checkbox-region-${region.id}`}
                  />
                  <label htmlFor={region.id} className="text-sm cursor-pointer">
                    {region.label}
                  </label>
                </div>
                <span className="text-sm text-gray-500">{region.percentage}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            User Type
          </label>
          <div className="space-y-2">
            {userTypes.map((userType) => (
              <div key={userType.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={userType.id}
                    checked={selectedUserTypes.includes(userType.id)}
                    onCheckedChange={(checked) => handleUserTypeChange(userType.id, checked as boolean)}
                    data-testid={`checkbox-user-type-${userType.id}`}
                  />
                  <label htmlFor={userType.id} className="text-sm cursor-pointer">
                    {userType.label}
                  </label>
                </div>
                <span className="text-sm text-gray-500">{userType.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Traffic Percentage
          </label>
          <div className="space-y-2">
            <Slider
              value={trafficPercentage}
              onValueChange={setTrafficPercentage}
              max={100}
              step={5}
              className="w-full"
              data-testid="slider-traffic-percentage"
            />
            <div className="flex justify-between text-sm text-gray-600">
              <span>0%</span>
              <span className="font-medium text-primary">{trafficPercentage[0]}%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        <Button 
          className="w-full bg-primary text-white hover:bg-blue-700"
          data-testid="button-apply-segmentation"
        >
          Apply Segmentation
        </Button>
      </CardContent>
    </Card>
  );
}
