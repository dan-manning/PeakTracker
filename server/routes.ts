import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import express from "express";
import { storage } from "./storage";
import { insertHikeSchema } from "@shared/schema";
import multer from "multer";
import path from "path";

// Configure multer for photo uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all peaks with hike data
  app.get("/api/peaks", async (req, res) => {
    try {
      const peaks = await storage.getPeaksWithHikes();
      res.json(peaks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch peaks" });
    }
  });

  // Get specific peak with hikes
  app.get("/api/peaks/:id", async (req, res) => {
    try {
      const peak = await storage.getPeak(req.params.id);
      if (!peak) {
        return res.status(404).json({ error: "Peak not found" });
      }
      
      const hikes = await storage.getHikesByPeakId(peak.id);
      const isCompleted = hikes.length > 0;
      const lastHiked = hikes.length > 0 
        ? hikes.sort((a, b) => new Date(b.dateHiked).getTime() - new Date(a.dateHiked).getTime())[0].dateHiked.toISOString().split('T')[0]
        : undefined;
      
      res.json({
        ...peak,
        hikes,
        isCompleted,
        lastHiked
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch peak" });
    }
  });

  // Get all hikes with peak data
  app.get("/api/hikes", async (req, res) => {
    try {
      const hikes = await storage.getHikesWithPeakData();
      res.json(hikes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch hikes" });
    }
  });

  // Create new hike
  app.post("/api/hikes", async (req, res) => {
    try {
      const validatedData = insertHikeSchema.parse(req.body);
      
      // Verify peak exists
      const peak = await storage.getPeak(validatedData.peakId);
      if (!peak) {
        return res.status(404).json({ error: "Peak not found" });
      }

      const hike = await storage.createHike(validatedData);
      res.status(201).json(hike);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid hike data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create hike" });
    }
  });

  // Update existing hike
  app.put("/api/hikes/:id", async (req, res) => {
    try {
      const validatedData = insertHikeSchema.partial().parse(req.body);
      const updatedHike = await storage.updateHike(req.params.id, validatedData);
      
      if (!updatedHike) {
        return res.status(404).json({ error: "Hike not found" });
      }
      
      res.json(updatedHike);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid hike data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update hike" });
    }
  });

  // Delete hike
  app.delete("/api/hikes/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteHike(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Hike not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete hike" });
    }
  });

  // Photo upload endpoint
  app.post("/api/upload", upload.array('photos', 5), (req: Request & { files?: any[] }, res) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const fileUrls = req.files.map((file: any) => `/uploads/${file.filename}`);
      res.json({ urls: fileUrls });
    } catch (error) {
      res.status(500).json({ error: "Failed to upload photos" });
    }
  });

  // Export hikes as CSV
  app.get("/api/export/csv", async (req, res) => {
    try {
      const hikes = await storage.getHikesWithPeakData();
      
      // CSV headers
      const headers = ['Mountain', 'Date Hiked', 'Elevation (ft)', 'Weather', 'Notes', 'Companions'];
      let csv = headers.join(',') + '\n';
      
      // Add data rows
      hikes.forEach(hike => {
        const row = [
          `"${hike.peak.name}"`,
          hike.dateHiked.toISOString().split('T')[0],
          hike.peak.elevation,
          `"${hike.weather || ''}"`,
          `"${(hike.notes || '').replace(/"/g, '""')}"`,
          `"${hike.companions || ''}"`
        ];
        csv += row.join(',') + '\n';
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="peak-tracker-hikes.csv"');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ error: "Failed to export CSV" });
    }
  });

  // Get hiking statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const hikes = await storage.getHikesWithPeakData();
      const completedPeaks = new Set(hikes.map(h => h.peakId)).size;
      const totalElevation = hikes.reduce((sum, hike) => sum + hike.peak.elevation, 0);
      
      // Rough estimate: 2 miles per 1000 ft elevation gain
      const estimatedMiles = Math.round(totalElevation / 500);
      
      res.json({
        completedPeaks,
        totalElevation,
        totalMiles: estimatedMiles,
        totalHikes: hikes.length
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get statistics" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', express.static('uploads'));

  const httpServer = createServer(app);
  return httpServer;
}
