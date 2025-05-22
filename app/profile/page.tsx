"use client"; 

import { useEffect, useState } from 'react';
import { Header } from '@/components/Header';
import { Copy, Check, Pencil, Settings } from "lucide-react";

interface UserProfileData {
  userId: string;
  username?: string | null; 
  displayName?: string | null; 
  profilePictureUrl?: string | null; 
  bannerUrl?: string | null;
  bio?: string | null;
  frequentedCommunities?: string[];
  // Fields below are not expected from /api/user/me, will use defaults
  isModerator?: boolean;
  isBanned?: boolean;
  banInfo?: any;
}

export default function ProfilePage() {
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCommunitiesExpanded, setIsCommunitiesExpanded] = useState(true);
  const [copiedUsername, setCopiedUsername] = useState(false);

  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  const truncateString = (str: string | null | undefined, num: number): string => {
  if (!str) return "";
  if (str.length <= num) {
    return str;
  }
  return str.slice(0, num) + "...";
};

  const handleCopyUsername = async () => {
    if (userProfile?.username) {
      try {
        await navigator.clipboard.writeText(userProfile.username);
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
        const response = await fetch(`${BACKEND_URL}/api/user/me`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            setError("You are not authorized to view this profile or not logged in.");
            return;
          }
          if (response.status === 404) {
            setError("Profile API endpoint (/api/user/me) not found.");
            return;
          }
          const errorData = await response.json().catch(() => ({ message: `Failed to fetch profile: ${response.statusText} (Status: ${response.status})` }));
          throw new Error(errorData.message || `Failed to fetch profile: ${response.statusText} (Status: ${response.status})`);
        }
        
        const backendData = await response.json();
        console.log("Backend data from /api/user/me (camelCase expected):", backendData); // Log the received data

        // Ensure backendData has the core properties we expect (using camelCase)
        if (!backendData || !backendData.userId || !backendData.userName) { // CHANGED to camelCase
            console.error("Core user data (userId or userName) missing from /api/user/me response:", backendData);
            setError("Failed to retrieve essential user information.");
            setUserProfile(null); // Explicitly set to null if core data is missing
            return;
        }

        const profileData: UserProfileData = {
          // Core fields from /api/user/me (using camelCase from backendData)
          userId: backendData.userId,                         // CHANGED to camelCase
          username: backendData.userName,                     // CHANGED to camelCase
          displayName: backendData.userDisplayName || backendData.userName, // CHANGED to camelCase
          profilePictureUrl: backendData.userPfp || null,     // CHANGED to camelCase

          // Dummy/default values for fields NOT provided by /api/user/me
          bannerUrl: "https://via.placeholder.com/1500x400?text=Profile+Banner", 
          bio: backendData.bio || "This user hasn't set a bio yet.", // Assuming 'bio' might come as camelCase if it were present
          frequentedCommunities: backendData.frequentedCommunities || ["General", "Announcements"],
          isModerator: backendData.isModerator || false,
          isBanned: backendData.isBanned || false,
          banInfo: backendData.banInfo || null,
        };
        
        setUserProfile(profileData);

        if (profileData.displayName || profileData.username) {
          document.title = `${profileData.displayName || profileData.username}'s Profile | Yaply`;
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

  if (!userProfile || !userProfile.username) { // Check for userProfile and a key field like username
    return (
      <>
        <Header />
        <div className="flex flex-col min-h-screen items-center justify-center">
          <p>Could not load user profile data.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="flex flex-col min-h-screen">
        <div
          className="h-[25vh] md:h-[30vh] bg-cover bg-center bg-muted"
          style={{ backgroundImage: `url(${userProfile.bannerUrl})` }}
          aria-label="User profile banner"
        ></div>

        <main className="container mx-auto px-4 py-8 flex-grow">
          <div className="flex flex-col md:flex-row gap-6 lg:gap-8 -mt-16 md:-mt-24">
            <div className="w-full md:w-1/4 flex-shrink-0">
              <div className="bg-card p-5 rounded-lg shadow-lg border border-border">
                <img
                  src={userProfile.profilePictureUrl || 'https://via.placeholder.com/150x150?text=No+PFP'}
                  alt={`${userProfile.displayName || userProfile.username}'s profile`}
                  className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-background mx-auto shadow-md"
                />
                <div className="text-center mt-4">
                  <h1 className="text-2xl font-bold text-foreground break-all">
                    {truncateString(userProfile.displayName || userProfile.username, 20)}
                  </h1>
                  <div className="flex items-center justify-center gap-1.5 mt-1">
                    <p className="text-md text-muted-foreground">
                      @{truncateString(userProfile.username, 15)}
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
                <p className={`mt-4 text-sm text-center md:text-left ${userProfile.bio === "This user hasn't set a bio yet." ? 'text-muted-foreground italic' : 'text-foreground/90'}`}>
                    {userProfile.bio}
                </p>

                {/* Joined Date */}
                <div className="mt-6 text-center md:text-left">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-1">JOINED</h3>
                  <p className="text-xs text-foreground/90">{userProfile.joinDate || 'Not available'}</p>
                </div>

                {/* Icons for Edit Profile and Settings */}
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
                    title="Profile settings"
                  >
                    <Settings className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Frequented Communities Section */}
              {(userProfile.frequentedCommunities && userProfile.frequentedCommunities.length > 0) && (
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
                      {userProfile.frequentedCommunities.map((community, index) => (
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

            {/* Right side content - User Activity (Comments, Posts, etc.) */}
            <div className="w-full md:w-3/4">
              {/* User Comments Section */}
              <div className="bg-card p-5 rounded-lg shadow-lg border border-border">
                <h2 className="text-xl font-semibold text-foreground mb-6">Your Comments</h2>
                {/* Changed from grid to a flex column layout for comments */}
                <div className="flex flex-col gap-4">
                  {dummyComments.map((_, index) => (
                    <div
                      key={index}
                      className="bg-muted/50 border border-border/50 rounded-md p-4 animate-pulse" // Removed h-40, height will be auto
                      aria-label={`Dummy comment placeholder ${index + 1}`}
                    >
                      {/* More representative dummy comment content */}
                      <div className="flex items-center mb-2">
                        <div className="w-8 h-8 bg-muted rounded-full mr-2"></div> {/* Dummy avatar */}
                        <div className="w-1/4 h-4 bg-muted rounded"></div> {/* Dummy username */}
                      </div>
                      <div className="w-full h-3 bg-muted rounded mb-1.5"></div>
                      <div className="w-full h-3 bg-muted rounded mb-1.5"></div>
                      <div className="w-3/4 h-3 bg-muted rounded"></div>
                      <div className="mt-2 flex justify-end">
                        <div className="w-1/5 h-3 bg-muted rounded"></div> {/* Dummy timestamp/actions */}
                      </div>
                    </div>
                  ))}
                </div>
                {dummyComments.length === 0 && (
                    <p className="text-muted-foreground text-center py-10">No comments to display yet.</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
      {/* <Footer /> */}
    </>
  );
}