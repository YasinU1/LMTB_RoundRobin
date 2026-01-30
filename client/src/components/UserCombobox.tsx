import * as React from "react";
import { Check, ChevronsUpDown, Search, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useUsers } from "@/hooks/use-users";
import { useLocation } from "wouter";

export function UserCombobox() {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState("");
  const [, setLocation] = useLocation();
  const { data: users, isLoading } = useUsers();

  const handleSelect = (currentValue: string) => {
    setValue(currentValue === value ? "" : currentValue);
    setOpen(false);
    
    // Find user ID
    const user = users?.find(u => u.name.toLowerCase() === currentValue.toLowerCase());
    if (user) {
      setLocation(`/profile/${user.id}`);
    }
  };

  return (
    <div className="w-full max-w-md">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="h-14 w-full justify-between rounded-2xl border-2 border-border bg-card px-4 text-base shadow-sm hover:border-primary/50 hover:bg-card hover:shadow-md transition-all duration-300"
          >
            {value
              ? users?.find((user) => user.name.toLowerCase() === value.toLowerCase())?.name
              : "Find your name..."}
            <Search className="ml-2 h-5 w-5 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 rounded-xl" align="start">
          <Command className="rounded-xl border-none">
            <CommandInput placeholder="Search users..." className="h-12" />
            <CommandList>
              <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
                <div className="flex flex-col items-center gap-2">
                  <span>No user found.</span>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-primary hover:text-primary/80"
                    onClick={() => setLocation("/join")}
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add yourself
                  </Button>
                </div>
              </CommandEmpty>
              <CommandGroup>
                {isLoading ? (
                  <CommandItem disabled>Loading...</CommandItem>
                ) : (
                  users?.map((user) => (
                    <CommandItem
                      key={user.id}
                      value={user.name}
                      onSelect={handleSelect}
                      className="cursor-pointer py-3"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          value === user.name ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {user.name}
                    </CommandItem>
                  ))
                )}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
