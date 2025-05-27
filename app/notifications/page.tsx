"use client";

import { Header } from '@/components/Header';
import { useState, ReactNode, useEffect } from 'react';
import { Bell, AtSign, MessageSquare, Settings, User, LucideIcon } from 'lucide-react';

// Dummy User Data - replace with actual data fetching
const dummyUserData = {
  userId: "user123",
  userName: "current_user",
  userDisplayName: "Current User",
  userPfp: "https://avatar.vercel.sh/current-user", // Placeholder PFP
};

interface NotificationItem {
  id: string;
  type: 'mention' | 'reply' | 'new_follower' | 'system'; // Removed 'post_like'
  read: boolean;
  timestamp: string;
  actor?: {
    name: string;
    username: string;
    avatarUrl?: string;
  };
  post?: {
    title: string;
    url: string;
  };
  comment?: {
    excerpt: string;
    url: string;
  };
  message?: string;
}

// Dummy Notifications Data - 'post_like' removed
const dummyNotifications: NotificationItem[] = [
  { id: 'n1', type: 'mention', read: false, timestamp: '2024-05-27T10:30:00Z', actor: { name: 'Jane Doe', username: 'janedoe', avatarUrl: 'https://avatar.vercel.sh/jane' }, post: { title: 'My new blog post', url: '#' }, comment: { excerpt: 'Hey @current_user, check this out!', url: '#' } },
  { id: 'n2', type: 'reply', read: true, timestamp: '2024-05-27T09:15:00Z', actor: { name: 'John Smith', username: 'johnsmith' }, comment: { excerpt: 'Thanks for your comment on "Getting Started with Next.js"...', url: '#' } },
  { id: 'n3', type: 'new_follower', read: false, timestamp: '2024-05-26T14:00:00Z', actor: { name: 'Alex Green', username: 'alexg', avatarUrl: 'https://avatar.vercel.sh/alex' } },
  // { id: 'n4', type: 'post_like', read: true, timestamp: '2024-05-26T11:00:00Z', actor: { name: 'Sarah Lee', username: 'sarahl' }, post: { title: '10 Tips for React Developers', url: '#' } }, // Removed
  { id: 'n5', type: 'system', read: false, timestamp: '2024-05-25T18:00:00Z', message: 'Your account password was successfully updated.' },
  { id: 'n6', type: 'mention', read: true, timestamp: '2024-05-25T10:30:00Z', actor: { name: 'Mike Brown', username: 'mikeb', avatarUrl: 'https://avatar.vercel.sh/mike' }, post: { title: 'Understanding Server Components', url: '#' }, comment: { excerpt: '@current_user, what are your thoughts on this approach?', url: '#' } },
];


interface NotificationsNavItem {
  name: string;
  icon: LucideIcon;
  filterType?: NotificationItem['type'] | 'all' | 'unread';
  content: ReactNode;
}

const AllNotificationsView = ({ notifications }: { notifications: NotificationItem[] }) => {
  if (notifications.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No notifications in this category.</p>;
  }
  return (
    <div className="space-y-4">
      {notifications.map(notif => (
        <div key={notif.id} className={`p-4 border rounded-lg ${notif.read ? 'bg-card/60 opacity-75' : 'bg-card shadow-sm'}`}>
          <div className="flex items-start gap-3">
            {notif.actor?.avatarUrl && <img src={notif.actor.avatarUrl} alt={notif.actor.name} className="h-10 w-10 rounded-full object-cover" />}
            {!notif.actor?.avatarUrl && notif.type !== 'system' && <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center"><User className="h-5 w-5 text-muted-foreground"/></div>}
            {notif.type === 'system' && <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center"><Settings className="h-5 w-5 text-muted-foreground"/></div>}
            <div className="flex-1">
              <p className="text-sm">
                {notif.actor && <strong className="text-foreground">{notif.actor.name}</strong>}
                {notif.type === 'mention' && ` mentioned you in a comment on "${notif.post?.title}"`}
                {notif.type === 'reply' && ` replied to your comment on "${notif.post?.title || 'a post'}"`}
                {notif.type === 'new_follower' && ` started following you.`}
                {/* Removed 'post_like' message */}
                {notif.type === 'system' && <strong className="text-foreground">System Notice:</strong>}
                {notif.comment && <span className="block text-muted-foreground italic mt-1">"{notif.comment.excerpt}"</span>}
                {notif.message && <span className="block text-muted-foreground mt-1">{notif.message}</span>}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{new Date(notif.timestamp).toLocaleString()}</p>
            </div>
            {!notif.read && <div className="h-2.5 w-2.5 bg-primary rounded-full mt-1 flex-shrink-0" title="Unread"></div>}
          </div>
        </div>
      ))}
    </div>
  );
};


export default function NotificationsPage() {
  const [userData, setUserData] = useState<any>(dummyUserData);
  const [receivedData, setReceivedData] = useState<string>('received');

  const notificationsNavItems: NotificationsNavItem[] = [
    { name: 'All Notifications', icon: Bell, filterType: 'all', content: <AllNotificationsView notifications={dummyNotifications} /> },
    { name: 'Mentions', icon: AtSign, filterType: 'mention', content: <AllNotificationsView notifications={dummyNotifications.filter(n => n.type === 'mention')} /> },
    { name: 'Replies', icon: MessageSquare, filterType: 'reply', content: <AllNotificationsView notifications={dummyNotifications.filter(n => n.type === 'reply')} /> },
    { name: 'Followers', icon: User, filterType: 'new_follower', content: <AllNotificationsView notifications={dummyNotifications.filter(n => n.type === 'new_follower')} /> },
    // Removed 'Likes' category
  ];

  const [activeTab, setActiveTab] = useState<string>(notificationsNavItems[0].name);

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
      <Header setUserDataOutside={setUserData} setReceivedData={setReceivedData} />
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
                    <img
                      src={userData.userPfp || 'https://avatar.vercel.sh/nouser'} // Fallback PFP
                      alt={userData.userDisplayName || userData.userName || "User"}
                      className="w-20 h-20 rounded-full object-cover border-2 border-background shadow-md mb-3"
                    />
                    <h2 className="text-lg font-semibold text-foreground truncate w-full" title={userData.userDisplayName || userData.userName}>
                      {userData.userDisplayName || userData.userName}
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
                  const unreadCount = item.filterType === 'all' 
                                      ? dummyNotifications.filter(n => !n.read).length
                                      : dummyNotifications.filter(n => n.type === item.filterType && !n.read).length;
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
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}