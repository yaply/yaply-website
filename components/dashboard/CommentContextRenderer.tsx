import { motion } from "framer-motion";
import React from "react";
import Image from 'next/image';
import { MarkdownRenderer } from "../markdown-renderer";
import { RiEyeCloseLine } from "react-icons/ri";
import { Reply, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';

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
  
  // Calculate background color based on depth for better visual hierarchy
  const getBgColor = () => {
    if (comment.isHighlighted) return "bg-yellow-100/30 dark:bg-yellow-900/20";
    if (depth === 0) return "bg-background";
    return depth % 2 === 0 
      ? "bg-muted/30 dark:bg-muted/10" 
      : "bg-background";
  };

  return (
    <motion.div
      id={`comment-${comment.id}`}
      key={`context-comment-${comment.id}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={`group rounded-md ${getBgColor()} ${
        comment.isHighlighted 
          ? "border-l-4 border-yellow-400 dark:border-yellow-600" 
          : "border border-border/50"
      }`}
    >
      <div className="p-3">
        <div className="w-full">
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 mb-2">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-muted flex items-center justify-center">
                  {comment.author?.user_pfp ? (
                    <Image
                      src={comment.author.user_pfp}
                      alt="User Profile"
                      width={40}
                      height={40}
                      loading="lazy"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-primary/80 font-medium text-xs sm:text-sm">
                      {comment.author?.user_display_name?.charAt(0).toUpperCase() || "?"}
                    </span>
                  )}
                </div>
              </div>

              {/* Username + Timestamp */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1 mb-0.5">
                  <span className="font-medium text-sm" title={comment.author?.user_display_name || "Anonymous"}>
                    {truncateText(comment.author?.user_display_name, 20)}
                  </span>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
                </div>
                
                <div className="flex items-center flex-wrap gap-2">
                  {comment.author?.user_name && (
                    <span className="text-xs text-muted-foreground" title={`@${comment.author.user_name}`}>
                      @{truncateText(comment.author.user_name, 15)}
                    </span>
                  )}
                  
                  {comment.replying_to && (
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Reply className="h-3 w-3 mr-1" />
                      <span title={`@${comment.replying_to.user_display_name || comment.replying_to.user_name}`}>
                        @{truncateText(comment.replying_to.user_display_name || comment.replying_to.user_name, 15)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                {/* Collapse Button */}
                <button
                  className="text-muted-foreground/70 hover:text-foreground rounded p-1 hover:bg-muted"
                  onClick={() => setIsCollapsed(!isCollapsed)}
                  title={isCollapsed ? "Expand" : "Collapse"}
                >
                  {isCollapsed ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronUp className="h-4 w-4" />
                  )}
                </button>
                
                {/* Comment child count badge */}
                {comment.children && comment.children.length > 0 && (
                  <span className="text-xs bg-muted px-1.5 py-0.5 rounded flex items-center gap-1 text-muted-foreground">
                    <MessageSquare className="h-3 w-3" />
                    {comment.children.length}
                  </span>
                )}
              </div>
            </div>

            {/* Collapsible Content */}
            <motion.div
              initial={false}
              animate={{
                height: isCollapsed ? 0 : "auto",
                opacity: isCollapsed ? 0 : 1
              }}
              transition={{
                duration: 0.2,
                ease: "easeInOut"
              }}
              className="overflow-hidden w-full max-w-full"
            >
              <div className="mt-1 pl-0" style={{ isolation: "isolate" }}>
                {/* Comment Content */}
                <div className="p-2 sm:p-3 bg-muted/20 rounded mb-2 text-sm">
                  {comment.content ? (
                    <MarkdownRenderer content={comment.content} />
                  ) : (
                    <div className="text-red-400 italic">
                      This comment has been deleted.
                    </div>
                  )}
                </div>

                {/* Attachment */}
                {comment.attachment && (
                  <div className="mt-2 relative max-w-full overflow-hidden rounded">
                    {comment.attachment_is_spoiler && !isSpoilerRevealed && (
                      <motion.div
                        initial={{ opacity: 1 }}
                        animate={{ opacity: isSpoilerRevealed ? 0 : 1 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 rounded shadow-sm bg-black/70 backdrop-blur-sm flex items-center justify-center cursor-pointer z-10"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsSpoilerRevealed(true);
                        }}
                      >
                        <div className="text-center p-2 sm:p-3 flex flex-col items-center">
                          <RiEyeCloseLine className="text-white w-5 h-5 mb-1" />
                          <span className="text-white font-medium text-sm sm:text-base">
                            Spoiler
                          </span>
                          <span className="text-gray-300 text-xs mt-0.5">
                            Tap to reveal
                          </span>
                        </div>
                      </motion.div>
                    )}
                    <div className="bg-muted/30 rounded">
                      <Image
                        src={comment.attachment}
                        alt="Attachment"
                        width={300}
                        height={200}
                        loading="lazy"
                        unoptimized
                        className={`w-full h-auto max-h-[200px] rounded transition-all duration-300 ${
                          comment.attachment_is_spoiler && !isSpoilerRevealed
                            ? "blur-sm scale-105"
                            : "blur-0 scale-100"
                        } ${
                          !comment.attachment_is_spoiler || isSpoilerRevealed
                            ? "cursor-pointer hover:opacity-90"
                            : ""
                        }`}
                        style={{ objectFit: "contain" }}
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
                  </div>
                )}
              </div>

              {/* Nested Replies */}
              {comment.children && comment.children.length > 0 && (
                <div className="mt-4 border-l-2 border-border/30 pl-2 sm:pl-4">
                  {!isCollapsed && (
                    <div className="mb-2 text-xs text-muted-foreground flex items-center gap-1 pl-2">
                      <MessageSquare className="h-3 w-3" />
                      <span>
                        {comment.children.length} {comment.children.length === 1 ? "reply" : "replies"}
                      </span>
                    </div>
                  )}
                  <div className="space-y-3">
                    {comment.children.map((child) => (
                      <CommentContextRenderer 
                        key={child.id} 
                        comment={child} 
                        openImageModal={openImageModal} 
                        depth={depth + 1} 
                      />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CommentContextRenderer;