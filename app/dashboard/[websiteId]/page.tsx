"use client";

import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useMemo } from 'react';
import { Header } from '@/components/Header';
import { MessageSquare, BarChart3, Settings, Users, ArrowLeft, UserX } from 'lucide-react';
import ModerateCommentsDashboard from '@/components/dashboard/ModerateCommentsDashboard';
import AnalyticsDashboard from '@/components/dashboard/AnalyticsDashboard';
import SiteSettingsDashboard from '@/components/dashboard/SiteSettingsDashboard';
import UserManagementDashboard from '@/components/user-management-dashboard';
import ModeratedUsersDashboard from '@/components/dashboard/ModeratedUsersDashboard';
import { Website, DashboardNavItem } from '@/components/types/dashboard';

// Move dummy data to a separate file later if needed
const dummyWebsites: Website[] = [
  { id: 'anikuro', name: 'Anikuro', url: 'https://anikuro.ru', data: "Blog specific data..." },
  { id: 'dummy-1', name: 'Dummy Project Alpha', url: 'https://dummy-alpha.example.com', data: "Alpha project details..." },
];

export default function WebsiteDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const nextSearchParams = useSearchParams();
  
  const [websiteDetails, setWebsiteDetails] = useState<Website | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  
  const websiteId = params.websiteId as string;

  const dashboardNavItems: DashboardNavItem[] = useMemo(() => [
    { name: 'Moderate Comments', icon: MessageSquare, content: <ModerateCommentsDashboard websiteName={websiteDetails?.name} />, pathSuffix: 'comments' },
        { name: 'Moderated Users', icon: UserX, content: <ModeratedUsersDashboard websiteName={websiteDetails?.name} />, pathSuffix: 'moderated-users' },
    { name: 'Analytics', icon: BarChart3, content: <AnalyticsDashboard websiteName={websiteDetails?.name} />, pathSuffix: 'analytics' },
    { name: 'Site Settings', icon: Settings, content: <SiteSettingsDashboard websiteName={websiteDetails?.name} />, pathSuffix: 'settings' },
    { name: 'User Management', icon: Users, content: <UserManagementDashboard websiteId={websiteId} userData={userData} />, pathSuffix: 'users' },
  ], [websiteId, userData, websiteDetails?.name]);
  
  const [activeDashboardSectionName, setActiveDashboardSectionName] = useState<string>(() => 
    dashboardNavItems.length > 0 ? dashboardNavItems[0].name : ''
  );

  const contentToDisplay = useMemo(() => {
    if (isLoading || !websiteDetails || !activeDashboardSectionName || dashboardNavItems.length === 0) {
      return null; 
    }
    const item = dashboardNavItems.find(navItem => navItem.name === activeDashboardSectionName);
    return item?.content;
  }, [isLoading, websiteDetails, activeDashboardSectionName, dashboardNavItems]);

  // URL sync effect
  useEffect(() => {
    if (dashboardNavItems.length === 0 || isLoading) {
      return;
    }

    const sectionQuery = nextSearchParams.get('section');
    const targetNavItem = dashboardNavItems.find(item => item.pathSuffix === sectionQuery);
    let newActiveName = dashboardNavItems[0].name;

    if (targetNavItem) {
      newActiveName = targetNavItem.name;
    }

    if (activeDashboardSectionName !== newActiveName) {
      setActiveDashboardSectionName(newActiveName);
    }
  }, [nextSearchParams, dashboardNavItems, isLoading, activeDashboardSectionName]);

  // Fetch website details
  useEffect(() => {
    if (websiteId) {
      setIsLoading(true);
      const foundWebsite = dummyWebsites.find(site => site.id === websiteId);
      setTimeout(() => { 
        if (foundWebsite) {
          setWebsiteDetails(foundWebsite);
        } else {
          setWebsiteDetails(null);
        }
        setIsLoading(false);
      }, 500);
    } else {
      setIsLoading(false); 
      setWebsiteDetails(null);
    }
  }, [websiteId]);

  const handleGoBackToSelection = () => {
    router.push('/dashboard'); 
  };

  const handleNavClick = (itemName: string, pathSuffix: string) => {
    router.push(`/dashboard/${websiteId}?section=${pathSuffix}`, { scroll: false });
  };

  if (isLoading) {
    return (
      <>
        <Header setUserDataOutside={setUserData} />
        <main className="container mx-auto p-4 md:p-8 text-center mt-14">
          <p>Loading website dashboard...</p>
        </main>
      </>
    );
  }

  if (!websiteDetails) {
    return (
      <>
        <Header setUserDataOutside={setUserData} />
        <main className="container mx-auto p-4 md:p-8 mt-14">
          <Button onClick={handleGoBackToSelection} variant="outline" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Website Selection
          </Button>
          <h1 className="text-2xl font-semibold text-red-600">Website Not Found</h1>
          <p>The website you are looking for does not exist or could not be loaded.</p>
        </main>
      </>
    );
  }

  return (
    <>
      <Header setUserDataOutside={setUserData} />
      <main className="flex-1 py-10 md:py-12 mt-2">
        <div className="container px-4 md:px-6">
          <div className="mb-8">
            <Button onClick={handleGoBackToSelection} variant="outline" className="mb-4 text-sm">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to All Websites
            </Button>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
              Dashboard: {websiteDetails.name}
            </h1>
            {websiteDetails.url && (
              <a 
                href={websiteDetails.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-sm text-blue-600 hover:underline"
              >
                {websiteDetails.url}
              </a>
            )}
          </div>

          <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
            <aside className="md:w-1/4 lg:w-1/5">
              <nav className="bg-card p-4 rounded-lg shadow-lg border border-border flex flex-col space-y-2">
                {dashboardNavItems.map((item) => {
                  const isActive = activeDashboardSectionName === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      className={`
                        w-full flex items-center justify-start px-3 py-2 rounded-md text-sm font-medium
                        transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                        ${
                          isActive
                            ? 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                            : 'hover:bg-accent hover:text-accent-foreground'
                        }
                      `}
                      onClick={() => handleNavClick(item.name, item.pathSuffix)}
                    >
                      <item.icon className={`mr-2 h-4 w-4 ${isActive ? "text-secondary-foreground" : "text-muted-foreground group-hover:text-accent-foreground"}`} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>
            <div className="flex-1 md:w-3/4 lg:w-4/5">
              {contentToDisplay || <p className="text-muted-foreground text-center p-8">Loading section content or select a section...</p>}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}