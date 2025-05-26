"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle } from 'lucide-react';
import { Header } from '@/components/Header'; // Import the Header component

// ... (dummyWebsites and Website interface remain the same) ...
const dummyWebsites = [
  { id: '1', name: 'My Awesome Blog', url: 'https://awesomeblog.com' },
  { id: 'dummy-1', name: 'Dummy Project Alpha', url: 'https://dummy-alpha.example.com' },
];

interface Website {
  id: string;
  name: string;
  url?: string;
}


export default function DashboardPage() {
  const router = useRouter();
  const [selectedWebsite, setSelectedWebsite] = useState<Website | null>(null);
  const [managedWebsites, setManagedWebsites] = useState<Website[]>(dummyWebsites);

  const handleSelectWebsite = (website: Website) => {
    setSelectedWebsite(website);
    router.push(`/dashboard/${website.id}`);
  };

  const handleCreateNewWebsite = () => {
    console.log('Navigate to create new website page/modal');
    alert("Create new website functionality to be implemented!");
  };

  // The conditional rendering for selectedWebsite might be removed if navigation is immediate
  // For now, let's assume it might still be shown briefly or if navigation fails.
  if (selectedWebsite) {
    return (
      <>
        <Header /> {/* Add Header here */}
        <div className="container mx-auto p-4 md:p-8 mt-14"> {/* Add mt-14 or similar for header height */}
          <Button onClick={() => setSelectedWebsite(null)} variant="outline" className="mb-4">
            &larr; Back to Website Selection
          </Button>
          <h1 className="text-3xl font-bold mb-6">Dashboard for: {selectedWebsite.name}</h1>
          <p>Welcome to the dashboard for {selectedWebsite.name}. More content coming soon!</p>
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

        {managedWebsites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {managedWebsites.map((site) => (
              <Card 
                key={site.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleSelectWebsite(site)}
              >
                <CardHeader>
                  <CardTitle>{site.name}</CardTitle>
                  {site.url && <CardDescription>{site.url}</CardDescription>}
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Click to view dashboard.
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