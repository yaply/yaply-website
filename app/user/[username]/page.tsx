"use client"; 

import React, { use, useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { Copy, Check, Pencil, Settings, ExternalLink } from "lucide-react";
import { ImageModal } from '@/components/image-modal';
import CommentCard from '@/components/comment-card';


interface UserProfileData {
  userInfo: {
    user_bio: string | null;
    user_name: string;
    user_id: string;
    user_pfp?: string | null;
    user_display_name: string;
    registered_at: string;
    frequent_communities?: string[] | null;
  },
  latestComments: {
    id: string,
    content: string,
    commented_time: string,
    relevance: string | number,
    parent_comment_id: string | number,
    nested_level: string | number,
    replying_to: {
      user_name: string,
      user_display_name: string,
    },
    attachment: string | null,
    attachment_is_spoiler: boolean,
    is_edited: boolean,
    is_deleted: boolean,
    commentSection: {
      id: string,
      title: string,
    },
    timestamp: string | null,
  }[]
}

interface LoggedInUserProfile {
  userId: string;
  userName: string | null; 
  userDisplayName: string | null; 
  userPfp: string | null;
}

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [loggedInUserProfile, setLoggedInUserProfile] = useState<LoggedInUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCommunitiesExpanded, setIsCommunitiesExpanded] = useState(true);
  const [copiedUsername, setCopiedUsername] = useState(false);

  const [modalImage, setModalImage] = useState<string | null>(null);

  useEffect(() => {
    console.log("LoggedInUserProfile changed:", loggedInUserProfile);
  }, [loggedInUserProfile]);

  const openImageModal = (imageUrl: string) => {
    setModalImage(imageUrl);
  };

  const closeImageModal = () => {
    setModalImage(null);
  };

  const getAvatarSrc = (userPfp: string | null, userName: string | null) => {
    if (userPfp) return userPfp;
    
    const initials = userName ? userName.charAt(0).toUpperCase() : "U";
    return `https://ui-avatars.com/api/?name=${initials}&background=6366f1&color=fff&size=160`;
  };

  const { username } = use(params); 

  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  const truncateString = (str: string | null | undefined, num: number): string => {
    if (!str) return "";
    if (str.length <= num) {
      return str;
    }
    return str.slice(0, num) + "...";
  };

  const handleCopyUsername = async () => {
    if (loggedInUserProfile?.userName) {
      try {
        await navigator.clipboard.writeText(loggedInUserProfile.userName);
        setCopiedUsername(true);
        setTimeout(() => setCopiedUsername(false), 2000); // Reset after 2 seconds
      } catch (err) {
        console.error("Failed to copy username:", err);
        // Optionally, set an error state here to inform the user
      }
    }
  };

  useEffect(() => {
    const fetchCurrentUserProfile = async () => {

      setLoading(true);
      setError(null);
      try {
        // now call backendurl/api/user/info POST request send body username to fetch user info
        if (username) {
          const userInfoResponse = await fetch(`${BACKEND_URL}/api/user/info`, {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ username }),
          });

          if (!userInfoResponse.ok) {
            if (userInfoResponse.status === 404) {
              setError("User not found.");
              return;
            }
            const errorData = await userInfoResponse.json().catch(() => ({
              message: `Failed to fetch user info: ${userInfoResponse.statusText} (Status: ${userInfoResponse.status})`,
            }));
            throw new Error(errorData.message || `Failed to fetch user info: ${userInfoResponse.statusText} (Status: ${userInfoResponse.status})`);
          }

          const userInfoData = await userInfoResponse.json();

          console.log(userInfoData);

          const userProfileData: UserProfileData = {
            userInfo: {
              user_bio: userInfoData.userInfo.user_bio || "This user hasn't set a bio yet.",
              user_name: userInfoData.userInfo.user_name,
              user_id: userInfoData.userInfo.user_id,
              user_pfp: userInfoData.userInfo.user_pfp || null,
              user_display_name: userInfoData.userInfo.user_display_name || userInfoData.userInfo.user_name,
              registered_at: userInfoData.userInfo.registered_at,
            },
            latestComments: userInfoData.latestComments || [],
          };

          if (userProfileData.userInfo.user_display_name || userProfileData.userInfo.user_name) {
            document.title = `${userProfileData.userInfo.user_display_name || userProfileData.userInfo.user_name}'s Profile | Yaply`;
          }

          // handle converting registered_at
          // userProfile.userInfo.registered_at is a unix timestamp, convert it to a relative time, e.g. (2 days ago, 3 weeks ago, 4 months ago, etc..)
          const convertToRelativeTime = (timestamp: string): string => {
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
              second: 1,
            };

            for (const [unit, seconds] of Object.entries(intervals)) {
              const count = Math.floor(diffInSeconds / seconds);
              if (count >= 1) {
                return `${count} ${unit}${count > 1 ? 's' : ''} ago`;
              }
            }

            return "just now";
          };

          userProfileData.userInfo.registered_at = convertToRelativeTime(userProfileData.userInfo.registered_at);

          console.log(userProfileData);
          setUserProfile(userProfileData);
        }

      } catch (err: any) {
        console.error("Error fetching user profile:", err);
        setError(err.message || "An error occurred while fetching the profile.");
        setUserProfile(null); // Ensure profile is null on error
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUserProfile();
  }, [BACKEND_URL]);

  const dummyComments = Array(6).fill(null); 

  if (loading) {
    return (
      <>
        <Header />
        <div className="flex flex-col min-h-screen items-center justify-center">
          <p>Loading profile...</p>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="flex flex-col min-h-screen items-center justify-center text-center px-4">
          <p className="text-destructive">{error}</p>
        </div>
      </>
    );
  }

