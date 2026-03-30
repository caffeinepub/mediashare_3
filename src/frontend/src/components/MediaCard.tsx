import { Button } from "@/components/ui/button";
import { Clock, Film, ImageIcon, Trash2, User } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { MediaPost } from "../backend";
import { MediaType } from "../backend";
import { timeAgo } from "../utils/time";

interface MediaCardProps {
  post: MediaPost;
  isAdmin: boolean;
  onDelete: (id: number) => void;
  isDeleting: boolean;
  index: number;
}

export function MediaCard({
  post,
  isAdmin,
  onDelete,
  isDeleting,
  index,
}: MediaCardProps) {
  const [videoError, setVideoError] = useState(false);
  const [imgError, setImgError] = useState(false);
  const url = post.blobReference.getDirectURL();
  const isVideo = post.mediaType === MediaType.video;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      className="group relative bg-card rounded-xl overflow-hidden border border-border hover:border-primary/40 transition-all duration-300 hover:shadow-glow"
      data-ocid={`media.item.${index + 1}`}
    >
      {/* Media */}
      <div className="relative bg-muted aspect-video overflow-hidden">
        {isVideo ? (
          videoError ? (
            <div className="w-full h-full flex items-center justify-center">
              <Film className="w-10 h-10 text-muted-foreground" />
            </div>
          ) : (
            <video
              src={url}
              controls
              className="w-full h-full object-cover"
              preload="metadata"
              onError={() => setVideoError(true)}
            >
              <track kind="captions" />
            </video>
          )
        ) : imgError ? (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-10 h-10 text-muted-foreground" />
          </div>
        ) : (
          <img
            src={url}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}

        {/* Type badge */}
        <div className="absolute top-2 left-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-background/80 backdrop-blur-sm text-foreground border border-border/50">
            {isVideo ? (
              <Film className="w-3 h-3" />
            ) : (
              <ImageIcon className="w-3 h-3" />
            )}
            {isVideo ? "Video" : "Image"}
          </span>
        </div>

        {/* Admin delete */}
        {isAdmin && (
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="sm"
              variant="destructive"
              className="h-7 px-2 text-xs"
              onClick={() => onDelete(post.id)}
              disabled={isDeleting}
              data-ocid={`media.delete_button.${index + 1}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-1.5">
        <h3 className="font-display font-semibold text-foreground text-sm leading-snug line-clamp-2">
          {post.title}
        </h3>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-muted-foreground text-xs min-w-0">
            <User className="w-3 h-3 shrink-0" />
            <span className="truncate">{post.uploader || "Anonymous"}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground text-xs shrink-0">
            <Clock className="w-3 h-3" />
            <span>{timeAgo(post.timestamp)}</span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
