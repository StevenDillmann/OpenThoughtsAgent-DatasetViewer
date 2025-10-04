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
      const response = await fetch(
        `${HF_API_BASE}/datasets?author=${HF_ORG}&limit=100&full=true`,
        {
          headers: getHuggingFaceHeaders(),
        }
      );

      if (!response.ok) {
        console.error(`HuggingFace API error: ${response.status} ${response.statusText}`);
        throw new Error(`HuggingFace API error: ${response.status} ${response.statusText}`);
      }

      const rawDatasets = await response.json();
      
      const datasets: Dataset[] = rawDatasets.map((dataset: any) => ({
        id: dataset.id || dataset._id,
        name: dataset.id || dataset._id,
        lastModified: dataset.lastModified || dataset.last_modified,
        downloads: dataset.downloads || 0,
        tags: dataset.tags || [],
      }));

      res.json(datasets);
    } catch (error) {
      console.error("Error fetching datasets:", error);
      res.status(500).json({ 
        error: "Failed to fetch datasets from HuggingFace",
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
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
