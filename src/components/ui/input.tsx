import * as React from "react"

import { DateInput } from "@/components/ui/date-input"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  // Ô ngày/tháng luôn hiện kiểu Việt Nam, không theo ngôn ngữ trình duyệt.
  if (type === "date" || type === "month")
    return <DateInput kind={type === "date" ? "date" : "month"} className={className} {...props} />

  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // h-10 = chiều cao cho chuột, khớp `Button size="default"`. Trên cảm ứng
        // `globals.css` nâng lên 44px, không cần khai báo lại ở đây.
        "h-10 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-9 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Input }
