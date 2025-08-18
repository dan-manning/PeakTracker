import { type Peak, type InsertPeak, type Hike, type InsertHike, type PeakWithHikes } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Peak operations
  getPeak(id: string): Promise<Peak | undefined>;
  getAllPeaks(): Promise<Peak[]>;
  createPeak(peak: InsertPeak): Promise<Peak>;
  
  // Hike operations
  getHike(id: string): Promise<Hike | undefined>;
  getHikesByPeakId(peakId: string): Promise<Hike[]>;
  getAllHikes(): Promise<Hike[]>;
  createHike(hike: InsertHike): Promise<Hike>;
  updateHike(id: string, hike: Partial<InsertHike>): Promise<Hike | undefined>;
  deleteHike(id: string): Promise<boolean>;
  
  // Combined operations
  getPeaksWithHikes(): Promise<PeakWithHikes[]>;
  getHikesWithPeakData(): Promise<(Hike & { peak: Peak })[]>;
}

export class MemStorage implements IStorage {
  private peaks: Map<string, Peak>;
  private hikes: Map<string, Hike>;

  constructor() {
    this.peaks = new Map();
    this.hikes = new Map();
    this.initializeNHPeaks();
  }

  private initializeNHPeaks() {
    // Initialize with major NH 4000-footer peaks
    const nhPeaks: InsertPeak[] = [
      { name: "Mount Washington", elevation: 6288, latitude: "44.2705", longitude: "-71.3032" },
      { name: "Mount Adams", elevation: 5799, latitude: "44.3205", longitude: "-71.2914" },
      { name: "Mount Jefferson", elevation: 5716, latitude: "44.3045", longitude: "-71.3162" },
      { name: "Mount Monroe", elevation: 5384, latitude: "44.2553", longitude: "-71.3218" },
      { name: "Mount Madison", elevation: 5367, latitude: "44.3289", longitude: "-71.2773" },
      { name: "Mount Lafayette", elevation: 5260, latitude: "44.1606", longitude: "-71.6443" },
      { name: "Mount Lincoln", elevation: 5089, latitude: "44.1482", longitude: "-71.6448" },
      { name: "Mount South Twin", elevation: 4902, latitude: "44.1876", longitude: "-71.5538" },
      { name: "Mount Carter Dome", elevation: 4832, latitude: "44.2673", longitude: "-71.1786" },
      { name: "Mount Moosilauke", elevation: 4802, latitude: "44.0244", longitude: "-71.8311" },
      { name: "Mount Eisenhower", elevation: 4780, latitude: "44.2409", longitude: "-71.3501" },
      { name: "Mount Pierce", elevation: 4310, latitude: "44.2289", longitude: "-71.3668" },
      { name: "Mount Jackson", elevation: 4052, latitude: "44.2043", longitude: "-71.3751" },
      { name: "Mount Webster", elevation: 3910, latitude: "44.1859", longitude: "-71.4182" },
      { name: "Mount Chocorua", elevation: 3490, latitude: "43.9548", longitude: "-71.2288" },
      { name: "Mount Monadnock", elevation: 3165, latitude: "42.8598", longitude: "-72.1081" },
      { name: "Mount Kearsarge", elevation: 2937, latitude: "43.3942", longitude: "-71.8453" },
      { name: "Mount Major", elevation: 1786, latitude: "43.4289", longitude: "-71.4234" },
    ];

    nhPeaks.forEach(peak => {
      this.createPeak(peak);
    });
  }

  async getPeak(id: string): Promise<Peak | undefined> {
    return this.peaks.get(id);
  }

  async getAllPeaks(): Promise<Peak[]> {
    return Array.from(this.peaks.values());
  }

  async createPeak(insertPeak: InsertPeak): Promise<Peak> {
    const id = randomUUID();
    const peak: Peak = { 
      ...insertPeak, 
      id,
      region: insertPeak.region ?? "New Hampshire"
    };
    this.peaks.set(id, peak);
    return peak;
  }

  async getHike(id: string): Promise<Hike | undefined> {
    return this.hikes.get(id);
  }

  async getHikesByPeakId(peakId: string): Promise<Hike[]> {
    return Array.from(this.hikes.values()).filter(hike => hike.peakId === peakId);
  }

  async getAllHikes(): Promise<Hike[]> {
    return Array.from(this.hikes.values());
  }

  async createHike(insertHike: InsertHike): Promise<Hike> {
    const id = randomUUID();
    const hike: Hike = { 
      ...insertHike, 
      id,
      photos: insertHike.photos ?? null,
      weather: insertHike.weather ?? null,
      notes: insertHike.notes ?? null,
      companions: insertHike.companions ?? null,
      createdAt: new Date()
    };
    this.hikes.set(id, hike);
    return hike;
  }

  async updateHike(id: string, updateData: Partial<InsertHike>): Promise<Hike | undefined> {
    const existing = this.hikes.get(id);
    if (!existing) return undefined;
    
    const updated: Hike = { ...existing, ...updateData };
    this.hikes.set(id, updated);
    return updated;
  }

  async deleteHike(id: string): Promise<boolean> {
    return this.hikes.delete(id);
  }

  async getPeaksWithHikes(): Promise<PeakWithHikes[]> {
    const peaks = await this.getAllPeaks();
    const result: PeakWithHikes[] = [];

    for (const peak of peaks) {
      const hikes = await this.getHikesByPeakId(peak.id);
      const isCompleted = hikes.length > 0;
      const lastHiked = hikes.length > 0 
        ? hikes.sort((a, b) => new Date(b.dateHiked).getTime() - new Date(a.dateHiked).getTime())[0].dateHiked.toISOString().split('T')[0]
        : undefined;
      
      result.push({
        ...peak,
        hikes,
        isCompleted,
        lastHiked
      });
    }

    return result;
  }

  async getHikesWithPeakData(): Promise<(Hike & { peak: Peak })[]> {
    const hikes = await this.getAllHikes();
    const result: (Hike & { peak: Peak })[] = [];

    for (const hike of hikes) {
      const peak = await this.getPeak(hike.peakId);
      if (peak) {
        result.push({ ...hike, peak });
      }
    }

    return result.sort((a, b) => new Date(b.dateHiked).getTime() - new Date(a.dateHiked).getTime());
  }
}

export const storage = new MemStorage();
