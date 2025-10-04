"use client";

import React, { use, useEffect, useState, useCallback, Suspense } from 'react';
import Image from 'next/image';
import { Header } from '@/components/Header';
import { Copy, Check, Pencil, Settings, ExternalLink, ChevronDown, User, Calendar, MessageSquare } from "lucide-react";
import { ImageModal } from '@/components/image-modal';
import CommentCard from '@/components/comment-card';

// --- TYPE DEFINITIONS --- //

interface UserInfo {
  user_bio: string | null;
  user_name: string;
  user_id: string;
  user_pfp?: string | null;
  user_display_name: string;
  registered_at: string;
  frequent_communities?: string[] | null;
}

interface CommentData {
  id: string;
  content: string;
  commented_time: string;
  relevance: string | number;
  parent_comment_id: string | number;
  nested_level: string | number;
  replying_to: {
    user_name: string;
    user_display_name: string;
  };
  attachment: string | null;
  attachment_is_spoiler: boolean;
  is_edited: boolean;
  is_deleted: boolean;
  commentSection: {
    id: string;
    title: string;
  };
  timestamp: string | null;
}

interface UserProfileData {
  userInfo: UserInfo;
  latestComments: CommentData[];
}

interface LoggedInUserProfile {
  userId: string;
  userName: string | null;
  userDisplayName: string | null;
  userPfp: string | null;
}

// --- HELPER & UTILITY FUNCTIONS --- //

const getAvatarSrc = (userPfp: string | null | undefined, userName: string | undefined): string => {
  if (userPfp) return userPfp;
  const initials = userName ? userName.charAt(0).toUpperCase() : "?";
  return `https://ui-avatars.com/api/?name=${initials}&background=6366f1&color=fff&size=160`;
};

const truncateString = (str: string | null | undefined, num: number): string => {
  if (!str) return "";
  return str.length <= num ? str : `${str.slice(0, num)}...`;
};

const convertToRelativeTime = (timestamp: string): string => {
  if (!timestamp) return 'Not available';
  const date = new Date(Number(timestamp.length === 13 ? timestamp : parseInt(timestamp, 10) * 1000));
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  const intervals: { [key: string]: number } = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (const [unit, seconds] of Object.entries(intervals)) {
    const count = Math.floor(diffInSeconds / seconds);
    if (count >= 1) {
      return `${count} ${unit}${count > 1 ? 's' : ''} ago`;
    }
  }
  return "just now";
};


// --- SUB-COMPONENTS --- //

