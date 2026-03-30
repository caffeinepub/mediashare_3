import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import {
  Loader2,
  LogIn,
  LogOut,
  Play,
  Search,
  Shield,
  Upload,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { MediaCard } from "./components/MediaCard";
import { UploadModal } from "./components/UploadModal";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useDeletePost,
  useIsAdmin,
  useIsCallerAdmin,
  useMediaPosts,
  useSetAdmin,
} from "./hooks/useQueries";

type Filter = "all" | "images" | "videos";

export default function App() {
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const { data: posts = [], isLoading: postsLoading } = useMediaPosts();
  const { data: isCallerAdmin = false } = useIsCallerAdmin();
  const { data: hasAdmin = false } = useIsAdmin();

  const deletePost = useDeletePost();
  const setAdmin = useSetAdmin();

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const handleDelete = async (id: number) => {
    try {
      await deletePost.mutateAsync(id);
      toast.success("Post deleted.");
    } catch {
      toast.error("Failed to delete post.");
    }
  };

  const handleClaimAdmin = async () => {
    try {
      await setAdmin.mutateAsync();
      toast.success("Admin access claimed!");
    } catch {
      toast.error("Failed to claim admin access.");
    }
  };

  const filtered = posts.filter((p) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "images" && p.mediaType === "image") ||
      (filter === "videos" && p.mediaType === "video");
    const matchesSearch =
      search.trim() === "" ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.uploader.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const showClaimAdmin = isLoggedIn && !hasAdmin && !isCallerAdmin;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Play className="w-4 h-4 text-primary-foreground fill-current" />
            </div>
            <span className="font-display font-bold text-xl text-foreground tracking-tight">
              MediaShare
            </span>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {isCallerAdmin && (
              <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-medium">
                <Shield className="w-3 h-3" />
                Admin
              </div>
            )}

            <UploadModal>
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:opacity-90 gap-1.5"
                data-ocid="header.upload_button"
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Upload</span>
              </Button>
            </UploadModal>

            {isInitializing ? (
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            ) : isLoggedIn ? (
              <Button
                size="sm"
                variant="outline"
                className="border-border text-muted-foreground hover:text-foreground gap-1.5"
                onClick={clear}
                data-ocid="header.logout_button"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="border-border text-muted-foreground hover:text-foreground gap-1.5"
                onClick={login}
                disabled={isLoggingIn}
                data-ocid="header.login_button"
              >
                {isLoggingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">Login</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{
          backgroundImage:
            "url('/assets/generated/hero-gradient.dim_1400x400.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-background/60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-display font-bold text-4xl sm:text-5xl md:text-6xl text-foreground mb-4"
          >
            Share Your World
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-muted-foreground text-lg sm:text-xl mb-8 max-w-xl mx-auto"
          >
            Upload photos and videos for everyone to see. No account needed.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <UploadModal>
              <Button
                size="lg"
                className="bg-primary text-primary-foreground hover:opacity-90 gap-2 shadow-glow px-8"
                data-ocid="hero.upload_button"
              >
                <Upload className="w-5 h-5" />
                Share Media
              </Button>
            </UploadModal>
          </motion.div>
        </div>
      </section>

      {/* Claim admin banner */}
      <AnimatePresence>
        {showClaimAdmin && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-accent/10 border-b border-accent/30"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-accent" />
                <span className="text-foreground">
                  No admin has been set yet. Claim admin access to manage
                  content.
                </span>
              </div>
              <Button
                size="sm"
                className="bg-accent text-accent-foreground hover:opacity-90 shrink-0"
                onClick={handleClaimAdmin}
                disabled={setAdmin.isPending}
                data-ocid="admin.claim_button"
              >
                {setAdmin.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-1" />
                ) : (
                  <Shield className="w-4 h-4 mr-1" />
                )}
                Claim Admin
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feed */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Filters & search */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div
            className="flex items-center gap-1 bg-muted rounded-lg p-1"
            data-ocid="feed.filter.tab"
          >
            {(["all", "images", "videos"] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                  filter === f
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-ocid={`feed.${f}.tab`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search media..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              data-ocid="feed.search_input"
            />
          </div>
        </div>

        {/* Grid */}
        {postsLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            data-ocid="feed.loading_state"
          >
            {["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].map((k) => (
              <div key={k} className="rounded-xl overflow-hidden">
                <Skeleton className="aspect-video w-full bg-muted" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4 bg-muted" />
                  <Skeleton className="h-3 w-1/2 bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-24 text-center"
            data-ocid="feed.empty_state"
          >
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Upload className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-lg text-foreground mb-2">
              {search || filter !== "all" ? "No results found" : "No media yet"}
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              {search || filter !== "all"
                ? "Try adjusting your search or filters."
                : "Be the first to share a photo or video!"}
            </p>
            {!search && filter === "all" && (
              <UploadModal>
                <Button
                  className="mt-6 bg-primary text-primary-foreground hover:opacity-90 gap-2"
                  data-ocid="feed.empty_upload_button"
                >
                  <Upload className="w-4 h-4" />
                  Upload First Media
                </Button>
              </UploadModal>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((post, i) => (
              <MediaCard
                key={post.id}
                post={post}
                isAdmin={isCallerAdmin}
                onDelete={handleDelete}
                isDeleting={deletePost.isPending}
                index={i}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()}. Built with{" "}
          <span aria-label="love">❤️</span> using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
