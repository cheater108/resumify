import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  return (
    <nav className="border-b px-6 py-3 flex items-center justify-between">
      <Link href="/" className="text-xl font-bold tracking-tight">
        Resumify
      </Link>

      <div className="flex items-center gap-2">
        <Link href="/" className="text-sm font-medium hover:underline underline-offset-4">
          Home
        </Link>
        <Button variant="default">
          <Link href="/sign-in">Sign In</Link>
        </Button>
        <Button>
          <Link href="/sign-up">Sign Up</Link>
        </Button>
      </div>
    </nav>
  );
}
