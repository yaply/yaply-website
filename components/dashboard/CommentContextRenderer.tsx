import { motion, AnimatePresence } from "framer-motion";
import React from "react";
import Image from 'next/image';
import { MarkdownRenderer } from "../markdown-renderer";
import { RiEyeCloseLine } from "react-icons/ri";
import { Reply, ChevronDown, MessageSquare, User } from 'lucide-react';

interface CommentAuthor {
  user_id: string;
  user_name: string;
  user_pfp?: string | null;
  user_display_name?: string | null;
}

interface FormattedComment {
  id: number;
  content: string | null;
  attachment: string | null;
  attachment_is_spoiler: boolean;
  timestamp?: string;
  isHighlighted?: boolean;
  author: CommentAuthor | null;
  replying_to: CommentAuthor | null;
  children: FormattedComment[];
}

interface CommentContextRendererProps {
  comment: FormattedComment;
  openImageModal: (imageUrl: string) => void;
  depth?: number;
}

const CommentContextRenderer: React.FC<CommentContextRendererProps> = ({ 
  comment, 
  openImageModal,
  depth = 0 
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isSpoilerRevealed, setIsSpoilerRevealed] = React.useState(false);
  
  // Helper function to truncate text longer than max length
  const truncateText = (text: string | undefined | null, maxLength: number = 20): string => {
    if (!text) return "Anonymous";
    return text.length <= maxLength ? text : `${text.substring(0, maxLength)}...`;
  };

  return (
    <>
      <motion.div
        id={`comment-${comment.id}`}
        key={`context-comment-${comment.id}`}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className={`
          relative rounded-md border transition-all duration-200
          ${comment.isHighlighted 
            ? "border-yellow-400/60 dark:border-yellow-600/60 bg-yellow-50/50 dark:bg-yellow-950/20 shadow-sm" 
            : "border-border/40 bg-card/30 hover:border-border/60"
          }
        `}
      >
        {/* Highlighted indicator bar */}
        {comment.isHighlighted && (
          <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-yellow-400 to-yellow-600 dark:from-yellow-600 dark:to-yellow-800 rounded-l-md" />
        )}

        <div className="p-2 sm:p-3">
          {/* Header Section */}
          <div className="flex items-start gap-2 mb-2">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="relative w-7 h-7 sm:w-8 sm:h-8">
                {comment.author?.user_pfp ? (
                  <Image
                    src={comment.author.user_pfp}
                    alt="User Profile"
                    width={40}
                    height={40}
                    loading="lazy"
                    className="w-full h-full rounded-full object-cover ring-2 ring-border/20"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center ring-1 ring-border/20">
                    <User className="w-4 h-4 text-primary/60" />
                  </div>
                )}
              </div>
            </div>

            {/* User Info & Actions */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  {/* Display Name */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span 
                      className="font-semibold text-xs sm:text-sm text-foreground truncate"
                      title={comment.author?.user_display_name || "Anonymous"}
                    >
                      {truncateText(comment.author?.user_display_name, 25)}
                    </span>
                    {comment.isHighlighted && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-400 whitespace-nowrap">
                        Selected
                      </span>
                    )}
                  </div>
                  
                  {/* Username & Timestamp */}
                  <div className="flex items-center flex-wrap gap-1 mt-0.5 text-[11px] text-muted-foreground">
                    {comment.author?.user_name && (
                      <>
                        <span title={`@${comment.author.user_name}`} className="truncate max-w-[120px]">
                          @{comment.author.user_name}
                        </span>
                        <span>•</span>
                      </>
                    )}
                    <time className="whitespace-nowrap">{comment.timestamp}</time>
                  </div>

                  {/* Replying To */}
                  {comment.replying_to && (
                    <div className="flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-muted/50 w-fit">
                      <Reply className="h-2.5 w-2.5 text-muted-foreground" />
                      <span className="text-[10px] text-muted-foreground">
                        Replying to{" "}
                        <span 
                          className="font-medium text-foreground/80"
                          title={`@${comment.replying_to.user_display_name || comment.replying_to.user_name}`}
                        >
                          {truncateText(comment.replying_to.user_display_name || comment.replying_to.user_name, 15)}
                        </span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Collapse Button & Reply Count */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  {comment.children && comment.children.length > 0 && (
                    <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-medium">
                      <MessageSquare className="h-2.5 w-2.5" />
                      <span>{comment.children.length}</span>
                    </span>
                  )}
                  <button
                    className="inline-flex items-center justify-center rounded p-1 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    title={isCollapsed ? "Expand comment" : "Collapse comment"}
                    aria-label={isCollapsed ? "Expand comment" : "Collapse comment"}
                  >
                    <ChevronDown 
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isCollapsed ? "rotate-0" : "rotate-180"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Collapsible Content */}
          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div>
                  {/* Comment Content */}
                  <div className="rounded-md bg-muted/30 p-2.5 sm:p-3 mb-2 text-xs sm:text-sm leading-relaxed">
                    {comment.content ? (
                      <MarkdownRenderer content={comment.content} />
                    ) : (
                      <div className="text-destructive/80 italic flex items-center gap-2">
                        <span className="text-sm">🗑️</span>
                        <span>This comment has been deleted.</span>
                      </div>
                    )}
                  </div>

                  {/* Attachment */}
                  {comment.attachment && (
                    <div className="relative rounded-lg overflow-hidden bg-muted/30 mb-2">
                      {comment.attachment_is_spoiler && !isSpoilerRevealed && (
                        <motion.div
                          initial={{ opacity: 1 }}
                          animate={{ opacity: isSpoilerRevealed ? 0 : 1 }}
                          transition={{ duration: 0.3 }}
                          className="absolute inset-0 rounded-lg bg-black/80 backdrop-blur-md flex items-center justify-center cursor-pointer z-10"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsSpoilerRevealed(true);
                          }}
                        >
                          <div className="text-center p-3 flex flex-col items-center gap-1.5">
                            <RiEyeCloseLine className="text-white w-6 h-6" />
                            <div>
                              <p className="text-white font-semibold text-sm">
                                Spoiler Hidden
                              </p>
                              <p className="text-gray-300 text-xs mt-0.5">
                                Click to reveal
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                      <Image
                        src={comment.attachment}
                        alt="Comment attachment"
                        width={600}
                        height={400}
                        loading="lazy"
                        unoptimized
                        className={`
                          w-full h-auto max-h-[200px] sm:max-h-[300px] object-contain rounded-lg
                          transition-all duration-300
                          ${comment.attachment_is_spoiler && !isSpoilerRevealed
                            ? "blur-lg scale-105"
                            : "blur-0 scale-100"
                          }
                          ${!comment.attachment_is_spoiler || isSpoilerRevealed
                            ? "cursor-pointer hover:opacity-90"
                            : ""
                          }
                        `}
                        onClick={() => {
                          if (
                            comment.attachment &&
                            (!comment.attachment_is_spoiler || isSpoilerRevealed)
                          ) {
                            openImageModal(comment.attachment);
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Nested Replies - OUTSIDE the card */}
      {!isCollapsed && comment.children && comment.children.length > 0 && (
        <div className={`mt-2 relative ${depth < 4 ? 'ml-3 sm:ml-4' : ''}`}>
          {/* Visual connection line - only show if we're still indenting */}
          {depth < 4 && (
            <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/30 via-primary/20 to-transparent rounded-full" />
          )}
          
          <div className={depth < 4 ? 'pl-3 sm:pl-4' : ''}>
            <div className="mb-2 flex items-center gap-1.5 text-[10px] sm:text-xs font-medium text-muted-foreground">
              <Reply className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>
                {comment.children.length} {comment.children.length === 1 ? "reply" : "replies"} to {truncateText(comment.author?.user_display_name, 15)}
              </span>
              {depth >= 4 && (
                <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                  Max depth
                </span>
              )}
            </div>
            <div className="space-y-2">
              {comment.children.map((child, index) => (
                <div key={child.id} className="relative">
                  {/* Connecting branch for each reply - only show if we're still indenting */}
                  {depth < 4 && (
                    <div className="absolute left-[-12px] sm:left-[-16px] top-4 w-2 sm:w-3 h-0.5 bg-primary/20 rounded-full" />
                  )}
                  <CommentContextRenderer 
                    comment={child} 
                    openImageModal={openImageModal} 
                    depth={depth + 1} 
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CommentContextRenderer;