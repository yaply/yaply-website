"use client";

import { Header } from '@/components/Header';
import { useState, ReactNode, useEffect, Suspense, useMemo, useCallback } from 'react';
import { Bell, AtSign, MessageSquare, LucideIcon } from 'lucide-react';
import Image from 'next/image';
import CommentCard from '@/components/comment-card';
import { ImageModal } from '@/components/image-modal';

interface UserData {
  userId: string;
  userName: string | null; 
  userDisplayName: string | null; 
  userPfp: string | null;
  hasNotifications?: boolean;
}

interface NotificationItem {
  id: string;
  type: 'mentioned' | 'replied' | 'all'; // Removed 'post_like'
  read: boolean;
  created_at?: bigint | string;
  source_user: {
        user_id: string;
        user_name: string;
        user_display_name: string;
        user_pfp: string;
    };
  comment: {
    id: string;
    content: string | null;
    attachment: string | null;
    attachment_is_spoiler: boolean;
    commented_time: string;
    relevance: string | number;
    parent_comment_id: number | null,
    nested_level: string | number;
    replying_to: {
        user_name: string | undefined,
        user_display_name: string | undefined | null,
    } | null;
    is_edited: boolean,
    is_deleted: boolean,
    commentSection: {
        id: string;
        title: string;
    } | null;
  }
}

interface NotificationsNavItem {
  name: string;
  icon: LucideIcon;
  filterType?: NotificationItem['type'] | 'all' | 'unread';
  content: ReactNode;
}

const PAGE_SIZE = 50;

const AllNotificationsView = ({ notifications = [],  openImageModal }: { notifications: NotificationItem[], openImageModal: (imageUrl: string) => void }) => {
  if (notifications.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No notifications in this category.</p>;
  }
  return (
    <div className="space-y-4">
      {notifications.map(notif => (
        <div key={notif.id} className={`p-4 border rounded-lg ${notif.read ? 'bg-card/60 opacity-75' : 'bg-card shadow-sm'}`}>
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="text-sm pb-2">
                {notif.source_user && <strong className="text-foreground">{notif.source_user.user_display_name}</strong>}
                {notif.type === 'mentioned' && (
                  <>
                    {' mentioned you in a comment on '}
                    <a
                      href={
                        notif.comment.commentSection?.id
                          ? notif.comment.commentSection.id.split("$$$<<<>>>...")[1]  //+ '#yaply-comment-id=' + notif.comment.id || "#"
                          : "#"
                      }
                      className="text-primary underline"
                    >
                      {notif.comment.commentSection?.title || 'a post'}
                    </a>
                  </>
                )}
                {notif.type === 'replied' && (
                  <>
                    {' replied to your comment on '}
                    <a
                      href={
                        notif.comment.commentSection?.id
                          ? notif.comment.commentSection.id.split("$$$<<<>>>...")[1] //+ '#yaply-comment-id=' + notif.comment.id || "#"
                          : "#"
                      }
                      className="text-primary underline"
                    >
                      {notif.comment.commentSection?.title || 'a post'}
                    </a>
                  </>
                )}
              </p>
              {(notif.comment.content || notif.comment.attachment) && (
                (notif.type === 'replied' || notif.type === 'mentioned') ? (
                  <div className="sm:pl-1">
                    <CommentCard comment={notif.comment} userData={notif.source_user} openImageModal={openImageModal} isNotificationReply={true} />
                  </div>
                ) : (
                  <CommentCard comment={notif.comment} userData={notif.source_user} openImageModal={openImageModal} />
                )
              )}
              <p className="text-xs text-muted-foreground mt-1">
              </p>
            </div>
            {!notif.read && <div className="h-2.5 w-2.5 bg-primary rounded-full mt-1 flex-shrink-0" title="Unread"></div>}
          </div>
        </div>
      ))}
    </div>
  );
};


