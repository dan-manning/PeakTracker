import { useQuery } from "@tanstack/react-query";
import { X, Mountain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { getWeatherEmoji, getWeatherLabel } from "@/lib/peaks-data";

interface HikesListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HikesListModal({ isOpen, onClose }: HikesListModalProps) {
  const { data: hikes = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/hikes"],
    enabled: isOpen,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="modal-hikes-list">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">My Hikes</h2>
              <p className="text-sm text-gray-500" data-testid="text-hikes-count">
                {hikes.length} peaks completed
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-gray-500">Loading your hikes...</div>
            </div>
          ) : hikes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Mountain className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hikes recorded yet</h3>
              <p className="text-gray-500">Start by clicking on a peak in the map to record your first hike!</p>
            </div>
          ) : (
            hikes.map((hike: any) => (
              <Card key={hike.id} className="hover:shadow-md transition-shadow" data-testid={`card-hike-${hike.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900" data-testid={`text-peak-name-${hike.id}`}>
                        {hike.peak.name}
                      </h3>
                      <p className="text-sm text-gray-500" data-testid={`text-date-${hike.id}`}>
                        {new Date(hike.dateHiked).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      {hike.notes && (
                        <p className="text-sm text-gray-600 mt-1" data-testid={`text-notes-${hike.id}`}>
                          {hike.notes}
                        </p>
                      )}
                      {hike.companions && (
                        <p className="text-sm text-gray-600 mt-1" data-testid={`text-companions-${hike.id}`}>
                          <strong>Companions:</strong> {hike.companions}
                        </p>
                      )}
                    </div>
                    {hike.photos && hike.photos.length > 0 && (
                      <img 
                        src={hike.photos[0]} 
                        alt="Hike photo" 
                        className="w-16 h-16 object-cover rounded-lg ml-4"
                        data-testid={`img-hike-photo-${hike.id}`}
                      />
                    )}
                  </div>
                  <div className="flex items-center mt-3 space-x-4 text-xs text-gray-500">
                    {hike.weather && (
                      <span data-testid={`text-weather-${hike.id}`}>
                        {getWeatherEmoji(hike.weather)} {getWeatherLabel(hike.weather)}
                      </span>
                    )}
                    <span data-testid={`text-elevation-${hike.id}`}>
                      ⛰️ {hike.peak.elevation.toLocaleString()} ft
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
