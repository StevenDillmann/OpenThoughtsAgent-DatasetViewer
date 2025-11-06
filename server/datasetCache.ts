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
  private readonly HF_API_BASE = "https://huggingface.co/api/datasets";
  private readonly AUTHORS = ["mlfoundations-dev", "DCAgent"];
  private refreshTimer: NodeJS.Timeout | null = null;
  private initializationPromise: Promise<void> | null = null;

  constructor() {
    // Initialize cache on startup
    this.initializationPromise = this.initializeCache();
  }

  private async initializeCache(): Promise<void> {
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
    } finally {
      this.initializationPromise = null;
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

    // Fetch datasets from each author
    for (const author of this.AUTHORS) {
      let nextUrl: string | null = `${this.HF_API_BASE}?author=${author}&full=true&limit=500`;
      let authorDatasets: Dataset[] = [];

      while (nextUrl) {
        const response = await fetch(nextUrl, { headers });
        
        if (!response.ok) {
          log(`HuggingFace API error for ${author}: ${response.status} ${response.statusText}`, "error");
          break; // Skip this author and continue with others
        }

        const data = await response.json();
        
        // Extract datasets from response
        const datasets = Array.isArray(data) ? data : [];
        authorDatasets = authorDatasets.concat(
          datasets.map((d: any) => ({
            id: d.id || d._id || "",
            name: d.id || d._id || "",
            lastModified: d.lastModified || d.last_modified || new Date().toISOString(),
            downloads: d.downloads || 0,
          }))
        );

        // Parse Link header for next page
        const linkHeader = response.headers.get("Link");
        nextUrl = null;
        
        if (linkHeader) {
          const links = linkHeader.split(",");
          for (const link of links) {
            const match = link.match(/<([^>]+)>;\s*rel="next"/);
            if (match) {
              nextUrl = match[1];
              break;
            }
          }
        }

        // Safety limit to prevent infinite loops
        if (authorDatasets.length > 10000) {
          log(`Dataset limit reached for ${author} (10,000), stopping fetch`, "warn");
          break;
        }

        // Stop if no more datasets
        if (datasets.length === 0) {
          break;
        }
      }

      log(`Fetched ${authorDatasets.length} datasets from ${author}`);
      allDatasets = allDatasets.concat(authorDatasets);
    }

    // Sort by lastModified descending (newest first)
    allDatasets.sort((a, b) => {
      return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
    });

    log(`Fetched ${allDatasets.length} datasets total from all organizations`);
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

  public async getDatasets(): Promise<Dataset[]> {
    // Wait for initialization if still in progress
    if (this.initializationPromise) {
      await this.initializationPromise;
    }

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
    // Wait for initialization if still in progress
    if (this.initializationPromise) {
      await this.initializationPromise;
    }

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
