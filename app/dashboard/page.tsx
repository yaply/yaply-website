"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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

export default function DashboardPage() {
  const router = useRouter();
  const [selectedWebsite, setSelectedWebsite] = useState<Website | null>(null);
  const [managedWebsites, setManagedWebsites] = useState<Website[] | null>(null);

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

          const moderated = (data.moderatedWebsites || []).map((w: Website) => ({
            ...w,
            type: 'moderated',
          }));

          setManagedWebsites([...owned, ...moderated]);
        } else {
          setManagedWebsites([]);
        }
      } catch (err) {
        setManagedWebsites([]);
      }
    };
    fetchWebsites();
  }, [])

  const handleSelectWebsite = (website: Website) => {
    setSelectedWebsite(website);
    router.push(`/dashboard/${website.id}`);
  };

  const handleCreateNewWebsite = () => {
    router.push('/dashboard/create');
  };

  if (selectedWebsite) {
    return (
      <>
        <Header /> {/* Add Header here */}
        <div className="container mx-auto p-4 md:p-8 mt-14"> {/* Add mt-14 or similar for header height */}
          <Button onClick={() => setSelectedWebsite(null)} variant="outline" className="mb-4">
            &larr; Back to Website Selection
          </Button>
          <h1 className="text-3xl font-bold mb-6">Dashboard for: {selectedWebsite.name}</h1>
            <div className="flex items-center justify-center h-64">
              <p>Loading dashboard for {selectedWebsite.name}</p>
            </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header /> {/* Add Header here */}
      <main className="container mx-auto p-4 md:p-8 mt-14"> {/* Add mt-14 or similar for header height */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Select a Website</h1>
          <Button onClick={handleCreateNewWebsite}>
            <PlusCircle className="mr-2 h-4 w-4" /> Create New Website
          </Button>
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
                <CardHeader>
                  <CardTitle>{site.name || site.id}</CardTitle>
                  {site.url && <CardDescription>{site.url}</CardDescription>}
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                    You{' '}
                    <span
                      className="font-semibold text-blue-700"
                    >
                      {site.type === 'owned' ? 'OWN' : 'MODERATE'}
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
      </main>
    </>
  );
}