import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
const samples = ["@@#::", "#####", "[   ]", "@#+:.", "𝙰𝙱𝙲"];
export function Picker({
  value,
  items,
  change,
  label,
  preview = false,
}: {
  value: number;
  items: string[];
  change: (n: number) => void;
  label: string;
  preview?: boolean;
}) {
  return (
    <Select value={String(value)} onValueChange={(v) => change(+v)}>
      <SelectTrigger
        aria-label={label}
        className="picker w-full h-11! rounded-lg bg-[#101012]! px-3.5 text-[15px] data-[state=open]:border-primary data-[state=open]:ring-2 data-[state=open]:ring-primary/10"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        position="popper"
        sideOffset={6}
        className="rounded-xl border-white/15 bg-[#141517] p-1 shadow-2xl shadow-black"
      >
        {items.map((name, i) => (
          <SelectItem
            value={String(i)}
            key={name}
            textValue={name}
            className="cursor-pointer rounded-lg py-2.5 text-zinc-300 data-[state=checked]:bg-primary/10 data-[state=checked]:text-primary focus:bg-white/10"
          >
            <span className="flex items-center gap-3">
              {preview && (
                <span
                  aria-hidden
                  className="sample w-14 rounded border bg-black/35 px-1 py-0.5 text-center font-mono text-xs text-primary"
                >
                  {samples[i]}
                </span>
              )}
              {name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
