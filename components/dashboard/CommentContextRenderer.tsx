import { motion } from "framer-motion";
import React from "react";
import Image from 'next/image';
import { MarkdownRenderer } from "../markdown-renderer";
import { RiEyeCloseLine } from "react-icons/ri";

const CommentContextRenderer = ({ comment, openImageModal }: { comment: any, openImageModal: any }) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isSpoilerRevealed, setIsSpoilerRevealed] = React.useState(false);

  return (
    <motion.div
      id={`comment-${comment.id}`}
      key={`context-comment-${comment.id}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className={`group border-b border-border pb-4 last:border-0 ${
        comment.isHighlighted ? "bg-yellow-100/20 border-yellow-400/60 rounded-lg p-2" : ""
      }`}
    >
      <div className="flex gap-2 sm:gap-3">
        <div className="flex-1 min-w-0">
          <div className="relative mb-1">
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-foreground-hover flex items-center justify-center">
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
                    <span className="text-primary/80 font-semibold text-sm sm:text-base">??</span>
                  )}
                </div>
              </div>

              {/* Username + Timestamp */}
              <div className="flex-1 min-w-0">
                <span className="font-semibold text-text-primary text-sm sm:text-base flex items-center flex-wrap">
                  <span>{comment.author?.user_display_name || "Anonymous"}</span>
                </span>
                <div className="flex items-center flex-wrap gap-x-1.5 sm:gap-x-2 text-xs sm:text-sm text-text-secondary mt-0.5">
                  <span>{comment.timestamp}</span>
                </div>
              </div>
            </div>

            {/* Collapse Button */}
            <button
              className="absolute top-0 right-0 text-text-secondary/70 hover:text-text-secondary rounded p-0.5 hover:bg-foreground-hover"
              onClick={() => setIsCollapsed(!isCollapsed)}
              title={isCollapsed ? "Expand" : "Collapse"}
            >
              {isCollapsed ? (
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </button>
          </div>

          {/* Collapsible Content */}
          <motion.div
            initial={false}
            animate={{
              height: isCollapsed ? 0 : "auto",
              opacity: isCollapsed ? 0 : 1,
            }}
            className="overflow-hidden w-full max-w-full pb-1"
          >
            <div className="pl-10 sm:pl-13" style={{ isolation: "isolate" }}>
              {/* Comment Content */}
              {comment.content ? (
                <MarkdownRenderer content={comment.content} />
              ) : (
                <div className="text-red-400 italic pb-2">
                  This comment has been deleted.
                </div>
              )}

              {/* Attachment */}
              {comment.attachment && (
                <div className="mt-4 pb-2 relative max-w-full max-h-64 inline-block overflow-hidden rounded-lg">
                  {comment.attachment_is_spoiler && !isSpoilerRevealed && (
                    <motion.div
                      initial={{ opacity: 1 }}
                      animate={{ opacity: isSpoilerRevealed ? 0 : 1 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0 rounded-lg shadow-md bg-black/70 backdrop-blur-md flex items-center justify-center cursor-pointer z-10"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsSpoilerRevealed(true);
                      }}
                    >
                      <div className="text-center p-4 flex flex-col items-center">
                        <RiEyeCloseLine className="text-white w-8 h-8 mb-2" />
                        <span className="text-white font-semibold text-lg sm:text-xl block">
                          Spoiler
                        </span>
                        <span className="text-gray-300 text-sm sm:text-base mt-1 block">
                          Click to reveal
                        </span>
                      </div>
                    </motion.div>
                  )}
                  <Image
                    src={comment.attachment}
                    alt="Attachment"
                    width={256}
                    height={256}
                    loading="lazy"
                    unoptimized
                    className={`block max-w-full max-h-64 rounded-lg shadow-md transition-filter duration-300 ${
                      comment.attachment_is_spoiler && !isSpoilerRevealed
                        ? "blur-sm scale-105"
                        : "blur-0 scale-100"
                    } ${
                      !comment.attachment_is_spoiler || isSpoilerRevealed
                        ? "cursor-pointer"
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
              )}
            </div>

            {/* Nested Replies */}
            {comment.children && comment.children.length > 0 && (
              <div className="pl-7.5 sm:pl-11 border-l border-border/40 ml-3 mt-3">
                {comment.children.map((child: any) => (
                  <CommentContextRenderer key={child.id} comment={child} openImageModal={openImageModal} />
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default CommentContextRenderer;