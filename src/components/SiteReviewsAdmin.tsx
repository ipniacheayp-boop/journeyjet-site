import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Loader2, Star, Check, X, Trash, Pencil, Plus } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import {
  AdminReview,
  AdminReviewAction,
  CATEGORY_LABELS,
  REVIEW_CATEGORIES,
  ReviewCategory,
  fetchAdminReviews,
  moderateReview,
  validateReviewForm,
} from "@/lib/siteReviews";

type Status = "pending" | "approved" | "rejected" | "all";

interface Draft {
  displayName: string;
  rating: number;
  category: ReviewCategory | "";
  title: string;
  body: string;
}

const emptyDraft: Draft = { displayName: "", rating: 5, category: "", title: "", body: "" };

const ReviewEditor = ({
  initial,
  submitLabel,
  busy,
  onSubmit,
  onCancel,
}: {
  initial: Draft;
  submitLabel: string;
  busy: boolean;
  onSubmit: (d: Draft) => void;
  onCancel: () => void;
}) => {
  const [d, setD] = useState<Draft>(initial);
  const errors = validateReviewForm(d);
  const valid = Object.keys(errors).length === 0;
  return (
    <div className="space-y-3 rounded-lg border border-border p-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <Label htmlFor="adm-name">Name</Label>
          <Input id="adm-name" value={d.displayName} onChange={(e) => setD({ ...d, displayName: e.target.value })} />
        </div>
        <div>
          <Label htmlFor="adm-rating">Rating</Label>
          <select
            id="adm-rating"
            value={d.rating}
            onChange={(e) => setD({ ...d, rating: Number(e.target.value) })}
            className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} stars
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="adm-category">Category</Label>
          <select
            id="adm-category"
            value={d.category}
            onChange={(e) => setD({ ...d, category: e.target.value as ReviewCategory })}
            className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
          >
            <option value="">Choose…</option>
            {REVIEW_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <Label htmlFor="adm-title">Title</Label>
        <Input id="adm-title" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} />
      </div>
      <div>
        <Label htmlFor="adm-body">Review text</Label>
        <Textarea id="adm-body" rows={4} value={d.body} onChange={(e) => setD({ ...d, body: e.target.value })} />
        {!valid && <p className="mt-1 text-xs text-muted-foreground">{Object.values(errors)[0]}</p>}
      </div>
      <div className="flex gap-2">
        <Button size="sm" disabled={!valid || busy} onClick={() => onSubmit(d)}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
        <Button size="sm" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
};

export const SiteReviewsAdmin = () => {
  const qc = useQueryClient();
  const [status, setStatus] = useState<Status>("pending");
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-site-reviews", status],
    queryFn: () => fetchAdminReviews(status),
  });

  const mutation = useMutation({
    mutationFn: (p: AdminReviewAction) => moderateReview(p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-site-reviews"] });
      qc.invalidateQueries({ queryKey: ["site-reviews"] });
      setEditing(null);
      setAdding(false);
      toast({ title: "Saved" });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const act = (p: AdminReviewAction) => mutation.mutate(p);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Customer reviews</h2>
          <p className="text-sm text-muted-foreground">
            New reviews stay hidden until you approve them. Only approved reviews appear on the site and in the rating summary.
          </p>
        </div>
        <Button onClick={() => setAdding(true)} disabled={adding}>
          <Plus className="mr-2 h-4 w-4" /> Add testimonial
        </Button>
      </div>

      {adding && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add a testimonial</CardTitle>
            <CardDescription>
              Only add feedback a real customer gave you (for example by email or phone). It is published right away with an
              "Added by Tripile team" label so visitors know it wasn't submitted through the site.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ReviewEditor
              initial={emptyDraft}
              submitLabel="Publish testimonial"
              busy={mutation.isPending}
              onCancel={() => setAdding(false)}
              onSubmit={(d) => act({ action: "create_testimonial", ...d, category: d.category as ReviewCategory })}
            />
          </CardContent>
        </Card>
      )}

      <Tabs value={status} onValueChange={(v) => setStatus(v as Status)}>
        <TabsList>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      ) : isError ? (
        <p className="text-sm text-destructive">Reviews couldn't be loaded.</p>
      ) : (data?.data.length ?? 0) === 0 ? (
        <p className="text-sm text-muted-foreground">No reviews here.</p>
      ) : (
        <div className="space-y-3">
          {data!.data.map((r: AdminReview) => (
            <Card key={r.id}>
              <CardContent className="space-y-2 pt-5">
                {editing === r.id ? (
                  <ReviewEditor
                    initial={{ displayName: r.display_name, rating: r.rating, category: r.category, title: r.title ?? "", body: r.body }}
                    submitLabel="Save changes"
                    busy={mutation.isPending}
                    onCancel={() => setEditing(null)}
                    onSubmit={(d) => act({ action: "edit", reviewId: r.id, ...d, category: d.category as ReviewCategory })}
                  />
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{r.display_name}</span>
                      <span className="flex items-center gap-0.5 text-sm">
                        {r.rating} <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      </span>
                      <Badge variant="secondary">{CATEGORY_LABELS[r.category]}</Badge>
                      <Badge variant={r.moderation_status === "approved" ? "default" : "outline"}>{r.moderation_status}</Badge>
                      {r.verification_status === "verified" && <Badge variant="outline">Verified · {r.booking_reference}</Badge>}
                      {r.source === "admin" && <Badge variant="outline">Added by team</Badge>}
                      <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</span>
                    </div>
                    {r.title && <p className="font-medium">{r.title}</p>}
                    <p className="whitespace-pre-line text-sm text-muted-foreground">{r.body}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {r.moderation_status !== "approved" && (
                        <Button size="sm" disabled={mutation.isPending} onClick={() => act({ action: "approve", reviewId: r.id })}>
                          <Check className="mr-1 h-4 w-4" /> Approve
                        </Button>
                      )}
                      {r.moderation_status !== "rejected" && (
                        <Button size="sm" variant="outline" disabled={mutation.isPending} onClick={() => act({ action: "reject", reviewId: r.id })}>
                          <X className="mr-1 h-4 w-4" /> Reject
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => setEditing(r.id)}>
                        <Pencil className="mr-1 h-4 w-4" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        disabled={mutation.isPending}
                        onClick={() => confirm("Remove this review from the site?") && act({ action: "remove", reviewId: r.id })}
                      >
                        <Trash className="mr-1 h-4 w-4" /> Remove
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
