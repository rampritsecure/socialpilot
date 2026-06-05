import { CheckCircle } from "lucide-react"
import { HugeiconsIcon } from "@hugeicons/react"
import { LinkedinIcon, NewTwitterIcon } from "@hugeicons/core-free-icons"
import { auth } from "@clerk/nextjs/server"
import { db } from "@/server/db"
import { socialAccounts } from "@/server/db/schema"
import { eq } from "drizzle-orm"
import { redirect } from "next/navigation"
import { disconnectAccount } from "./actions"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default async function SettingsPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const dbAccounts = await db
    .select()
    .from(socialAccounts)
    .where(eq(socialAccounts.userId, userId));

  const hasLinkedIn = dbAccounts.some((a) => a.provider === "linkedin");
  const hasTwitter = dbAccounts.some((a) => a.provider === "twitter");

  const accounts = [
    {
      id: "linkedin" as const,
      platform: "LinkedIn",
      handle: hasLinkedIn ? "Connected Account" : "Not Connected",
      status: hasLinkedIn ? "Connected" : "Disconnected",
      icon: LinkedinIcon,
      color: "text-[#0077b5] bg-[#0077b5]/10",
      connectUrl: "/api/auth/linkedin",
    },
    {
      id: "twitter" as const,
      platform: "Twitter",
      handle: hasTwitter ? "Connected Account" : "Not Connected",
      status: hasTwitter ? "Connected" : "Disconnected",
      icon: NewTwitterIcon,
      color: "text-card-foreground bg-muted",
      connectUrl: "/api/auth/twitter",
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your profile, integrations, and application settings.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Social Accounts</CardTitle>
            <CardDescription>Connect your profiles to publish posts directly.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {accounts.map((acc, idx) => (
              <div key={idx} className="flex items-center justify-between border rounded-lg p-3 bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 flex items-center justify-center rounded-lg ${acc.color}`}>
                    <HugeiconsIcon icon={acc.icon} strokeWidth={2.5} className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{acc.platform}</p>
                    <p className="text-xs text-muted-foreground">{acc.handle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {acc.status === "Connected" ? (
                    <>
                      <span className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400">
                        <CheckCircle className="h-3.5 w-3.5" /> Active
                      </span>
                      <form action={disconnectAccount.bind(null, acc.id)}>
                        <Button type="submit" variant="ghost" size="sm" className="text-xs text-destructive hover:text-destructive hover:bg-destructive/10">
                          Disconnect
                        </Button>
                      </form>
                    </>
                  ) : (
                    <Button asChild variant="outline" size="sm">
                      <a href={acc.connectUrl}>Connect</a>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
            <CardDescription>Configure timezone and notifications.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Label>Timezone</Label>
              <Select defaultValue="Asia/Kolkata (GMT+05:30)">
                <SelectTrigger>
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Asia/Kolkata (GMT+05:30)">Asia/Kolkata (GMT+05:30)</SelectItem>
                  <SelectItem value="UTC (GMT+00:00)">UTC (GMT+00:00)</SelectItem>
                  <SelectItem value="America/New_York (GMT-05:00)">America/New_York (GMT-05:00)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-semibold">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive weekly analytics reports.</p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
