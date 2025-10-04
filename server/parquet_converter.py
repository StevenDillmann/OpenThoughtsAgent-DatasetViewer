#!/usr/bin/env python3
"""
Parquet converter for Sandbox tasks stored as binary tar archives.
Extracts task_binary column from parquet files and returns structured data.
"""

import io
import json
import sys
import tarfile
from pathlib import Path, PurePosixPath

try:
    import pyarrow.parquet as pq
except ImportError:
    print(json.dumps({"error": "pyarrow is required"}), file=sys.stderr)
    sys.exit(1)


def _sanitize_tar_member_name(name: str) -> str:
    p = PurePosixPath(name)
    parts = [part for part in p.parts if part not in ("..", ".", "")]
    while parts and parts[0] == "/":
        parts.pop(0)
    return str(PurePosixPath(*parts))


def extract_task_from_tar(archive_bytes: bytes, max_files: int = 100, max_file_size: int = 10 * 1024 * 1024) -> dict:
    """Extract and parse a single task from tar archive.
    
    Args:
        archive_bytes: The tar archive as bytes
        max_files: Maximum number of files to extract (default 100)
        max_file_size: Maximum size per file in bytes (default 10MB)
    """
    files = {}
    buf = io.BytesIO(archive_bytes)
    
    try:
        with tarfile.open(fileobj=buf, mode="r:*") as tf:
            file_count = 0
            for member in tf.getmembers():
                if not member.isfile():
                    continue
                
                # Limit number of files
                if file_count >= max_files:
                    files["_truncated"] = f"<truncated: more than {max_files} files>"
                    break
                
                member_name = _sanitize_tar_member_name(member.name)
                if not member_name:
                    continue
                
                # Check file size
                if member.size > max_file_size:
                    files[member_name] = f"<file too large: {member.size} bytes>"
                    file_count += 1
                    continue
                
                with tf.extractfile(member) as src:
                    if src is None:
                        continue
                    content = src.read()
                    
                    # Try to decode as text
                    try:
                        files[member_name] = content.decode('utf-8')
                    except UnicodeDecodeError:
                        files[member_name] = f"<binary file: {len(content)} bytes>"
                
                file_count += 1
    except Exception as e:
        return {"error": f"Failed to extract tar: {str(e)}"}
    
    return {"files": files}


def read_parquet_tasks(parquet_path: str, max_rows: int = 100) -> dict:
    """Read parquet file and extract task data."""
    try:
        table = pq.read_table(parquet_path)
        cols = {name: i for i, name in enumerate(table.column_names)}
        
        if "task_binary" not in cols:
            # Not a sandbox tasks parquet - return raw data
            return {
                "type": "tabular",
                "columns": table.column_names,
                "rows": table.to_pylist()[:max_rows],
                "total_rows": len(table)
            }
        
        # Sandbox tasks parquet
        path_col = table.column(cols.get("path", 0)).to_pylist()
        data_col = table.column(cols["task_binary"]).to_pylist()
        
        tasks = []
        errors = []
        for i, (path, data) in enumerate(zip(path_col, data_col)):
            if i >= max_rows:
                break
            
            # Handle null or malformed entries
            if data is None:
                tasks.append({
                    "path": path if "path" in cols else f"task_{i}",
                    "error": "task_binary is null"
                })
                errors.append(f"Row {i}: null task_binary")
                continue
            
            try:
                task_info = extract_task_from_tar(bytes(data))
                task_info["path"] = path if "path" in cols else f"task_{i}"
                tasks.append(task_info)
            except Exception as e:
                error_msg = f"Failed to process task: {str(e)}"
                tasks.append({
                    "path": path if "path" in cols else f"task_{i}",
                    "error": error_msg
                })
                errors.append(f"Row {i}: {error_msg}")
        
        result = {
            "type": "sandbox_tasks",
            "tasks": tasks,
            "total_tasks": len(table)
        }
        
        # Add error summary if any errors occurred
        if errors:
            result["warnings"] = errors
        
        return result
        
    except Exception as e:
        return {"error": str(e)}


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: parquet_converter.py <parquet_file> [max_rows]"}))
        sys.exit(1)
    
    parquet_path = sys.argv[1]
    max_rows = int(sys.argv[2]) if len(sys.argv) > 2 else 100
    
    result = read_parquet_tasks(parquet_path, max_rows)
    print(json.dumps(result, indent=2))
