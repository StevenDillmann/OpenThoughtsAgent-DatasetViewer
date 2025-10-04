import { log } from "./vite";

interface Dataset {
  id: string;
  name: string;
  lastModified: string;
  downloads?: number;
}

interface CacheEntry {
  datasets: Dataset[];
  timestamp: number;
}

class DatasetCache {
  private cache: CacheEntry | null = null;
  private isRefreshing = false;
  private readonly TTL_MS = 30 * 60 * 1000; // 30 minutes
  private readonly HF_API_BASE = "https://huggingface.co/api/models";
  private readonly AUTHOR = "mlfoundations-dev";
  private refreshTimer: NodeJS.Timeout | null = null;

  constructor() {
    // Initialize cache on startup
    this.initializeCache();
  }

  private async initializeCache() {
    log("Initializing dataset cache from HuggingFace...");
    try {
      const datasets = await this.fetchAllDatasets();
      this.cache = {
        datasets,
        timestamp: Date.now(),
      };
      log(`Cache initialized with ${datasets.length} datasets`);
      this.scheduleNextRefresh();
    } catch (error) {
      log(`Failed to initialize cache: ${error}`, "error");
      // Fallback to empty cache, will retry on next request
      this.cache = {
        datasets: [],
        timestamp: Date.now(),
      };
    }
  }

  private scheduleNextRefresh() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }
    
    this.refreshTimer = setTimeout(() => {
      this.refreshCacheAsync();
    }, this.TTL_MS);
  }

  private async fetchAllDatasets(): Promise<Dataset[]> {
    const token = process.env.HUGGINGFACE_TOKEN;
    const headers: HeadersInit = token
      ? { Authorization: `Bearer ${token}` }
      : {};

    let allDatasets: Dataset[] = [];
    let hasMore = true;
    let cursor: string | null = null;

    while (hasMore) {
      const url = new URL(this.HF_API_BASE);
      url.searchParams.set("author", this.AUTHOR);
      url.searchParams.set("full", "true");
      url.searchParams.set("limit", "100");
      if (cursor) {
        url.searchParams.set("cursor", cursor);
      }

      const response = await fetch(url.toString(), { headers });
      
      if (!response.ok) {
        throw new Error(`HuggingFace API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      // Extract datasets from response
      const datasets = Array.isArray(data) ? data : [];
      allDatasets = allDatasets.concat(
        datasets.map((d: any) => ({
          id: d.id || d.modelId || "",
          name: d.id || d.modelId || "",
          lastModified: d.lastModified || d.last_modified || new Date().toISOString(),
          downloads: d.downloads || 0,
        }))
      );

      // Check for pagination
      cursor = data.cursor || null;
      hasMore = !!cursor && datasets.length > 0;

      // Safety limit to prevent infinite loops
      if (allDatasets.length > 10000) {
        log("Dataset limit reached (10,000), stopping fetch", "warn");
        break;
      }
    }

    // Sort by lastModified descending (newest first)
    allDatasets.sort((a, b) => {
      return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
    });

    return allDatasets;
  }

  private async refreshCacheAsync() {
    if (this.isRefreshing) {
      return;
    }

    this.isRefreshing = true;
    log("Refreshing dataset cache...");

    try {
      const datasets = await this.fetchAllDatasets();
      this.cache = {
        datasets,
        timestamp: Date.now(),
      };
      log(`Cache refreshed with ${datasets.length} datasets`);
    } catch (error) {
      log(`Failed to refresh cache, keeping existing data: ${error}`, "error");
      // Keep existing cache, just update timestamp to prevent rapid retries
      if (this.cache) {
        this.cache.timestamp = Date.now();
      }
    } finally {
      this.isRefreshing = false;
      this.scheduleNextRefresh();
    }
  }

  public getDatasets(): Dataset[] {
    if (!this.cache) {
      return [];
    }

    const age = Date.now() - this.cache.timestamp;
    
    // Trigger async refresh if cache is stale
    if (age > this.TTL_MS && !this.isRefreshing) {
      this.refreshCacheAsync();
    }

    return this.cache.datasets;
  }

  public async forceRefresh(): Promise<Dataset[]> {
    log("Force refreshing dataset cache...");
    try {
      const datasets = await this.fetchAllDatasets();
      this.cache = {
        datasets,
        timestamp: Date.now(),
      };
      this.scheduleNextRefresh();
      return datasets;
    } catch (error) {
      log(`Force refresh failed: ${error}`, "error");
      return this.cache?.datasets || [];
    }
  }

  public getCacheAge(): number {
    return this.cache ? Date.now() - this.cache.timestamp : -1;
  }
}

// Singleton instance
export const datasetCache = new DatasetCache();
