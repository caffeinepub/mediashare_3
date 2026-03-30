import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useQueryClient } from "@tanstack/react-query";
import { ImageIcon, Upload, VideoIcon, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob, MediaType } from "../backend";
import { useActor } from "../hooks/useActor";

interface UploadModalProps {
  children: React.ReactNode;
}

export function UploadModal({ children }: UploadModalProps) {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [uploaderName, setUploaderName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setTitle("");
    setUploaderName("");
    setFile(null);
    setProgress(0);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim() || !actor) return;

    setUploading(true);
    setProgress(0);

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const mediaType = file.type.startsWith("video/")
        ? MediaType.video
        : MediaType.image;
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setProgress(Math.round(pct * 100));
      });

      await actor.addMediaPost(
        title.trim(),
        uploaderName.trim() || "Anonymous",
        mediaType,
        blob,
      );
      await queryClient.invalidateQueries({ queryKey: ["mediaPosts"] });
      toast.success("Media uploaded successfully!");
      setOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const mediaTypeLabel = file
    ? file.type.startsWith("video/")
      ? "Video"
      : "Image"
    : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) resetForm();
      }}
    >
      <DialogTrigger asChild data-ocid="upload.open_modal_button">
        {children}
      </DialogTrigger>
      <DialogContent
        className="bg-card border-border max-w-md"
        data-ocid="upload.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">
            Share Media
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label
              htmlFor="upload-title"
              className="text-muted-foreground text-sm"
            >
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="upload-title"
              data-ocid="upload.input"
              placeholder="Give your media a title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="bg-input border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="space-y-1">
            <Label
              htmlFor="upload-name"
              className="text-muted-foreground text-sm"
            >
              Your name (optional)
            </Label>
            <Input
              id="upload-name"
              data-ocid="upload.input"
              placeholder="Anonymous"
              value={uploaderName}
              onChange={(e) => setUploaderName(e.target.value)}
              className="bg-input border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="space-y-1">
            <span className="text-muted-foreground text-sm block">
              File <span className="text-destructive">*</span>
            </span>
            {/* Hidden file input wired to the label below */}
            <input
              ref={fileRef}
              id="upload-file"
              type="file"
              accept="image/*,video/*"
              className="sr-only"
              onChange={handleFileChange}
              data-ocid="upload.upload_button"
            />
            <label
              htmlFor="upload-file"
              className="flex border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors"
              data-ocid="upload.dropzone"
            >
              {file ? (
                <div className="flex items-center justify-center gap-2 w-full">
                  {mediaTypeLabel === "Video" ? (
                    <VideoIcon className="w-5 h-5 text-primary" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-primary" />
                  )}
                  <span className="text-sm text-foreground truncate max-w-[200px]">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setFile(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="ml-1 text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-2 w-full">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto" />
                  <p className="text-sm text-muted-foreground">
                    Click to select an image or video
                  </p>
                  <p className="text-xs text-muted-foreground opacity-60">
                    JPG, PNG, GIF, MP4, MOV supported
                  </p>
                </div>
              )}
            </label>
          </div>

          {uploading && (
            <div className="space-y-1" data-ocid="upload.loading_state">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-border text-muted-foreground hover:text-foreground"
              onClick={() => setOpen(false)}
              data-ocid="upload.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary text-primary-foreground hover:opacity-90"
              disabled={uploading || !file || !title.trim()}
              data-ocid="upload.submit_button"
            >
              {uploading ? "Uploading..." : "Share"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
