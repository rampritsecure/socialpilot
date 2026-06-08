"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generatePostContent, generatePostImage } from "@/server/actions/ai";
import { createPost } from "@/server/actions/posts";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Sparkles, Send, Save, Clock, AlertCircle, Image as ImageIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useRouter } from "next/navigation";

interface SocialAccount {
  id: string;
  provider: "linkedin" | "twitter";
}

export function ComposerForm({
  accounts,
}: {
  accounts: SocialAccount[];
}) {
  const router = useRouter();
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [topic, setTopic] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [includeImage, setIncludeImage] = useState<boolean>(true);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Derive selected providers
  const selectedProviders = accounts
    .filter((a) => selectedAccountIds.includes(a.id))
    .map((a) => a.provider);

  const hasTwitter = selectedProviders.includes("twitter");
  const hasLinkedIn = selectedProviders.includes("linkedin");
  
  const charLimit = hasTwitter ? 280 : hasLinkedIn ? 3000 : 280; // default to 280 if none selected
  const charsUsed = content.length;
  const isOverLimit = charsUsed > charLimit;

  const toggleAccount = (id: string) => {
    setSelectedAccountIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic to generate content.");
      return;
    }

    if (selectedAccountIds.length === 0) {
      setError("Please select at least one platform before generating.");
      return;
    }

    setError(null);
    setIsGenerating(true);

    const platformParam =
      hasTwitter && hasLinkedIn ? "both" : hasTwitter ? "twitter" : "linkedin";

    try {
      const res = await generatePostContent({
        topic,
        platform: platformParam,
      });

      if (res.success && res.data) {
        setContent(res.data);
      } else {
        setError(res.error ?? "Failed to generate content.");
      }
    } catch (_err) {
      setError("An unexpected error occurred during generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic to generate an image.");
      return;
    }

    setError(null);
    setIsGeneratingImage(true);

    try {
      const res = await generatePostImage(topic);

      if (res.success && res.data) {
        setGeneratedImageUrl(res.data);
        setIncludeImage(true);
      } else {
        setError(res.error ?? "Failed to generate image.");
      }
    } catch (_err) {
      setError("An unexpected error occurred during image generation.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleSubmit = async (status: "draft" | "scheduled") => {
    if (!content.trim()) {
      setError("Content cannot be empty.");
      return;
    }
    if (selectedAccountIds.length === 0) {
      setError("Please select at least one platform.");
      return;
    }
    if (status === "scheduled" && !scheduledAt) {
      setError("Please select a date and time for scheduling.");
      return;
    }

    let scheduleDate = null;
    if (scheduledAt) {
      scheduleDate = new Date(scheduledAt);
      if (scheduleDate <= new Date()) {
        setError("Scheduled time must be in the future.");
        return;
      }
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const mediaUrls = includeImage && generatedImageUrl ? [generatedImageUrl] : [];
      const res = await createPost({
        content,
        status,
        targetAccountIds: selectedAccountIds,
        scheduledAt: scheduleDate,
        mediaUrls,
      });

      if (res.success) {
        router.push("/posts");
        router.refresh();
      } else {
        setError(res.error ?? "Failed to save post.");
      }
    } catch (_err) {
      setError("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column: Form */}
      <div className="space-y-8">
        {/* Platform Selection */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Select Platforms</Label>
          {accounts.length === 0 ? (
            <div className="p-4 bg-muted text-muted-foreground rounded-lg text-sm border flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              You haven&apos;t connected any social accounts yet.
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {accounts.map((account) => {
                const isSelected = selectedAccountIds.includes(account.id);
                return (
                  <Button
                    key={account.id}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    className="capitalize"
                    onClick={() => toggleAccount(account.id)}
                  >
                    {account.provider}
                  </Button>
                );
              })}
            </div>
          )}
        </div>

        {/* AI Generation */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-6">
            <div className="space-y-3">
              <Label htmlFor="topic" className="text-primary font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Generate with AI
              </Label>
              <div className="flex gap-2">
                <Input
                  id="topic"
                  placeholder="What do you want to talk about?"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="bg-background"
                />
                <Button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isGenerating || accounts.length === 0}
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : "✨ Text"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGenerateImage}
                  disabled={isGeneratingImage || accounts.length === 0}
                >
                  {isGeneratingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ImageIcon className="w-4 h-4 mr-2" /> Image</>}
                </Button>
              </div>
              {generatedImageUrl && (
                <div className="mt-4 p-4 border rounded-lg bg-background flex flex-col md:flex-row items-center md:items-start gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={generatedImageUrl} alt="Generated Preview" className="w-32 h-32 object-cover rounded-md border shadow-sm" />
                  <div className="flex flex-col space-y-2 mt-2 md:mt-0">
                    <Label className="font-semibold text-sm">Image Preview</Label>
                    <p className="text-xs text-muted-foreground max-w-sm">
                      This minimalist flat design illustration was generated specifically for LinkedIn.
                    </p>
                    <div className="flex items-center space-x-2 pt-2">
                      <Switch id="include-image" checked={includeImage} onCheckedChange={setIncludeImage} />
                      <Label htmlFor="include-image">Include image in post</Label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Textarea */}
        <div className="space-y-3">
          <div className="flex justify-between items-end">
            <Label htmlFor="content" className="text-base font-semibold">Post Content</Label>
            <span className={`text-sm ${isOverLimit ? "text-destructive font-bold" : "text-muted-foreground"}`}>
              {charsUsed} / {charLimit}
            </span>
          </div>
          <Textarea
            id="content"
            className="min-h-[200px] text-base resize-y"
            placeholder="Write your post here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="text-sm font-medium text-destructive bg-destructive/10 p-3 rounded-md border border-destructive/20">
            {error}
          </div>
        )}

        {/* Scheduling & Actions */}
        <div className="pt-4 border-t space-y-6">
          <div className="space-y-3">
            <Label htmlFor="schedule" className="flex items-center gap-2 font-medium">
              <Clock className="w-4 h-4" />
              Schedule Post
            </Label>
            <Input
              id="schedule"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="max-w-[250px]"
            />
          </div>

          <div className="flex items-center gap-4">
            <Button
              size="lg"
              onClick={() => handleSubmit("scheduled")}
              disabled={isSubmitting || selectedAccountIds.length === 0}
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              Schedule Post
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => handleSubmit("draft")}
              disabled={isSubmitting || selectedAccountIds.length === 0}
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Draft
            </Button>
          </div>
        </div>
      </div>

      {/* Right Column: Live Preview */}
      <div className="hidden lg:block">
        <div className="sticky top-8 space-y-4">
          <Label className="text-base font-semibold">Live Preview</Label>
          <Tabs defaultValue="twitter" className="w-full">
            <TabsList className="w-full grid grid-cols-2">
              <TabsTrigger value="twitter">Twitter</TabsTrigger>
              <TabsTrigger value="linkedin">LinkedIn</TabsTrigger>
            </TabsList>
            <TabsContent value="twitter" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted flex-shrink-0" />
                    <div className="space-y-1 w-full">
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-24 bg-muted rounded" />
                        <div className="h-3 w-16 bg-muted rounded" />
                      </div>
                      <div className="whitespace-pre-wrap text-sm pt-2">
                        {content || <span className="text-muted-foreground">Your tweet will appear here...</span>}
                      </div>
                      {includeImage && generatedImageUrl && (
                        <div className="pt-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={generatedImageUrl} alt="Post media" className="rounded-xl border w-full object-cover max-h-[300px]" />
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="linkedin" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-muted flex-shrink-0" />
                    <div className="space-y-1">
                      <div className="h-4 w-32 bg-muted rounded" />
                      <div className="h-3 w-24 bg-muted rounded" />
                    </div>
                  </div>
                  <div className="whitespace-pre-wrap text-sm">
                    {content || <span className="text-muted-foreground">Your LinkedIn post will appear here...</span>}
                  </div>
                  {includeImage && generatedImageUrl && (
                    <div className="pt-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={generatedImageUrl} alt="Post media" className="w-full object-cover max-h-[400px] rounded-none border-y" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
