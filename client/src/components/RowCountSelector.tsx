import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RowCountSelectorProps {
  value: number;
  onChange: (value: number) => void;
  options?: number[];
}

export function RowCountSelector({
  value,
  onChange,
  options = [5, 10, 25, 50, 100],
}: RowCountSelectorProps) {
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm font-medium" htmlFor="row-count">
        Rows to display
      </label>
      <Select
        value={value.toString()}
        onValueChange={(val) => onChange(Number(val))}
      >
        <SelectTrigger
          id="row-count"
          className="w-24"
          data-testid="select-row-count"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option}
              value={option.toString()}
              data-testid={`option-row-count-${option}`}
            >
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