return (
    <>
      <Header setUserDataOutside={setLoggedInUserProfile} />
      <div className="flex flex-col min-h-screen">
        <div
          className="h-[25vh] md:h-[30vh] bg-cover bg-center bg-muted"
          style={{ backgroundImage: `url(${"https://via.placeholder.com/1500x400?text=Profile+Banner"})` }}
          aria-label="User profile banner"
        ></div>

        <main className="container mx-auto px-4 py-8 flex-grow">
          <div className="flex flex-col md:flex-row gap-6 lg:gap-8 -mt-16 md:-mt-24">
            <div className="w-full md:w-1/4 flex-shrink-0">
              <div className="bg-card p-5 rounded-lg shadow-lg border border-border">
                <img
                  src={getAvatarSrc(userProfile?.userInfo.user_pfp ?? null, userProfile?.userInfo.user_name ?? null)}
                  alt={`${userProfile?.userInfo.user_display_name || userProfile?.userInfo.user_name}'s profile`}
                  className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-background mx-auto shadow-md"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    const initials = userProfile?.userInfo.user_name ? userProfile.userInfo.user_name.charAt(0).toUpperCase() : "U";
                    target.src = `https://ui-avatars.com/api/?name=${initials}&background=6366f1&color=fff&size=160`;
                  }}
                />
                <div className="text-center mt-4">
                  <h1 className="text-2xl font-bold text-foreground break-all">
                    {truncateString(userProfile?.userInfo.user_display_name || userProfile?.userInfo.user_name, 20)}
                  </h1>
                  <div className="flex items-center justify-center gap-1.5 mt-1">
                    <p className="text-md text-muted-foreground">
                      @{truncateString(userProfile?.userInfo.user_name, 15)}
                    </p>
                    <button
                      onClick={handleCopyUsername}
                      className="p-1 text-muted-foreground hover:text-foreground focus:outline-none"
                      aria-label="Copy username"
                    >
                      {copiedUsername ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                  {/* Edit Profile Button Removed From Here */}
                </div>
                {/* Bio */}
                <p className={`mt-4 text-sm text-center md:text-left ${userProfile?.userInfo.user_bio === "This user hasn't set a bio yet." ? 'text-muted-foreground italic' : 'text-foreground/90'}`}>
                    {userProfile?.userInfo.user_bio}
                </p>

                {/* Joined Date */}
                <div className="mt-6 text-center md:text-left">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-1">JOINED</h3>
                  <p className="text-xs text-foreground/90">{userProfile?.userInfo.registered_at || 'Not available'}</p>
                </div>

                {/* Icons for Edit Profile and Settings */}
                {userProfile?.userInfo.user_id === loggedInUserProfile?.userId && (
                  <div className="mt-6 flex justify-end items-center gap-2">
                    <button
                      onClick={() => {}}
                      className="p-2 text-muted-foreground hover:text-foreground focus:outline-none rounded-md hover:bg-muted"
                      aria-label="Edit profile"
                      title="Edit profile"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {}}
                      className="p-2 text-muted-foreground hover:text-foreground focus:outline-none rounded-md hover:bg-muted"
                      aria-label="Profile settings"
                      title="Settings"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Frequented Communities Section */}
              {(userProfile?.userInfo.frequent_communities && userProfile?.userInfo.frequent_communities.length > 0) && (
                <div className="bg-card p-5 rounded-lg shadow-lg border border-border mt-6">
                  <button
                    onClick={() => setIsCommunitiesExpanded(!isCommunitiesExpanded)}
                    className="w-full flex justify-between items-center text-md font-semibold text-foreground text-left"
                    aria-expanded={isCommunitiesExpanded}
                    aria-controls="frequented-communities-list"
                  >
                    <span>Frequented Communities</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className={`w-5 h-5 transition-transform duration-150 ${
                        isCommunitiesExpanded ? 'rotate-180' : ''
                      }`}
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.23 8.29a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                  <div
                    id="frequented-communities-list"
                    className={`
                      overflow-hidden
                      transition-all duration-150 ease-in-out
                      ${isCommunitiesExpanded ? 'max-h-96 opacity-100 visible mt-3' : 'max-h-0 opacity-0 invisible'}
                    `}
                    aria-hidden={!isCommunitiesExpanded}
                  >
                    <div className="flex flex-col gap-3">
                      {userProfile.userInfo.frequent_communities.map((community, index) => (
                        <a
                          key={index}
                          href={`/community/${community.toLowerCase().replace(/\s+/g, '-')}`}
                          className="block bg-muted/50 p-3 rounded-md hover:bg-muted transition-colors"
                          tabIndex={isCommunitiesExpanded ? 0 : -1}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center text-muted-foreground text-xs">
                              {community.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-foreground/90">{community}</span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div> {/* This closes the left sidebar div (md:w-1/4) */}

<div className="w-full md:w-3/4">
              <div className="bg-card p-5 rounded-lg shadow-lg border border-border">
                <h2 className="text-xl font-semibold text-foreground mb-6">Recent Comments</h2>

                {loading ? (
                  <div className="space-y-6"> {/* Changed gap to space-y for better control with nested items */}
                    {dummyComments.map((_, index) => (
                      <div
                        key={index}
                        className="bg-muted/50 border border-border/50 rounded-lg p-4 animate-pulse" // rounded-lg for consistency
                        aria-label={`Dummy comment placeholder ${index + 1}`}
                      >
                        {/* Placeholder for link to post */}
                        <div className="w-2/5 h-4 bg-muted rounded mb-3"></div>
                        {/* Placeholder for CommentCard content */}
                        <div className="flex items-start mb-2">
                          <div className="w-10 h-10 bg-muted rounded-full mr-3 flex-shrink-0"></div>
                          <div className="flex-grow">
                            <div className="w-1/3 h-4 bg-muted rounded mb-1.5"></div>
                            <div className="w-full h-3 bg-muted rounded mb-1"></div>
                            <div className="w-full h-3 bg-muted rounded mb-1"></div>
                            <div className="w-3/4 h-3 bg-muted rounded"></div>
                          </div>
                        </div>
                        <div className="mt-2 flex justify-end">
                          <div className="w-1/4 h-3 bg-muted rounded"></div>
                        </div>
                      </div>
                    ))}
                  </div>
) : userProfile?.latestComments?.length ? (
                  <div className="space-y-8">
                    {userProfile.latestComments.map((comment) => (
                      <div key={comment.id} className="bg-backgroundalt p-4 rounded-lg border border-border shadow-md hover:shadow-md transition-shadow duration-150">
                        <a 
                          href={comment.commentSection.id.split("$$$<<<>>>...")[1] + '#yaply-comment-id=' + comment.id}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Go to comment on "${comment.commentSection.title}"`}
                          className="block p-3 mb-3 bg-blue-500/10 hover:bg-blue-500/20 rounded-md text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors group"
                        >
                          <span className="flex items-center justify-between">
                            <span className="truncate">
                              Commented on: <span className="font-semibold group-hover:underline">{comment.commentSection.title}</span>
                            </span>
                            <ExternalLink className="h-4 w-4 ml-2 shrink-0" />
                          </span>
                        </a>
                        <CommentCard comment={comment} userData={userProfile.userInfo} openImageModal={openImageModal} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-10">
                    This user is pretty quiet.
                  </p>
                )}
              </div>
            </div>
          </div>

          <ImageModal imageUrl={modalImage} onClose={closeImageModal} />
        </main>
      </div>
      {/* <Footer /> */}
    </>
  );
}