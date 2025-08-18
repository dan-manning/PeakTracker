import { useEffect, useRef } from "react";
import { MapPin, Navigation, Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PeakWithHikes } from "@shared/schema";

// Leaflet types and imports (will be loaded from CDN)
declare global {
  interface Window {
    L: any;
  }
}

interface InteractiveMapProps {
  peaks: PeakWithHikes[];
  onPeakClick: (peak: PeakWithHikes) => void;
  searchQuery: string;
}

export function InteractiveMap({ peaks, onPeakClick, searchQuery }: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Wait for Leaflet to be available
    const initMap = () => {
      if (!window.L) {
        setTimeout(initMap, 100);
        return;
      }

      // Initialize the map
      const map = window.L.map(mapRef.current).setView([44.2619, -71.5492], 8);
      
      // Add topographic tile layer
      window.L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors, SRTM | Style: © OpenTopoMap (CC-BY-SA)',
        maxZoom: 17
      }).addTo(map);

      mapInstanceRef.current = map;
      
      // Add peaks to map
      updatePeakMarkers();
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const updatePeakMarkers = () => {
    if (!mapInstanceRef.current || !window.L) return;

    // Clear existing markers
    Object.values(markersRef.current).forEach(marker => {
      mapInstanceRef.current.removeLayer(marker);
    });
    markersRef.current = {};

    // Filter peaks based on search query
    const filteredPeaks = peaks.filter(peak =>
      peak.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Add markers for filtered peaks
    filteredPeaks.forEach(peak => {
      const markerColor = peak.isCompleted ? '#16a34a' : '#9ca3af';
      
      const marker = window.L.circleMarker([parseFloat(peak.latitude), parseFloat(peak.longitude)], {
        radius: 8,
        fillColor: markerColor,
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
      }).addTo(mapInstanceRef.current);

      // Add popup with peak name
      marker.bindPopup(`<strong>${peak.name}</strong><br>Elevation: ${peak.elevation.toLocaleString()} ft`);
      
      // Add click event
      marker.on('click', () => {
        onPeakClick(peak);
      });

      markersRef.current[peak.id] = marker;
    });
  };

  // Update markers when peaks or search query changes
  useEffect(() => {
    updatePeakMarkers();
  }, [peaks, searchQuery]);

  const centerMap = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([44.2619, -71.5492], 8);
    }
  };

  const toggleMapType = () => {
    // This would switch between different tile layers in a full implementation
    console.log('Toggle map type');
  };

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />
      
      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col space-y-2 z-40">
        <Button
          size="icon"
          variant="secondary"
          onClick={centerMap}
          className="w-12 h-12 bg-white rounded-full shadow-lg hover:bg-gray-50"
          data-testid="button-center-map"
        >
          <Navigation className="w-5 h-5 text-gray-700" />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          onClick={toggleMapType}
          className="w-12 h-12 bg-white rounded-full shadow-lg hover:bg-gray-50"
          data-testid="button-toggle-map-type"
        >
          <Map className="w-5 h-5 text-gray-700" />
        </Button>
      </div>
    </div>
  );
}
