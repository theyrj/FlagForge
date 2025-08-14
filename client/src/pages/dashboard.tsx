import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { NavigationHeader } from "@/components/navigation-header";
import { FeatureFlagCard } from "@/components/feature-flag-card";
import { UserSegmentationPanel } from "@/components/user-segmentation-panel";
import { RealtimeActivity } from "@/components/real-time-activity";
import { AnalyticsPanel } from "@/components/analytics-panel";
import { FlagModal } from "@/components/flag-modal";
import { useWebSocket } from "@/hooks/use-websocket";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Flag, ToggleLeft, Users, Server } from "lucide-react";
import type { FeatureFlagWithSegments, DashboardStats } from "@shared/schema";

export default function Dashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEnvironment, setSelectedEnvironment] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // WebSocket connection for real-time updates
  useWebSocket();

  // Fetch dashboard stats
  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
  });

  // Fetch feature flags
  const { data: flags = [], isLoading } = useQuery<FeatureFlagWithSegments[]>({
    queryKey: ['/api/flags', selectedEnvironment],
    queryFn: async () => {
      const params = selectedEnvironment !== 'all' ? `?environment=${selectedEnvironment}` : '';
      const response = await fetch(`/api/flags${params}`);
      if (!response.ok) throw new Error('Failed to fetch flags');
      return response.json();
    },
  });

  // Filter flags based on search query
  const filteredFlags = flags.filter(flag =>
    flag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    flag.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    flag.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-background-alt min-h-screen">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900" data-testid="page-title">Feature Flags Dashboard</h2>
              <p className="text-gray-600 mt-1" data-testid="page-description">
                Manage and monitor your feature flags across all environments
              </p>
            </div>
            <Button 
              onClick={() => setIsModalOpen(true)} 
              className="bg-primary text-white hover:bg-blue-700"
              data-testid="button-new-flag"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Flag
            </Button>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="bg-surface">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Flags</p>
                      <p className="text-2xl font-bold text-gray-900" data-testid="stats-total-flags">
                        {stats.totalFlags}
                      </p>
                    </div>
                    <Flag className="text-primary text-xl" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-surface">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Active Flags</p>
                      <p className="text-2xl font-bold text-success" data-testid="stats-active-flags">
                        {stats.activeFlags}
                      </p>
                    </div>
                    <ToggleLeft className="text-success text-xl" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-surface">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Users Affected</p>
                      <p className="text-2xl font-bold text-warning" data-testid="stats-users-affected">
                        {stats.usersAffected}
                      </p>
                    </div>
                    <Users className="text-warning text-xl" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-surface">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Environments</p>
                      <p className="text-2xl font-bold text-secondary" data-testid="stats-environments">
                        {stats.environments}
                      </p>
                    </div>
                    <Server className="text-secondary text-xl" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Feature Flags List */}
          <div className="lg:col-span-2">
            <Card className="bg-surface">
              <div className="px-6 py-4 border-b">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">Feature Flags</h3>
                  <div className="flex items-center space-x-2">
                    <Select value={selectedEnvironment} onValueChange={setSelectedEnvironment}>
                      <SelectTrigger className="w-48" data-testid="select-environment">
                        <SelectValue placeholder="All Environments" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Environments</SelectItem>
                        <SelectItem value="production">Production</SelectItem>
                        <SelectItem value="staging">Staging</SelectItem>
                        <SelectItem value="development">Development</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search flags..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 w-48"
                        data-testid="input-search-flags"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-gray-200">
                {isLoading ? (
                  <div className="p-6 text-center text-gray-500">Loading flags...</div>
                ) : filteredFlags.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    {searchQuery ? 'No flags match your search.' : 'No flags found.'}
                  </div>
                ) : (
                  filteredFlags.map((flag) => (
                    <FeatureFlagCard key={flag.id} flag={flag} />
                  ))
                )}
              </div>

              {!isLoading && filteredFlags.length > 0 && (
                <div className="px-6 py-4 border-t bg-gray-50">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600" data-testid="pagination-info">
                      Showing {filteredFlags.length} of {flags.length} flags
                    </span>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" disabled data-testid="button-previous">
                        Previous
                      </Button>
                      <Button variant="outline" size="sm" disabled data-testid="button-next">
                        Next
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Sidebar Panels */}
          <div className="space-y-6">
            <UserSegmentationPanel />
            <RealtimeActivity />
            <AnalyticsPanel />
          </div>
        </div>

        {/* Flag Modal */}
        <FlagModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
        />
      </div>
    </div>
  );
}