export default function NotificationsPage() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [receivedData, setReceivedData] = useState<string>('not_received');
  const [loadingUser, setLoadingUser] = useState(true);

  const [pages, setPages] = useState<{ all: number; mention: number; reply: number }>({
    all: 1,
    mention: 1,
    reply: 1,
  });

  const [unreadNotifications, setUnreadNotifications] = useState<{
    all: number | null;
    reply: number | null;
    mention: number | null;
  }>({
    all: null,
    reply: null,
    mention: null,
  });

  const [totalAmount, setTotalAmount] = useState<{
    all: number;
    reply: number | null;
    mention: number | null;
  }>({
    all: 0,
    reply: null,
    mention: null,
  });

  const [notificationsCache, setNotificationsCache] = useState<{
    all: Record<number, NotificationItem[]>;
    mention: Record<number, NotificationItem[]>;
    reply: Record<number, NotificationItem[]>;
  }>({
    all: {},
    mention: {},
    reply: {},
  });

  const [modalImage, setModalImage] = useState<string | null>(null);

  const openImageModal = useCallback((imageUrl: string) => {
    setModalImage(imageUrl);
  }, []);

  const closeImageModal = useCallback(() => {
    setModalImage(null);
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/notifications/get`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type: 'all',
            page: 1,
          }),
        });

        if (!res.ok) {
          //setReceivedData('error');
        }

        const data = await res.json();
        if (data) {
          setUserData(data.userData);
          setNotificationsCache(prev => ({
            ...prev,
            ["all"]: {
              ...prev["all"],
              [1]: data.notifications,
            },
          }));
          setUnreadNotifications({
            all: data.unread?.all || 0,
            reply: data.unread?.replied || 0,
            mention: data.unread?.mentioned || 0,
          });
          setTotalAmount(prev => ({
            ...prev,
            all: data.totalAmount || 0,
          }));
          setReceivedData('received');
        }
      } catch {
        //setReceivedData('error');
      }
    };
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (receivedData !== 'not_received' && !userData) {
      window.location.href = '/login';
    }
  }, [receivedData]);

  const notificationsNavItems: NotificationsNavItem[] = useMemo(() => [
    { name: 'All Notifications', icon: Bell, filterType: 'all', content: <AllNotificationsView notifications={notificationsCache.all[pages.all]} openImageModal={openImageModal} /> },
    { name: 'Mentions', icon: AtSign, filterType: 'mentioned', content: <AllNotificationsView notifications={notificationsCache.mention[pages.mention]} openImageModal={openImageModal} /> },
    { name: 'Replies', icon: MessageSquare, filterType: 'replied', content: <AllNotificationsView notifications={notificationsCache.reply[pages.reply]} openImageModal={openImageModal} /> },
  ], [notificationsCache, pages, openImageModal]);

  const [activeTab, setActiveTab] = useState<string>(notificationsNavItems[0].name);

  const tabKey = notificationsNavItems.find(item => item.name === activeTab)?.filterType as 'all' | 'mention' | 'reply';
  const currentPageForTab = pages[tabKey] ?? 1;
  const total = totalAmount[tabKey];
  const totalPages = total ? Math.min(Math.ceil(total / PAGE_SIZE), 5) : 1;

  useEffect(() =>{
    const markNotificationsAsRead = async () => {
      await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/notifications/read`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
      });
    }

    markNotificationsAsRead();
  }, [])


  // this is used to fetch additional pages
  const fetchNotifications = useCallback(async (type: 'all' | 'mention' | 'reply', page: number) => {
    try {
      if (notificationsCache[type][page]) {
        return; // Already cached
      }

      const typeKeyForRequest = type === 'mention' ? 'mentioned' : type === 'reply' ? 'replied' : 'all';

      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/notifications/get`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: typeKeyForRequest,
          page,
        }),
      });

      console.log(`Response status for tab ${type}:`, res.status);

      if (!res.ok) {
        //setReceivedData('error');
      }

      const data = await res.json();
      if (data) {
        setNotificationsCache(prev => ({
          ...prev,
          [type]: {
            ...prev[type],
            [page]: data.notifications,
          },
        }));

        console.log("Notifications cache:", notificationsCache);

        if (page === 1 && totalAmount[type] === 0) {
          setTotalAmount(prev => ({
            ...prev,
            [type]: data.totalAmount || 0,
          }));
        }
      }
    } catch (err) {
      console.log("Error fetching notifications:", err);
      //setReceivedData('error');
    }
  }, [notificationsCache, totalAmount]);

  const fetchCurrentTabNotifications = useCallback(async () => {
    let tabKey: 'all' | 'mention' | 'reply' = 'all'; // Default to 'all'
    const temp = notificationsNavItems.find(item => item.name === activeTab)?.filterType as 'all' | 'mentioned' | 'replied';
    if (temp === 'mentioned') {
      tabKey = 'mention'; // Normalize to match cache keys
    } else if (temp === 'replied') {
      tabKey = 'reply'; // Normalize to match cache keys
    }

    if (notificationsCache[tabKey] && notificationsCache[tabKey][1]) return;

    console.log("", `Fetching notifications for tab: ${tabKey}, page: 1`);
    await fetchNotifications(tabKey, 1);
    console.log("", `Fetched notifications for tab: ${tabKey}, page: 1`);

    setPages(prev => ({
      ...prev,
      [tabKey]: 1
    }))
  }, [activeTab, fetchNotifications, notificationsCache, notificationsNavItems]);

  useEffect(() => {
    fetchCurrentTabNotifications();
  }, [activeTab, fetchCurrentTabNotifications])

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab")?.toLowerCase();
    const navItem = notificationsNavItems.find(item => item.name.toLowerCase().replace(/\s+/g, '') === tab);
    if (navItem) {
      setActiveTab(navItem.name);
    }
  }, [notificationsNavItems]); // Added notificationsNavItems to dependency array

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Suspense fallback={<div>Loading...</div>}>
        <Header setUserDataOutside={setUserData} setReceivedData={setReceivedData} />
      </Suspense>
      <main className="flex-1 py-10 md:py-16">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center text-center space-y-4 mb-10 md:mb-12">
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tighter text-foreground">
              Notifications
            </h1>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
              Stay updated with your latest activity and interactions.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
            <aside className="md:w-1/4 lg:w-1/5">
              {/* User Profile Info Section */}
              {userData && (
                <div className="bg-card p-4 rounded-lg shadow-lg border border-border mb-6">
                  <div className="flex flex-col items-center text-center">
                    <Image
                      src={userData.userPfp ?? 'https://avatar.vercel.sh/nouser'} // Fallback PFP
                      alt={userData.userDisplayName ?? userData.userName ?? "User"}
                      width={80}
                      height={80}
                      className="w-20 h-20 rounded-full object-cover border-2 border-background shadow-md mb-3"
                    />
                    <h2 className="text-lg font-semibold text-foreground truncate w-full" title={userData.userDisplayName ?? userData.userName ?? undefined}>
                      {userData.userDisplayName ?? userData.userName}
                    </h2>
                    {userData.userName && userData.userDisplayName && userData.userName !== userData.userDisplayName && (
                       <p className="text-sm text-muted-foreground truncate w-full" title={`@${userData.userName}`}>@{userData.userName}</p>
                    )}
                  </div>
                </div>
              )}

              <nav className="bg-card p-4 rounded-lg shadow-lg border border-border flex flex-col space-y-1">
                {notificationsNavItems.map((item) => {
                  const isActive = activeTab === item.name;
                    const unreadCount =
                    item.filterType === 'all'
                      ? unreadNotifications.all ?? 0
                      : item.filterType === 'mentioned'
                      ? unreadNotifications.mention ?? 0
                      : item.filterType === 'replied'
                        ? unreadNotifications.reply ?? 0
                        : 0;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      className={`
                        w-full flex items-center justify-start px-3 py-2.5 rounded-md text-sm font-medium
                        transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                        ${
                          isActive
                            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                            : 'text-foreground hover:bg-accent hover:text-accent-foreground'
                        }
                      `}
                      onClick={() => setActiveTab(item.name)}
                    >
                      <item.icon className="mr-2.5 h-4 w-4 flex-shrink-0" />
                      <span className="flex-grow text-left">{item.name}</span>
                      {unreadCount > 0 && (
                        <span 
                          className={`
                            ml-2 text-xs rounded-full w-5 h-5 inline-flex items-center justify-center
                            ${isActive ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground font-semibold'}
                          `}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </aside>
            <div className="flex-1 md:w-3/4 lg:w-4/5">
              <div className="bg-card p-4 sm:p-6 rounded-lg shadow-lg border border-border min-h-[300px]"> {/* Added min-h for better empty state */}
                {notificationsNavItems.find(item => item.name === activeTab)?.content}

                {/* Pagination */}
                {total !== null && totalPages > 1 && (
                  <div className="flex justify-center mt-6 gap-2">
                    {[...Array(totalPages)].map((_, idx) => {
                      const page = idx + 1;
                      const isActive = currentPageForTab === page;

                      return (
                        <button
                          key={page}
                          onClick={() => {
                            if (page !== currentPageForTab) {
                              setPages(prev => ({ ...prev, [tabKey]: page }));
                              fetchNotifications(tabKey, page); // Only fetch if needed
                            }
                          }}
                          className={`px-3 py-1 rounded-md text-sm border ${
                            isActive
                              ? 'bg-primary text-white border-primary'
                              : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    })}
                  </div>
                )}
                
              </div>
            </div>
          </div>
        </div>

        <ImageModal imageUrl={modalImage} onClose={closeImageModal} />
      </main>
    </div>
  );
}