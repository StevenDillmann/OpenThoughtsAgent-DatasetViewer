import { DatasetCard } from "../DatasetCard";

export default function DatasetCardExample() {
  return (
    <div className="p-8 max-w-2xl space-y-4">
      <DatasetCard
        name="swesmith-sandboxes"
        lastModified="2 hours ago"
        downloads={15000}
        onClick={() => console.log("Dataset clicked: swesmith-sandboxes")}
      />
      <DatasetCard
        name="tulu-3-sft-personas-algebra-sandboxes-traces"
        lastModified="1 day ago"
        downloads={9950}
        onClick={() => console.log("Dataset clicked: tulu-3")}
      />
    </div>
  );
}
