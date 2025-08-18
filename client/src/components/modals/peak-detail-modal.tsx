import { useState, useRef } from "react";
import { X, Plus, Trash2, Upload, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertHikeSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { weatherOptions } from "@/lib/peaks-data";
import type { PeakWithHikes, InsertHike } from "@shared/schema";
import { z } from "zod";

const hikeFormSchema = insertHikeSchema.extend({
  dateHiked: z.string().min(1, "Date is required").transform((val) => new Date(val)),
});

interface PeakDetailModalProps {
  peak: PeakWithHikes | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PeakDetailModal({ peak, isOpen, onClose }: PeakDetailModalProps) {
  const [selectedWeather, setSelectedWeather] = useState<string>("");
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof hikeFormSchema>>({
    resolver: zodResolver(hikeFormSchema),
    defaultValues: {
      peakId: peak?.id || "",
      dateHiked: new Date().toISOString().split('T')[0] as any,
      weather: "",
      notes: "",
      companions: "",
      photos: [],
    },
  });

  // Reset form when peak changes
  if (peak && form.getValues().peakId !== peak.id) {
    form.reset({
      peakId: peak.id,
      dateHiked: new Date().toISOString().split('T')[0] as any,
      weather: "",
      notes: "",
      companions: "",
      photos: [],
    });
    setSelectedWeather("");
    setUploadedPhotos([]);
  }

  const createHikeMutation = useMutation({
    mutationFn: async (data: InsertHike) => {
      const response = await apiRequest("POST", "/api/hikes", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/peaks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/hikes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({ title: "Hike saved successfully!" });
      onClose();
    },
    onError: () => {
      toast({ title: "Failed to save hike", variant: "destructive" });
    },
  });

  const uploadPhotosMutation = useMutation({
    mutationFn: async (files: FileList) => {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append('photos', file);
      });
      
      const response = await apiRequest("POST", "/api/upload", formData);
      return response.json();
    },
    onSuccess: (data) => {
      setUploadedPhotos(prev => [...prev, ...data.urls]);
      form.setValue('photos', [...uploadedPhotos, ...data.urls]);
    },
    onError: () => {
      toast({ title: "Failed to upload photos", variant: "destructive" });
    },
  });

  const handleWeatherSelect = (weather: string) => {
    setSelectedWeather(weather);
    form.setValue('weather', weather);
  };

  const handlePhotoUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadPhotosMutation.mutate(e.target.files);
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = uploadedPhotos.filter((_, i) => i !== index);
    setUploadedPhotos(newPhotos);
    form.setValue('photos', newPhotos);
  };

  const onSubmit = (data: z.infer<typeof hikeFormSchema>) => {
    const hikeData: InsertHike = {
      ...data,
      photos: uploadedPhotos,
    };
    createHikeMutation.mutate(hikeData);
  };

  if (!peak) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-peak-detail">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900" data-testid="text-peak-name">
                {peak.name}
              </h2>
              <p className="text-sm text-gray-500" data-testid="text-peak-elevation">
                Elevation: {peak.elevation.toLocaleString()} ft
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Peak Status */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div 
                className={`w-3 h-3 rounded-full ${
                  peak.isCompleted ? 'bg-forest-500' : 'bg-gray-300'
                }`}
              />
              <span className="font-medium text-gray-900">
                {peak.isCompleted ? 'Completed' : 'Not Hiked'}
              </span>
            </div>
            {peak.lastHiked && (
              <span className="text-sm text-gray-500" data-testid="text-last-hiked">
                Last: {peak.lastHiked}
              </span>
            )}
          </div>

          {/* Hike Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              {/* Date Picker */}
              <FormField
                control={form.control}
                name="dateHiked"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date Hiked</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        {...field} 
                        value={typeof field.value === 'string' ? field.value : field.value?.toISOString().split('T')[0]}
                        onChange={(e) => field.onChange(e.target.value)}
                        data-testid="input-date-hiked"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Weather Conditions */}
              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  Weather Conditions
                </Label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {weatherOptions.map((weather) => (
                    <Button
                      key={weather.value}
                      type="button"
                      variant="outline"
                      className={`p-3 text-center hover:bg-gray-50 ${
                        selectedWeather === weather.value 
                          ? 'bg-forest-100 border-forest-500' 
                          : ''
                      }`}
                      onClick={() => handleWeatherSelect(weather.value)}
                      data-testid={`button-weather-${weather.value}`}
                    >
                      <div className="text-2xl mb-1">{weather.emoji}</div>
                      <div className="text-xs">{weather.label}</div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes & Conditions</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        placeholder="Trail conditions, wildlife sightings, hiking companions..."
                        className="resize-none"
                        {...field}
                        value={field.value || ""}
                        data-testid="textarea-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Photo Upload */}
              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  Photos
                </Label>
                <div 
                  className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-forest-500 transition-colors cursor-pointer"
                  onClick={handlePhotoUpload}
                  data-testid="button-upload-photos"
                >
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-600">Add photos from your hike</p>
                  <p className="text-xs text-gray-400">JPG, PNG up to 10MB each</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                {/* Photo Preview */}
                {uploadedPhotos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2" data-testid="photos-preview">
                    {uploadedPhotos.map((photo, index) => (
                      <div key={index} className="relative">
                        <img 
                          src={photo} 
                          alt="Hike photo" 
                          className="w-full h-20 object-cover rounded-lg"
                          data-testid={`img-photo-${index}`}
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          className="absolute top-1 right-1 w-6 h-6"
                          onClick={() => removePhoto(index)}
                          data-testid={`button-remove-photo-${index}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Hiking Companions */}
              <FormField
                control={form.control}
                name="companions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hiking Companions</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Who did you hike with?"
                        {...field}
                        value={field.value || ""}
                        data-testid="input-companions"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4">
                <Button
                  type="submit"
                  className="flex-1 bg-forest-500 hover:bg-forest-600"
                  disabled={createHikeMutation.isPending}
                  data-testid="button-save-hike"
                >
                  {createHikeMutation.isPending ? "Saving..." : "Save Hike"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
