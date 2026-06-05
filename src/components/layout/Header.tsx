import { UserButton } from "@clerk/nextjs";
import { Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-slate-800 glass-panel px-4 sm:gap-x-6 sm:px-6 lg:px-8">
      <div className="flex flex-1 items-center justify-end gap-x-4 lg:gap-x-6">
        <div className="flex items-center gap-x-4">
          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-cyan to-brand-purple px-4 py-2 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition-opacity"
          >
            <Sparkles className="h-4 w-4" />
            <span>Generate Post</span>
          </button>

          {/* Separator */}
          <div
            className="hidden lg:block lg:h-6 lg:w-px lg:bg-slate-800"
            aria-hidden="true"
          />

          <UserButton
            afterSignOutUrl="/sign-in"
            appearance={{
              elements: {
                avatarBox: "h-8 w-8 ring-2 ring-slate-800",
              },
            }}
          />
        </div>
      </div>
    </header>
  );
}
