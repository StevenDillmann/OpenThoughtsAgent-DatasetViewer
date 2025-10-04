import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  datasetSchema,
  parquetFileSchema,
  fetchRowsRequestSchema,
  type Dataset,
  type ParquetFile,
} from "@shared/schema";
import parquet from "@dsnp/parquetjs";
import { exec } from "child_process";
import { promisify } from "util";
import * as fs from "fs/promises";
import * as path from "path";
import * as os from "os";
import { datasetCache } from "./datasetCache";

const execAsync = promisify(exec);
const HF_API_BASE = "https://huggingface.co/api";
const HF_ORG = "mlfoundations-dev";

function getHuggingFaceHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'User-Agent': 'ML-Foundations-Dataset-Viewer/1.0',
  };
  
  if (process.env.HUGGINGFACE_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.HUGGINGFACE_TOKEN}`;
  }
  
  return headers;
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/datasets", async (req, res) => {
    try {
      const datasets = await datasetCache.getDatasets();
      const cacheAge = datasetCache.getCacheAge();
      
      res.json({
        datasets,
        cacheAge: Math.floor(cacheAge / 1000), // age in seconds
        count: datasets.length,
      });
    } catch (error) {
      console.error("Error fetching datasets:", error);
      res.status(500).json({ 
        error: "Failed to fetch datasets from cache",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.post("/api/datasets/refresh", async (req, res) => {
    try {
      const datasets = await datasetCache.forceRefresh();
      res.json({
        datasets,
        count: datasets.length,
        message: "Cache refreshed successfully",
      });
    } catch (error) {
      console.error("Error refreshing datasets:", error);
      res.status(500).json({ 
        error: "Failed to refresh datasets",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.get("/api/datasets/:datasetId/parquet", async (req, res) => {
    try {
      const { datasetId } = req.params;
      const datasetPath = datasetId.split("--").join("/");
      
      const response = await fetch(
        `${HF_API_BASE}/datasets/${datasetPath}/parquet`,
        {
          headers: getHuggingFaceHeaders(),
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          return res.status(404).json({ 
            error: "No parquet files found for this dataset" 
          });
        }
        console.error(`HuggingFace API error: ${response.status} ${response.statusText}`);
        throw new Error(`HuggingFace API error: ${response.status} ${response.statusText}`);
      }

      const parquetData = await response.json();
      
      const parquetFiles: ParquetFile[] = [];
      for (const [config, splits] of Object.entries(parquetData)) {
        for (const [split, urls] of Object.entries(splits as Record<string, string[]>)) {
          urls.forEach((url, index) => {
            parquetFiles.push({
              config,
              split,
              url,
              filename: `${index}.parquet`,
            });
          });
        }
      }

      res.json(parquetFiles);
    } catch (error) {
      console.error("Error fetching parquet files:", error);
      res.status(500).json({ 
        error: "Failed to fetch parquet files",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  app.post("/api/parquet/rows", async (req, res) => {
    let tempFile: string | null = null;
    
    try {
      const validatedBody = fetchRowsRequestSchema.parse(req.body);
      const { url, rowCount } = validatedBody;

      const response = await fetch(url, {
        headers: getHuggingFaceHeaders(),
      });
      if (!response.ok) {
        console.error(`Failed to fetch parquet file: ${response.status} ${response.statusText}`);
        throw new Error(`Failed to fetch parquet file: ${response.status} ${response.statusText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Save to temporary file
      const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'parquet-'));
      tempFile = path.join(tempDir, 'data.parquet');
      await fs.writeFile(tempFile, buffer);

      // Try Python converter first (for sandbox tasks)
      try {
        const { stdout, stderr } = await execAsync(
          `python3 server/parquet_converter.py "${tempFile}" ${rowCount}`
        );
        
        if (stderr) {
          console.warn("[Parquet Converter] Python stderr:", stderr);
        }
        
        const result = JSON.parse(stdout);
        
        if (result.error) {
          console.error("[Parquet Converter] Python script error:", result.error);
          throw new Error(result.error);
        }

        // Log warnings if present
        if (result.warnings) {
          console.warn("[Parquet Converter] Processing warnings:", result.warnings);
        }

        // If it's sandbox tasks format
        if (result.type === 'sandbox_tasks') {
          console.log(`[Parquet Converter] Successfully extracted ${result.total_tasks} sandbox tasks`);
          return res.json({
            type: 'sandbox_tasks',
            tasks: result.tasks,
            totalTasks: result.total_tasks,
          });
        }
        
        // If it's regular tabular data from Python
        if (result.type === 'tabular') {
          console.log(`[Parquet Converter] Successfully read ${result.rows.length} tabular rows`);
          return res.json({
            type: 'tabular',
            rows: result.rows,
            columns: result.columns,
            totalFetched: result.rows.length,
          });
        }
      } catch (pythonError) {
        console.warn("[Parquet Converter] Python converter failed, falling back to standard reader:", 
          pythonError instanceof Error ? pythonError.message : String(pythonError));
      }

      // Fallback to standard parquet reader
      const reader = await parquet.ParquetReader.openBuffer(buffer);
      const cursor = reader.getCursor();
      
      const rows: any[] = [];
      let record = null;
      let count = 0;

      while ((record = await cursor.next()) && count < rowCount) {
        rows.push(record);
        count++;
      }

      await reader.close();

      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

      res.json({
        type: 'tabular',
        rows,
        columns,
        totalFetched: rows.length,
      });
    } catch (error) {
      console.error("Error parsing parquet file:", error);
      res.status(500).json({ 
        error: "Failed to parse parquet file",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      // Cleanup temp file
      if (tempFile) {
        try {
          await fs.rm(path.dirname(tempFile), { recursive: true, force: true });
        } catch (cleanupError) {
          console.error("Failed to cleanup temp file:", cleanupError);
        }
      }
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
