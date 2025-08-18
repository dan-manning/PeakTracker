import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { AppHeader } from "@/components/navigation/app-header";
import { SideMenu } from "@/components/navigation/side-menu";
import { InteractiveMap } from "@/components/map/interactive-map";
import { PeakDetailModal } from "@/components/modals/peak-detail-modal";
import { HikesListModal } from "@/components/modals/hikes-list-modal";
import type { PeakWithHikes } from "@shared/schema";

export default function Home() {
  const [selectedPeak, setSelectedPeak] = useState<PeakWithHikes | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showHikes, setShowHikes] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [userStats, setUserStats] = useState({ completedPeaks: 0, totalElevation: 0, totalMiles: 0 });
  const { toast } = useToast();

  const { data: peaks = [], isLoading, error } = useQuery<PeakWithHikes[]>({
    queryKey: ["/api/peaks"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  useEffect(() => {
    if (stats) {
      setUserStats({
        completedPeaks: stats.completedPeaks || 0,
        totalElevation: stats.totalElevation || 0,
        totalMiles: stats.totalMiles || 0
      });
    }
  }, [stats]);

  // Load Leaflet CSS and JS
  useEffect(() => {
    const loadLeaflet = () => {
      // Add CSS
      const cssLink = document.createElement('link');
      cssLink.rel = 'stylesheet';
      cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(cssLink);

      // Add JS
      const jsScript = document.createElement('script');
      jsScript.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      jsScript.async = true;
      document.head.appendChild(jsScript);

      return () => {
        document.head.removeChild(cssLink);
        document.head.removeChild(jsScript);
      };
    };

    return loadLeaflet();
  }, []);

  const handlePeakClick = (peak: PeakWithHikes) => {
    setSelectedPeak(peak);
  };

  const handleExportCSV = async () => {
    try {
      const response = await fetch('/api/export/csv');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'peak-tracker-hikes.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({ title: "CSV exported successfully!" });
    } catch (error) {
      toast({ title: "Failed to export CSV", variant: "destructive" });
    }
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to load peaks</h2>
          <p className="text-gray-600">Please try refreshing the page</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 font-sans">
      <AppHeader 
        onMenuToggle={() => setShowMenu(true)} 
        onSearch={setSearchQuery}
      />
      
      <main className="relative bg-gray-100" style={{ height: 'calc(100vh - 73px)' }}>
        
        {/* Interactive Map */}
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-gray-500">Loading map...</div>
          </div>
        ) : (
          <InteractiveMap 
            peaks={peaks}
            onPeakClick={handlePeakClick}
            searchQuery={searchQuery}
          />
        )}

        {/* Stats Overlay */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 z-40 hidden md:block">
          <div className="flex items-center space-x-4 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-forest-500" data-testid="text-completed-peaks">
                {userStats.completedPeaks}
              </div>
              <div className="text-gray-500">Peaks</div>
            </div>
            <div className="w-px h-8 bg-gray-200"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500" data-testid="text-total-elevation">
                {userStats.totalElevation.toLocaleString()}
              </div>
              <div className="text-gray-500">ft Climbed</div>
            </div>
            <div className="w-px h-8 bg-gray-200"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600" data-testid="text-total-miles">
                {userStats.totalMiles}
              </div>
              <div className="text-gray-500">Miles</div>
            </div>
          </div>
        </div>

        {/* Floating Action Button */}
        <Button
          size="icon"
          className="fixed bottom-6 right-6 w-14 h-14 bg-forest-500 hover:bg-forest-600 text-white rounded-full shadow-lg z-50"
          onClick={() => toast({ title: "Select a peak on the map to add a hike!" })}
          data-testid="button-quick-add"
        >
          <Plus className="w-6 h-6" />
        </Button>

      </main>

      {/* Modals and Menus */}
      <SideMenu 
        isOpen={showMenu} 
        onClose={() => setShowMenu(false)} 
        onShowHikes={() => setShowHikes(true)}
        onExportCSV={handleExportCSV}
      />
      
      <PeakDetailModal 
        peak={selectedPeak}
        isOpen={!!selectedPeak}
        onClose={() => setSelectedPeak(null)}
      />
      
      <HikesListModal 
        isOpen={showHikes}
        onClose={() => setShowHikes(false)}
      />
    </div>
  );
}
