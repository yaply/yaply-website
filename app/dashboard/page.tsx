"use client";

import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle } from 'lucide-react';
import { Header } from '@/components/Header'; 

interface Website {
  id: string;
  name: string;
  url?: string;
  type?: string;
}

interface Invite {
  website: {
    id: string;
    name: string;
    url: string;
  },
  owner: {
    user_id: string;
    user_name: string;
    user_display_name: string;
    user_pfp: string;
  },
  invited_at: string;
  invitation_id: string;
  invited_for: string; // either "mod" or "admin"
}

export default function DashboardPage() {
  const router = useRouter();
  const [selectedWebsite, setSelectedWebsite] = useState<Website | null>(null);
  const [managedWebsites, setManagedWebsites] = useState<Website[] | null>(null);
  const [displayLeaveModeratorPositionConfirmation, setDisplayLeaveModeratorPositionConfirmation] = useState<boolean>(false);
  const [displayWhichWebsite, setDisplayWhichWebsite] = useState<Website | null>(null);

  const [modInvites, setModInvites] = useState<Invite[] | null>(null);

  useEffect(() => {
    const fetchWebsites = async () => {
      try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/list`,
          {
            method: 'GET',
            credentials: 'include',
          }
        );

        const data = await res.json();

        if (data.status === 'success') {
          const owned = (data.ownedWebsites || []).map((w: Website) => ({
            ...w,
            type: 'owned',
          }));

          const admin = (data.adminWebsites || []).
          map((w: Website) => ({
            ...w,
            type: 'admin',
          }));

          const moderated = (data.moderatedWebsites || []).map((w: Website) => ({
            ...w,
            type: 'moderated',
          }));

          setManagedWebsites([...owned, ...admin, ...moderated]);
        } else {
          setManagedWebsites([]);
        }
      } catch {
        setManagedWebsites([]);
      }
    };
    fetchWebsites();


    const fetchWebsiteInvites = async () => {
      try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/mod_request/fetch_invites`,
          {
            method: 'GET',
            credentials: 'include',
          }
        );

        const data = await res.json();

        if (res.ok) {
          setModInvites(data.result);
        }
      } catch {
        // if error, ignore
      }
    };
    fetchWebsiteInvites();
  }, [])

  const handleSelectWebsite = (website: Website) => {
    setSelectedWebsite(website);
    router.push(`/dashboard/${website.id}`);
  };

  const handleCreateNewWebsite = () => {
    router.push('/dashboard/create');
  };

  const handleLeaveModeratorPosition = async (website: Website) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/leave_moderator_position`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ websiteId: website.id }),
        }
      );

      if (res.ok) {
        window.location.reload();
      }
    } catch {
      // Ignore errors
    }
  }

  const handleInvite = (invite: Invite, response: 'accept' | 'decline') => {
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/mod_request/respond_invite`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        invitationId: invite.invitation_id,
        response,
      }),
    }).then(res => {
      if (res.ok) {
        window.location.reload();
      }
    }).catch(() => {
      // ignore errors
    });
  }

  if (selectedWebsite) {
    return (
      <>
        <Suspense fallback={<div>Loading...</div>}>
          <Header /> {/* Add Header here */}
        </Suspense>
        <div className="container mx-auto p-4 md:p-8 mt-14"> {/* Add mt-14 or similar for header height */}
          <Button onClick={() => setSelectedWebsite(null)} variant="outline" className="mb-4">
            &larr; Back to Website Selection
          </Button>
          <h1 className="text-3xl font-bold mb-6">Dashboard for: {selectedWebsite.name || selectedWebsite.id}</h1>
            <div className="flex items-center justify-center h-64">
              <p>Loading dashboard for {selectedWebsite.name || selectedWebsite.id}</p>
            </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <Header /> {/* Add Header here */}
      </Suspense>
      <main className="container mx-auto p-4 md:p-8 mt-14"> {/* Add mt-14 or similar for header height */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Select a Website</h1>
          {managedWebsites !== null && managedWebsites.length > 0 && (
            <Button onClick={handleCreateNewWebsite}>
              <PlusCircle className="mr-2 h-4 w-4" /> Create New Website
            </Button>
          )}
        </div>

        {managedWebsites === null ? (
          <div className="text-center py-10">
            <p className="text-lg text-muted-foreground mb-4">Loading, one moment...</p>
          </div>
        ) : managedWebsites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {managedWebsites.map((site) => (
              <Card 
                key={site.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleSelectWebsite(site)}
              >
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>{site.name || site.id}</CardTitle>
                    {site.url && <CardDescription>{site.url}</CardDescription>}
                  </div>
                  {(site.type === 'moderated' || site.type === 'admin') && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={e => {
                        e.stopPropagation();
                        setDisplayLeaveModeratorPositionConfirmation(true);
                        setDisplayWhichWebsite(site);
                      }}
                    >
                      Leave
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                    You{' '}
                    <span
                      className="font-semibold text-blue-700"
                    >
                      {site.type === 'owned' 
                          ? 'OWN' 
                          : site.type === 'admin' 
                              ? 'ADMINISTER' 
                              : 'MODERATE'}
                    </span>{' '}
                    this website.
                    </p>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full" onClick={(e) => { e.stopPropagation(); handleSelectWebsite(site); }}>
                    Open Dashboard
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <p className="text-lg text-muted-foreground mb-4">You are not managing any websites yet.</p>
            <Button onClick={handleCreateNewWebsite} size="lg">
              <PlusCircle className="mr-2 h-5 w-5" /> Create Your First Website
            </Button>
          </div>
        )}

        {modInvites === null ? (
          null
        ) : modInvites.length > 0 ? (
          <>
            <hr className="my-10" />
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold">Moderator Invitations</h2>
              <span className="text-sm text-muted-foreground">
                {modInvites.length} pending invitation{modInvites.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {modInvites.map((invite) => (
                <Card 
                  key={invite.invitation_id} 
                  className="hover:shadow-lg transition-shadow border-l-4 border-l-blue-500"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{invite.website.name || invite.website.id}</CardTitle>
                        {invite.website.url && (
                          <CardDescription className="mt-1">{invite.website.url}</CardDescription>
                        )}
                      </div>
                      <div className="ml-4 flex-shrink-0">
                        <Image
                          src={invite.owner.user_pfp || `https://ui-avatars.com/api/?name=${invite.owner.user_name?.charAt(0).toUpperCase() || 'U'}&background=6366f1&color=fff&size=48`}
                          alt={`${invite.owner.user_display_name || invite.owner.user_name}&apos;s avatar`}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-full object-cover border-2 border-background shadow-sm"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            const initials = invite.owner.user_name?.charAt(0).toUpperCase() || 'U';
                            target.src = `https://ui-avatars.com/api/?name=${initials}&background=6366f1&color=fff&size=48`;
                          }}
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        <span className="font-semibold text-foreground">
                          {invite.owner.user_display_name || invite.owner.user_name}
                        </span>
                          {' '}
                          has invited you to {invite.invited_for === 'admin' ? 'administer' : 'moderate'} this website.
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-950 px-2 py-1 text-xs font-medium text-blue-700 dark:text-blue-300">
                          {invite.invited_for === 'admin' ? 'Admin' : 'Moderator'} Invite
                        </span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="gap-2">
                    <Button 
                      variant="default" 
                      className="flex-1" 
                      onClick={() => handleInvite(invite, 'accept')}
                    >
                      Accept
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1" 
                      onClick={() => handleInvite(invite, 'decline')}
                    >
                      Decline
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </>
        ) : (
          null
        )}

        {/* Confirmation Popup for Leaving Moderator Position */}
        {displayLeaveModeratorPositionConfirmation && displayWhichWebsite && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="rounded-lg shadow-lg p-6 max-w-sm w-full">
              <h2 className="text-xl font-semibold mb-2">
                Leave Moderator Position?
              </h2>
              <p className="mb-4">
                Are you sure you want to quit moderating for <span className="font-bold">{displayWhichWebsite.name || displayWhichWebsite.id}</span>?
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                If you leave now, you will need to be reinvited by the website owner. This is not reversible.
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setDisplayLeaveModeratorPositionConfirmation(false);
                    setDisplayWhichWebsite(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={async () => {
                    if (displayWhichWebsite) {
                      await handleLeaveModeratorPosition(displayWhichWebsite);
                    }
                    setDisplayLeaveModeratorPositionConfirmation(false);
                    setDisplayWhichWebsite(null);
                  }}
                >
                   Leave
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}