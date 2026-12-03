import { cn } from "@/lib/utils"

export function StatusBadge({ registered }: { registered: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full px-2 text-[11px] font-medium whitespace-nowrap",
        registered ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700",
      )}
    >
      {registered ? "Registered" : "Incomplete"}
    </span>
  )
}