const UserProfileSidebar: React.FC<{
  userProfile: UserProfileData;
  loggedInUserProfile: LoggedInUserProfile | null;
}> = ({ userProfile, loggedInUserProfile }) => {
  const { userInfo } = userProfile;
  const [isCommunitiesExpanded, setIsCommunitiesExpanded] = useState(true);
  const [copiedUsername, setCopiedUsername] = useState(false);

  const handleCopyUsername = useCallback(async () => {
    if (userInfo.user_name) {
      try {
        await navigator.clipboard.writeText(userInfo.user_name);
        setCopiedUsername(true);
        setTimeout(() => setCopiedUsername(false), 2000);
      } catch (err) {
        console.error("Failed to copy username:", err);
      }
    }
  }, [userInfo.user_name]);
  
  const isOwnProfile = userInfo.user_id === loggedInUserProfile?.userId;

  return (
    <aside className="w-full md:w-1/3 lg:w-1/4 flex-shrink-0">
      <div className="bg-card p-5 rounded-xl shadow-md border border-border sticky top-24">
        {/* Avatar */}
        <div className="relative -mt-20">
          <Image
            src={getAvatarSrc(userInfo.user_pfp, userInfo.user_name)}
            alt={`${userInfo.user_display_name}&apos;s profile`}
            width={128}
            height={128}
            className="w-32 h-32 rounded-full object-cover border-4 border-card mx-auto shadow-lg"
          />
        </div>

        {/* User Info */}
        <div className="text-center mt-4">
          <h1 className="text-2xl font-bold text-foreground break-words">
            {truncateString(userInfo.user_display_name, 20)}
          </h1>
          <div className="flex items-center justify-center gap-1.5 mt-1 text-muted-foreground">
            <span>@{truncateString(userInfo.user_name, 18)}</span>
            <button onClick={handleCopyUsername} aria-label="Copy username" className="transition-transform duration-150 hover:scale-110">
              {copiedUsername ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>
        
        {/* Edit/Settings Buttons */}
        {isOwnProfile && (
          <div className="mt-4 flex justify-center items-center gap-2">
            <button
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-muted text-muted-foreground hover:bg-muted/80 rounded-md transition-colors"
              aria-label="Edit profile"
              onClick={() => window.location.href = '/settings'}
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
            <button className="p-2 text-muted-foreground hover:bg-muted rounded-md transition-colors" aria-label="Profile settings">
              <Settings className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Bio */}
        <p className={`mt-6 text-sm text-center ${!userInfo.user_bio || userInfo.user_bio === "This user hasn't set a bio yet." ? 'text-muted-foreground italic' : 'text-foreground/90'}`}>
          {userInfo.user_bio || "This user hasn't set a bio yet."}
        </p>

        {/* Joined Date */}
        <div className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground flex items-center justify-center gap-2">
          <Calendar className="h-4 w-4" />
          <span>Joined {userInfo.registered_at}</span>
        </div>
      </div>
      
      {/* Frequented Communities */}
      {(userInfo.frequent_communities && userInfo.frequent_communities.length > 0) && (
        <div className="bg-card p-5 rounded-xl shadow-md border border-border mt-6">
          <button
            onClick={() => setIsCommunitiesExpanded(!isCommunitiesExpanded)}
            className="w-full flex justify-between items-center font-semibold text-foreground text-left"
            aria-expanded={isCommunitiesExpanded}
          >
            Frequented Communities
            <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${isCommunitiesExpanded ? 'rotate-180' : ''}`} />
          </button>
          <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isCommunitiesExpanded ? 'max-h-96 mt-4' : 'max-h-0'}`}>
            <div className="flex flex-col gap-2">
              {userInfo.frequent_communities.map((community) => (
                <a key={community} href={`/community/${community.toLowerCase().replace(/\s+/g, '-')}`} className="group flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors">
                  <div className="w-7 h-7 bg-muted group-hover:bg-background rounded-full flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {community.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-foreground/90">{community}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

const RecentActivity: React.FC<{
    loading: boolean;
    comments: CommentData[];
    userInfo: UserInfo;
    openImageModal: (url: string) => void;
}> = ({ loading, comments, userInfo, openImageModal }) => {
    // Skeleton Loader for comments
    const CommentSkeleton = () => (
      <div className="bg-card border border-border rounded-xl p-4 animate-pulse">
        <div className="h-8 w-3/4 bg-muted rounded-md mb-4"></div>
        <div className="flex gap-4">
            <div className="w-10 h-10 bg-muted rounded-full flex-shrink-0"></div>
            <div className="flex-grow space-y-2">
                <div className="h-4 w-1/3 bg-muted rounded"></div>
                <div className="h-3 w-full bg-muted rounded"></div>
                <div className="h-3 w-5/6 bg-muted rounded"></div>
            </div>
        </div>
      </div>
    );
  
    return (
      <div className="w-full md:w-2/3 lg:w-3/4">
        <div className="bg-card p-5 rounded-xl shadow-md border border-border">
          <h2 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-muted-foreground" />
            Recent Activity
          </h2>
  
          <div className="space-y-6">
            {loading ? (
              Array(5).fill(0).map((_, index) => <CommentSkeleton key={index} />)
            ) : comments.length > 0 ? (
              comments.map((comment) => (
                <div key={comment.id} className="bg-background border border-border rounded-xl shadow-sm hover:border-primary/20 transition-colors duration-200">
                  <a
                    href={`${comment.commentSection.id.split("$$$<<<>>>...")[1]}#yaply-comment-id=${comment.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block p-3 bg-muted/50 rounded-t-xl border-b border-border text-sm hover:bg-muted transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-muted-foreground truncate">
                        Commented on: <span className="font-semibold text-foreground group-hover:underline">{comment.commentSection.title}</span>
                      </p>
                      <ExternalLink className="h-4 w-4 ml-2 shrink-0 text-muted-foreground" />
                    </div>
                  </a>
                  <div className="p-4">
                    <CommentCard comment={comment} userData={userInfo} openImageModal={openImageModal} />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16">
                 <User className="h-12 w-12 mx-auto text-muted-foreground/50" />
                 <p className="mt-4 text-muted-foreground">This user hasn&apos;t posted any comments yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
};

// --- MAIN PAGE COMPONENT --- //

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [loggedInUserProfile, setLoggedInUserProfile] = useState<LoggedInUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalImage, setModalImage] = useState<string | null>(null);

  const { username } = use(params);
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!username) {
        setLoading(false);
        setError("Username not provided.");
        return;
      }
      
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${BACKEND_URL}/api/user/info`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("User not found.");
          }
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `An error occurred: ${response.statusText}`);
        }

        const data = await response.json();
        const profileData: UserProfileData = {
          userInfo: {
            ...data.userInfo,
            user_bio: data.userInfo.user_bio || "This user hasn't set a bio yet.",
            user_display_name: data.userInfo.user_display_name || data.userInfo.user_name,
            registered_at: convertToRelativeTime(data.userInfo.registered_at),
          },
          latestComments: data.latestComments || [],
        };

        setUserProfile(profileData);
        document.title = `${profileData.userInfo.user_display_name}'s Profile | Yaply`;

      } catch (err: unknown) {
        console.error("Error fetching user profile:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch profile.");
        setUserProfile(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [username, BACKEND_URL]);

  const openImageModal = (imageUrl: string) => setModalImage(imageUrl);
  const closeImageModal = () => setModalImage(null);
  
  const PageLoader = () => (
    <div className="flex flex-col min-h-screen items-center justify-center">
      <p>Loading profile...</p>
    </div>
  );

  const PageError = () => (
    <div className="flex flex-col min-h-screen items-center justify-center text-center px-4">
      <p className="text-destructive font-semibold">{error}</p>
    </div>
  );

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <Header setUserDataOutside={setLoggedInUserProfile} />
      </Suspense>
      <div className="bg-background text-foreground min-h-screen">
        {loading && !userProfile ? (
          <PageLoader />
        ) : error ? (
          <PageError />
        ) : userProfile ? (
          <>
            {/* Profile Banner */}
            <div
              className="h-[25vh] md:h-[30vh] bg-cover bg-center bg-muted"
              style={{ backgroundImage: `url('https://via.placeholder.com/1500x400?text=Profile+Banner')` }}
              aria-label="User profile banner"
            ></div>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
              <div className="flex flex-col md:flex-row gap-6 lg:gap-8 -mt-24">
                <UserProfileSidebar userProfile={userProfile} loggedInUserProfile={loggedInUserProfile} />
                <RecentActivity 
                    loading={loading} 
                    comments={userProfile.latestComments} 
                    userInfo={userProfile.userInfo}
                    openImageModal={openImageModal}
                />
              </div>
            </main>
          </>
        ) : null}
      </div>
      <ImageModal imageUrl={modalImage} onClose={closeImageModal} />
    </>
  );
}