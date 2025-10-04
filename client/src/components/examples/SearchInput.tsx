import { useState } from "react";
import { SearchInput } from "../SearchInput";

export default function SearchInputExample() {
  const [value, setValue] = useState("");

  return (
    <div className="p-8 max-w-2xl">
      <SearchInput
        value={value}
        onChange={(val) => {
          setValue(val);
          console.log("Search value:", val);
        }}
        placeholder="Search datasets from mlfoundations-dev..."
      />
    </div>
  );
}
