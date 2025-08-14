import { Flag } from "lucide-react";

export function NavigationHeader() {
  return (
    <header className="bg-surface shadow-sm border-b" data-testid="navigation-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Flag className="text-primary text-2xl" />
              <h1 className="text-xl font-bold text-gray-900" data-testid="app-title">
                FeatureFlag Pro
              </h1>
            </div>
            <nav className="hidden md:flex space-x-6">
              <a 
                href="#" 
                className="text-primary font-medium border-b-2 border-primary pb-4"
                data-testid="nav-dashboard"
              >
                Dashboard
              </a>
              <a 
                href="#" 
                className="text-gray-600 hover:text-gray-900 transition-colors pb-4"
                data-testid="nav-flags"
              >
                Flags
              </a>
              <a 
                href="#" 
                className="text-gray-600 hover:text-gray-900 transition-colors pb-4"
                data-testid="nav-analytics"
              >
                Analytics
              </a>
              <a 
                href="#" 
                className="text-gray-600 hover:text-gray-900 transition-colors pb-4"
                data-testid="nav-settings"
              >
                Settings
              </a>
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Real-time connection indicator */}
            <div className="flex items-center space-x-2 text-sm text-success" data-testid="connection-status">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
              <span>Live</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <img
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=32&h=32"
                alt="User avatar"
                className="w-8 h-8 rounded-full"
                data-testid="user-avatar"
              />
              <span className="text-sm font-medium" data-testid="user-name">
                John Doe
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
