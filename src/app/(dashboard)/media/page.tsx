import { Upload, Image as ImageIcon, Grid, List, Search } from "lucide-react"

export default function MediaPage() {
  const mediaItems = [
    { id: 1, name: "Product Launch Banner.png", size: "2.4 MB", type: "Image" },
    { id: 2, name: "Team Photo.jpeg", size: "4.1 MB", type: "Image" },
    { id: 3, name: "Promo Video.mp4", size: "18.5 MB", type: "Video" },
    { id: 4, name: "Feature infographic.png", size: "1.8 MB", type: "Image" },
    { id: 5, name: "Logo Icon Pack.zip", size: "5.2 MB", type: "Archive" },
    { id: 6, name: "Client testimonial.mp4", size: "12.1 MB", type: "Video" },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Media</h1>
          <p className="text-muted-foreground">Upload and manage images, videos, and graphics for your posts.</p>
        </div>
        <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm cursor-pointer">
          <Upload className="h-4 w-4" />
          <span>Upload File</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search media assets..."
            className="w-full rounded-lg border bg-card pl-9 pr-4 py-2 text-sm focus:outline-hidden focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-2 border rounded-lg p-1 bg-card shadow-sm self-end md:self-auto">
          <button className="p-1.5 bg-muted rounded transition-colors cursor-pointer"><Grid className="h-4 w-4" /></button>
          <button className="p-1.5 hover:bg-muted rounded transition-colors cursor-pointer"><List className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {mediaItems.map((item) => (
          <div key={item.id} className="group relative rounded-xl border bg-card overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="aspect-video bg-muted flex items-center justify-center relative">
              <ImageIcon className="h-8 w-8 text-muted-foreground/50 group-hover:scale-110 transition-transform" />
              {item.type === "Video" && (
                <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  Video
                </span>
              )}
            </div>
            <div className="p-3">
              <p className="text-xs font-semibold truncate text-card-foreground">{item.name}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{item.size}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
