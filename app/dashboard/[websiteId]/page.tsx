"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useMemo } from 'react';
import { Header } from '@/components/Header';
import { MessageSquare, BarChart3, Settings, Users, ArrowLeft, UserX } from 'lucide-react';
import { BookOpen, Copy, Check, ExternalLink } from 'lucide-react';
import ModerateCommentsDashboard from '@/components/dashboard/ModerateCommentsDashboard';
import AnalyticsDashboard from '@/components/dashboard/AnalyticsDashboard';
import SiteSettingsDashboard from '@/components/dashboard/SiteSettingsDashboard';
import UserManagementDashboard from '@/components/user-management-dashboard';
import ModeratedUsersDashboard from '@/components/dashboard/ModeratedUsersDashboard';
import { Website, DashboardNavItem } from '@/components/types/dashboard';
import { CustomOnboarding } from '@/components/CustomOnboarding';
import { IntegrationGuide } from '@/components/IntegrationGuide';

// Move dummy data to a separate file later if needed
const dummyWebsites: Website[] = [
  { id: 'anikuro', name: 'Anikuro', url: 'https://anikuro.ru', data: "Blog specific data..." },
  { id: 'dummy-1', name: 'Dummy Project Alpha', url: 'https://dummy-alpha.example.com', data: "Alpha project details..." },
];

export default function WebsiteDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const nextSearchParams = useSearchParams();

  const [showIntegrationGuide, setShowIntegrationGuide] = useState(false);
  
  const [websiteDetails, setWebsiteDetails] = useState<Website | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  // ADD THIS LINE: New state for onboarding
  const [showOnboarding, setShowOnboarding] = useState(false);
  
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

  useEffect(() => {
    // Check if this is a new website (from the create page) OR if it's the anikuro dummy site
    const isOnboarding = nextSearchParams.get('onboarding') === 'true' || websiteId === 'anikuro';
    
    // Also check if user hasn't seen onboarding for this website yet
    const hasSeenOnboarding = localStorage.getItem(`onboarding-completed-${websiteId}`) === 'true';
    
    if (isOnboarding && !isLoading && websiteDetails && !hasSeenOnboarding) {
      setShowOnboarding(true);
      // Clean up the URL if it has onboarding parameter
      if (nextSearchParams.get('onboarding') === 'true') {
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, [nextSearchParams, isLoading, websiteDetails, websiteId]);

  // ADD THIS: Onboarding completion handler
  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    // Store that user has seen onboarding for this website
    localStorage.setItem(`onboarding-completed-${websiteId}`, 'true');
  };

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
          {/* Header section */}
          <div className="mb-8 onboarding-welcome">
            <Button onClick={handleGoBackToSelection} variant="outline" className="mb-4 text-sm">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to All Websites
            </Button>
            
            <Button 
              onClick={() => setShowOnboarding(true)} 
              variant="secondary" 
              className="mb-4 ml-2 text-sm"
            >
              🧪 Test Onboarding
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

          {/* NEW: Get Started Section */}
          <div className="mb-8">
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-800">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                      <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-1">
                        Ready to add comments to your website?
                      </h3>
                      <p className="text-sm text-blue-700 dark:text-blue-300 mb-2">
                        Follow our simple integration guide to add the comment system to your website in just a few minutes.
                      </p>
                      <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400">
                        <span>✨ Easy copy-paste integration</span>
                        <span>•</span>
                        <span>⚡ Works with any website</span>
                        <span>•</span>
                        <span>🎨 Fully customizable</span>
                      </div>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setShowIntegrationGuide(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
                  >
                    <BookOpen className="mr-2 h-4 w-4" />
                    Get Started
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
            {/* ADD onboarding-navigation CLASS HERE */}
            <aside className="md:w-1/4 lg:w-1/5 onboarding-navigation">
              <nav className="bg-card p-4 rounded-lg shadow-lg border border-border flex flex-col space-y-2">
                {dashboardNavItems.map((item) => {
                  const isActive = activeDashboardSectionName === item.name;
                  
                  // ADD THIS: onboarding classes based on section
                  let onboardingClass = '';
                  if (item.name === 'Moderate Comments') onboardingClass = 'onboarding-moderation';
                  else if (item.name === 'Moderated Users') onboardingClass = 'onboarding-moderated-users';
                  else if (item.name === 'Site Settings') onboardingClass = 'onboarding-settings';
                  else if (item.name === 'Analytics') onboardingClass = 'onboarding-analytics';
                  else if (item.name === 'User Management') onboardingClass = 'onboarding-users';
                  
                  return (
                    <button
                      key={item.name}
                      type="button"
                      className={`
                        w-full flex items-center justify-start px-3 py-2 rounded-md text-sm font-medium
                        transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                        ${onboardingClass}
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
            {/* ADD onboarding-content CLASS HERE */}
            <div className="flex-1 md:w-3/4 lg:w-4/5 onboarding-content">
              {contentToDisplay || <p className="text-muted-foreground text-center p-8">Loading section content or select a section...</p>}
            </div>
          </div>
        </div>

        <CustomOnboarding 
          isActive={showOnboarding} 
          onComplete={handleOnboardingComplete} 
        />

        <IntegrationGuide 
          isActive={showIntegrationGuide} 
          onClose={() => setShowIntegrationGuide(false)}
          websiteName={websiteDetails.name}
          websiteId={websiteId}
        />
      </main>
    </>
  );
}