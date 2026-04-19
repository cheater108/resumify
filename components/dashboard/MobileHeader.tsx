"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import Sidebar from "@/components/dashboard/Sidebar";

export default function MobileHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="flex items-center gap-3 border-b px-4 py-3 md:hidden">
      <Button variant="ghost" size="icon" onClick={() => setOpen(true)}>
        <Menu className="size-5" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Sidebar onNavClick={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </header>
  );
}
