import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { MarkdownRenderer } from "./markdown-renderer";
import { RiEyeCloseLine } from "react-icons/ri";
import Image from "next/image";

interface CommentType {
    id: string,
    content: string | null,
    commented_time: string,
    relevance: string | number,
    parent_comment_id: string | number | null,
    nested_level: string | number,
    replying_to: {
      user_name: string | undefined,
      user_display_name: string | null | undefined,
    } | null,
    attachment: string | null,
    attachment_is_spoiler: boolean,
    is_edited: boolean,
    is_deleted: boolean,
    commentSection: {
      id: string,
      title: string,
    } | null,
    timestamp?: string | null,
}

interface UserDataType {
    user_bio?: string | null;
    user_name: string;
    user_id: string;
    user_pfp?: string | null;
    user_display_name: string;
    registered_at?: string;
    frequent_communities?: string[] | null;
}

const CommentCard = ({ comment, userData, openImageModal, isNotificationReply = false }: { comment: CommentType, userData: UserDataType, openImageModal: (imageUrl: string) => void; isNotificationReply?: boolean }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isSpoilerRevealed, setIsSpoilerRevealed] = useState(false);
    const [isTouchDevice, setIsTouchDevice] = useState(false);
    const [timestamp, setTimestamp] = useState<string>("Just now");

    useEffect(() => {
        const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        setIsTouchDevice(touch);
      }, []);
  
    useEffect(() => {
        function formatTimestamp(isoTimestamp: string) {
            let commentDate: Date;
            // Check if it's a number (unix timestamp) or a string (ISO)
            if (/^\d+$/.test(isoTimestamp)) {
              // Assume unix timestamp in seconds or milliseconds
              const num = Number(isoTimestamp);
              // If it's 13 digits, it's ms; if 10, it's s
              commentDate = new Date(num > 1e12 ? num : num * 1000);
            } else {
              commentDate = new Date(isoTimestamp);
            }
            const now: Date = new Date();
            const diffInSeconds: number = Math.floor((now.getTime() - commentDate.getTime()) / 1000);

            if (diffInSeconds < 60) {
              return "Just now";
            } else if (diffInSeconds < 3600) {
              const minutes = Math.floor(diffInSeconds / 60);
              return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
            } else if (diffInSeconds < 86400) {
              const hours = Math.floor(diffInSeconds / 3600);
              return `${hours} hour${hours > 1 ? 's' : ''} ago`;
            } else if (diffInSeconds < 604800) {
              const days = Math.floor(diffInSeconds / 86400);
              return `${days} day${days > 1 ? 's' : ''} ago`;
            } else if (diffInSeconds < 2592000) {
              const weeks = Math.floor(diffInSeconds / 604800);
              return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
            } else if (diffInSeconds < 31536000) {
              const months = Math.floor(diffInSeconds / 2592000);
              return `${months} month${months > 1 ? 's' : ''} ago`;
            } else {
              const years = Math.floor(diffInSeconds / 31536000);
              return `${years} year${years > 1 ? 's' : ''} ago`;
            }
        }
        const formattedTime = formatTimestamp(comment.commented_time);
        setTimestamp(formattedTime);
    }, [comment.commented_time]); // Ensure comment.commented_time is in dependency array

    return (
        <>
        <motion.div
            id={comment.id}
            key="normal-comment"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className={`group border-border pb-4 last:border-0`}
        >
        <div className="flex gap-2 sm:gap-3">
          {/* This div seems to be the intended structure for avatar on left, content on right */}
          {/* The avatar is actually rendered inside the next block, let's keep that structure as it works with existing indents */}
          <div className="flex-1 min-w-0">
            <div className="relative mb-1"> {/* Use relative for positioning the button */}
              <div className="flex items-center gap-2 sm:gap-3"> {/* Flex for Avatar + Text Block */}
                {/* Avatar */}
                <div
                    className="relative flex-shrink-0"
                    style={{ cursor: isTouchDevice ? 'pointer' : 'default' }}
                >
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-foreground-hover flex items-center justify-center">
                    {userData.user_pfp ? (
                        <Image
                            src={userData.user_pfp}
                            alt="User Profile"
                            width={40}
                            height={40}
                            className="w-full h-full rounded-full object-cover"
                        />
                    ) : (
                        <span className="text-primary/80 font-semibold text-sm sm:text-base">??</span>
                    )}
                </div>
            </div>
                {/* Username and Timestamp/Edited Block */}
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-text-primary text-sm sm:text-base flex items-center flex-wrap">
                      <span>{userData.user_display_name || "Anonymous"}</span>
                    </span>
                  <div className="flex items-center flex-wrap gap-x-2 text-xs sm:text-sm text-text-secondary mt-0.5"> {/* Use flex-wrap and gap-x for better spacing */}
                    <span>
                      {timestamp}
                    </span>
                    {comment.is_edited ? (
                      <div className="flex items-center">
                        <span className="text-text-secondary/70">•</span>
                        <span className="ml-1">
                          Edited
                        </span>
                      </div>
                    ) : null}
                    {comment.replying_to && Object.keys(comment.replying_to).length > 0 && (
                        <div className="items-center gap-1 min-[550px]:flex hidden"> {/* This block is conditionally displayed */}
                        <span className="text-text-secondary/70">•</span> {/* Add dot separator */}
                        <span className="text-text-secondary/80 mr-0.5"> {/* Adjusted spacing */}
                            replying to
                        </span>
                        <a href={`/user/${comment.replying_to.user_name}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline cursor-pointer"> {/* Font size will inherit from parent (text-xs sm:text-sm) */}
                            @{comment.replying_to.user_display_name || 'Anonymous'}
                        </a>
                        </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Collapse Button (Positioned absolutely relative to the outer header block) */}
              <button
                className="absolute top-0 right-0 text-text-secondary/70 hover:text-text-secondary rounded p-0.5 hover:bg-foreground-hover"
                onClick={() => setIsCollapsed(!isCollapsed)}
                title={isCollapsed ? "Expand" : "Collapse"}
              >
                {isCollapsed ? (
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            </div> {/* End Header Block */}

            <motion.div
              initial={false}
              animate={{
                height: isCollapsed ? 0 : "auto",
                opacity: isCollapsed ? 0 : 1,
              }}
              className="overflow-hidden w-full max-w-full"
            >
                  <div className={`pl-10 sm:pl-12 ${Number(comment.nested_level) > 0 ? 'sm:pl-13' : ''} pt-2`}> {/* Added pt-2 for spacing from header */}
                  {comment.content ? (
                      <MarkdownRenderer content={comment.content} />
                    ) : comment.is_deleted && comment.is_deleted === true ? (
                      <div className="text-red-400 italic pb-2">
                        This comment has been deleted.
                      </div>
                    ) : null}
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
                        style={{ pointerEvents: isSpoilerRevealed ? 'none' : 'auto' }}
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
                      width={400}
                      height={256}
                      className={`block max-w-full max-h-64 rounded-lg shadow-md transition-filter duration-300 ${
                        comment.attachment_is_spoiler && !isSpoilerRevealed ? 'blur-sm scale-105' : 'blur-0 scale-100'
                      } ${
                        !comment.attachment_is_spoiler || isSpoilerRevealed ? 'cursor-pointer' : ''
                      }`}
                      style={{
                        objectFit: "contain",
                      }}
                      onClick={() => {
                        if (comment.attachment && (!comment.attachment_is_spoiler || isSpoilerRevealed)) {
                          openImageModal(comment.attachment);
                        }
                      }}
                    />
                  </div>
                  )}
                  </div>
              <div className={`pl-8 ${isNotificationReply ? 'sm:pl-10' : 'sm:pl-12'} ${Number(comment.nested_level) > 0 ? 'sm:pl-11' : ''}`}> {/* This div correctly indents the actions row */}
              <div className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm mt-2"> {/* Added mt-2 for spacing from content/image */}
              <div className="flex items-center gap-0">
                  <button
                    className={`p-1 rounded text-text-secondary/60 opacity-50 cursor-not-allowed`} // Adjusted padding slightly for consistency if needed, original p-1r might be a typo
                    aria-label="Upvote"
                    disabled // Add disabled attribute
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 4l8 8h-6v8h-4v-8H4l8-8z" />
                    </svg>
                  </button>
                  <span
                    className={`font-medium text-sm w-5 text-center`}
                  >
                    {comment.relevance}
                  </span>
                  <button
                    className={`p-1 rounded text-text-secondary/60 opacity-50 cursor-not-allowed`}
                    aria-label="Downvote"
                    disabled // Add disabled attribute
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 20l-8-8h6V4h4v8h6l-8 8z" />
                    </svg>
                  </button>
                </div>
                </div>
              </div>
            </motion.div>
          </div>
          
        </div>
      </motion.div>
      </>
    );
  };


export default CommentCard;