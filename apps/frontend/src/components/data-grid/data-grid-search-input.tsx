import { Search, X } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

interface DataGridSearchInputProps {
  placeholder?: string
  value: string
  onChange: (value: string) => void
  className?: string
}

/** Toolbar search box; looks the same as `SearchFilter` (icon + clear button). */
export function DataGridSearchInput({
  placeholder = "Search...",
  value,
  onChange,
  className,
}: DataGridSearchInputProps) {
  return (
    <InputGroup className={cn("w-56", className)}>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="[&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            aria-label="Clear search"
            onClick={(event) => {
              // This button disappears on clear; keep keyboard focus on the search box.
              event.currentTarget
                .closest("[data-slot=input-group]")
                ?.querySelector("input")
                ?.focus()
              onChange("")
            }}
          >
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
