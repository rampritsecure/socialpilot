export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
        <p className="text-muted-foreground">Welcome to your Social Pilot dashboard.</p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold text-muted-foreground text-sm">Scheduled Posts</h3>
          <p className="text-2xl font-bold mt-2">12</p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold text-muted-foreground text-sm">Active Accounts</h3>
          <p className="text-2xl font-bold mt-2">3</p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold text-muted-foreground text-sm">Total Audience</h3>
          <p className="text-2xl font-bold mt-2">14,250</p>
        </div>
      </div>
      
      <div className="rounded-xl border bg-card p-6 shadow-sm min-h-[400px] flex flex-col justify-start">
        <h3 className="font-semibold text-muted-foreground text-sm mb-2">Recent Performance</h3>
        <div className="flex-1 flex items-center justify-center text-muted-foreground border border-dashed rounded-lg mt-2">
          Analytics charts and post queue will load here.
        </div>
      </div>
    </div>
  )
}
