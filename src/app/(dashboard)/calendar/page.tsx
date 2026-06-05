import { ChevronLeft, ChevronRight } from "lucide-react"
import { HugeiconsIcon } from "@hugeicons/react"
import { LinkedinIcon, NewTwitterIcon } from "@hugeicons/core-free-icons"

export default function CalendarPage() {
  const days = Array.from({ length: 35 }, (_, i) => i - 3) // Simulating days around current month
  const monthName = "June 2026"
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const scheduledPosts: Record<number, Array<{ platform: string; time: string }>> = {
    5: [{ platform: "linkedin", time: "10:00 AM" }],
    12: [
      { platform: "twitter", time: "2:30 PM" },
      { platform: "linkedin", time: "5:00 PM" },
    ],
    18: [{ platform: "twitter", time: "9:00 AM" }],
    24: [{ platform: "linkedin", time: "1:00 PM" }],
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground">View and organize scheduled posts on a calendar timeline.</p>
        </div>
        <div className="flex items-center gap-2 border rounded-lg p-1 bg-card shadow-sm">
          <button className="p-1.5 hover:bg-muted rounded transition-colors cursor-pointer"><ChevronLeft className="h-4 w-4" /></button>
          <span className="text-sm font-semibold px-2">{monthName}</span>
          <button className="p-1.5 hover:bg-muted rounded transition-colors cursor-pointer"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b bg-muted/40 text-center font-medium text-xs text-muted-foreground py-2">
          {weekDays.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 auto-rows-[100px] divide-x divide-y">
          {days.map((day, idx) => {
            const isCurrentMonth = day > 0 && day <= 30
            const displayDay = day <= 0 ? 30 + day : day > 30 ? day - 30 : day
            const posts = scheduledPosts[day] ?? []

            return (
              <div
                key={idx}
                className={`p-2 flex flex-col gap-1 relative ${
                  isCurrentMonth ? "bg-card" : "bg-muted/10 text-muted-foreground/50"
                }`}
              >
                <span className={`text-xs font-semibold ${day === 5 ? "bg-primary text-primary-foreground h-5 w-5 rounded-full flex items-center justify-center -ml-1" : ""}`}>
                  {displayDay}
                </span>

                <div className="flex flex-col gap-1 mt-1 overflow-hidden">
                  {posts.map((post, pIdx) => (
                    <div
                      key={pIdx}
                      className="flex items-center gap-1 rounded bg-muted p-1 text-[10px] leading-tight font-medium hover:bg-muted/80 cursor-pointer"
                    >
                      {post.platform === "linkedin" ? (
                        <HugeiconsIcon icon={LinkedinIcon} strokeWidth={2.5} className="h-3 w-3 text-[#0077b5]" />
                      ) : (
                        <HugeiconsIcon icon={NewTwitterIcon} strokeWidth={2.5} className="h-3 w-3 text-black dark:text-white" />
                      )}
                      <span className="truncate">{post.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
