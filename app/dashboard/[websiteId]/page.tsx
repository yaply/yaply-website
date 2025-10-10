"use client";

import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useEffect, useState, useMemo, useCallback, Suspense } from 'react';
import { Header } from '@/components/Header';
import { MessageSquare, BarChart3, Settings, Users, ArrowLeft, UserX, BookOpen } from 'lucide-react';
import ModerateCommentsDashboard from '@/components/dashboard/ModerateCommentsDashboard';
import AnalyticsDashboard from '@/components/dashboard/AnalyticsDashboard';
import SiteSettingsDashboard from '@/components/dashboard/SiteSettingsDashboard';
import UserManagementDashboard from '@/components/dashboard/user-management-dashboard';
import ModeratedUsersDashboard from '@/components/dashboard/ModeratedUsersDashboard';
import IntegrationGuideDashboard from '@/components/dashboard/IntegrationGuideDashboard';
import WebsiteRules from "@/components/dashboard/WebsiteRules";
import { Website, DashboardNavItem } from '@/components/types/dashboard';
import { CustomOnboarding } from '@/components/CustomOnboarding';

interface LoggedInUserProfile {
  userId: string;
  userName: string | null; 
  userDisplayName: string | null; 
  userPfp: string | null;
  hasNotifications?: boolean;
}

// Define shared UserData interface for dashboard components
interface DashboardUserData {
  userId: string;
  userName: string;
  userDisplayName: string;
  userPfp?: string;
}

export default function WebsiteDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const nextSearchParams = useSearchParams();

  const [websiteDetails, setWebsiteDetails] = useState<Website | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState<LoggedInUserProfile | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  // Integration Guide States
  const [hasSeenIntegration, setHasSeenIntegration] = useState(false);
  const [showIntegrationDashboard, setShowIntegrationDashboard] = useState(false);
  
  const websiteId = params.websiteId as string;

  const [isWebsiteOwner, setIsWebsiteOwner] = useState<boolean>(false);

  // MOVE ALL EVENT HANDLERS BEFORE useMemo
  const handleGoBackToSelection = () => {
    router.push('/dashboard'); 
  };

  const handleNavClick = (itemName: string, pathSuffix: string) => {
    router.push(`/dashboard/${websiteId}?section=${pathSuffix}`, { scroll: false });
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    localStorage.setItem(`onboarding-completed-${websiteId}`, 'true');
    
    // After onboarding, redirect to integration guide/setup guide
    const hasCompletedIntegration = localStorage.getItem(`integration-completed-${websiteId}`) === 'true';
    if (!hasCompletedIntegration) {
      setShowIntegrationDashboard(true);
      router.push(`/dashboard/${websiteId}?section=integration`, { scroll: false });
    }
  };

  const handleIntegrationComplete = useCallback(() => {
    setShowIntegrationDashboard(false);
    setHasSeenIntegration(true);
    localStorage.setItem(`integration-completed-${websiteId}`, 'true');
    // Navigate back to first main section - we'll handle this in a separate effect
    router.push(`/dashboard/${websiteId}?section=comments`, { scroll: false });
  }, [websiteId, router]);

  // NOW define the useMemo hook AFTER all handlers are declared
  const dashboardNavItems: DashboardNavItem[] = useMemo(() => {
    // Convert LoggedInUserProfile to DashboardUserData format, or use undefined if null
    const convertedUserData: DashboardUserData | undefined = userData ? {
      userId: userData.userId,
      userName: userData.userName || '',
      userDisplayName: userData.userDisplayName || '',
      userPfp: userData.userPfp || undefined,
    } : undefined;

    const baseItems = [
      { 
        name: 'Moderate Comments', 
        icon: MessageSquare, 
        content: <ModerateCommentsDashboard websiteName={websiteDetails?.name} websiteId={websiteId} userData={convertedUserData} />, 
        pathSuffix: 'comments' 
      },
      { 
        name: 'Moderated Users', 
        icon: UserX, 
        content: <ModeratedUsersDashboard websiteName={websiteDetails?.name} userData={convertedUserData} />, 
        pathSuffix: 'moderated-users' 
      },
      { 
        name: 'Analytics', 
        icon: BarChart3, 
        content: <AnalyticsDashboard websiteName={websiteDetails?.name} websiteId={websiteId} />, 
        pathSuffix: 'analytics' 
      },
      { 
        name: 'User Management', 
        icon: Users, 
        content: <UserManagementDashboard websiteId={websiteId} userData={convertedUserData} />, 
        pathSuffix: 'users' 
      },

      // ✅ Conditionally add these only if the user owns the website
      ...(isWebsiteOwner
        ? [
            { 
              name: 'Site Settings', 
              icon: Settings, 
              content: <SiteSettingsDashboard websiteName={websiteDetails?.name} />, 
              pathSuffix: 'settings' 
            },
            { 
              name: 'Website Rules', 
              icon: BookOpen, 
              content: <WebsiteRules websiteName={websiteDetails?.name} websiteId={websiteId} />, 
              pathSuffix: 'rules' 
            }
          ]
        : [])
    ];
    
    // Add Integration Guide as a dashboard section when needed
    if (showIntegrationDashboard) {
      baseItems.unshift({
        name: 'Integration Guide',
        icon: BookOpen,
        content: <IntegrationGuideDashboard 
          websiteName={websiteDetails?.name} 
          websiteId={websiteId} 
          websiteUrl={websiteDetails?.url || "yaply.chat"}
          onComplete={handleIntegrationComplete} 
        />,
        pathSuffix: 'integration'
      });
    }

    return baseItems;
  }, [websiteId, userData, websiteDetails?.name, websiteDetails?.url, showIntegrationDashboard, handleIntegrationComplete]);
  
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

  // Check if user has seen integration and set default
  useEffect(() => {
    if (!isWebsiteOwner) return;

    const hasCompletedIntegration = localStorage.getItem(`integration-completed-${websiteId}`) === 'true';
    
    setHasSeenIntegration(hasCompletedIntegration);
    
    // If integration is not completed, show it by default
    if (!hasCompletedIntegration) {
      setShowIntegrationDashboard(true);
    }
  }, [websiteId, isWebsiteOwner]);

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
    // Also check if user hasn't seen onboarding for this website yet
    const hasSeenOnboarding = localStorage.getItem(`onboarding-completed-${websiteId}`) === 'true';
    
    if (!isLoading && websiteDetails && !hasSeenOnboarding) {
      setShowOnboarding(true);
      // Clean up the URL if it has onboarding parameter
      if (nextSearchParams.get('onboarding') === 'true') {
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, [nextSearchParams, isLoading, websiteDetails, websiteId]);

  // Fetch website details
  useEffect(() => {
    if (websiteId) {
      setIsLoading(true);

      // Try to fetch from backend
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/list`, {
        method: 'GET',
        credentials: 'include',
      })
        .then(async (res) => {
          if (!res.ok) throw new Error('Failed to fetch');
          const data = await res.json();
          const { ownedWebsites = [], adminWebsites = [], moderatedWebsites = [] } = data;

          // Find website in owned or moderated
          const allWebsites = [...ownedWebsites, ...adminWebsites, ...moderatedWebsites];
          const backendWebsite = allWebsites.find((site: Website) => site.id === websiteId);

          if (backendWebsite) {
            setWebsiteDetails(backendWebsite);
            setIsWebsiteOwner(!!ownedWebsites.find((site: Website) => site.id === websiteId) || !!adminWebsites.find((site: Website) => site.id === websiteId));
          } else {
            setWebsiteDetails(null);
            setIsWebsiteOwner(false);
          }
        })
        .catch(() => {
          // fallback to dummy
          setWebsiteDetails(null);
          setIsWebsiteOwner(false);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false); 
      setWebsiteDetails(null);
    }
  }, [websiteId]);

  if (isLoading) {
    return (
      <>
        <Suspense fallback={<div>Loading...</div>}>
          <Header setUserDataOutside={setUserData} />
        </Suspense>
        <main className="container mx-auto p-4 md:p-8 text-center mt-14">
          <p>Loading website dashboard...</p>
        </main>
      </>
    );
  }

  if (!websiteDetails) {
    return (
      <>
        <Suspense fallback={<div>Loading...</div>}>
          <Header setUserDataOutside={setUserData} />
        </Suspense>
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
      <Suspense fallback={<div>Loading...</div>}>
        <Header setUserDataOutside={setUserData} />
      </Suspense>
      <main className="flex-1 py-10 md:py-12 mt-2">
        <div className="container px-4 md:px-6">
          {/* Header section */}
          <div className="mb-8 onboarding-welcome">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Button onClick={handleGoBackToSelection} variant="outline" className="text-sm">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to All Websites
              </Button>
            </div>
            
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
            {/* Navigation Sidebar */}
            <aside className="md:w-1/4 lg:w-1/5 onboarding-navigation">
              {/* Integration Guide Container - Show above main nav when active and not completed */}
              {showIntegrationDashboard && !hasSeenIntegration && (
                <nav className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-800 p-3 rounded-lg shadow-lg border mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium text-blue-900 dark:text-blue-100">Integration Guide</span>
                    <span className="px-1.5 py-0.5 text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">
                      Active
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`
                      w-full flex items-center justify-start px-3 py-2 rounded-md text-sm font-medium
                      transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                      onboarding-integration
                      ${
                        activeDashboardSectionName === 'Integration Guide'
                          ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100 hover:bg-blue-200 dark:hover:bg-blue-900/50'
                          : 'hover:bg-blue-100 dark:hover:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                      }
                    `}
                    onClick={() => handleNavClick('Integration Guide', 'integration')}
                  >
                    <BookOpen className="mr-2 h-4 w-4" />
                    <span>Setup Guide</span>
                  </button>
                </nav>
              )}

              {/* Main Navigation */}
              <nav className="bg-card p-4 rounded-lg shadow-lg border border-border flex flex-col space-y-2">
                {dashboardNavItems
                  .filter(item => item.name !== 'Integration Guide') // Always exclude Integration Guide from main nav
                  .map((item) => {
                    const isActive = activeDashboardSectionName === item.name;
                    
                    // Onboarding classes based on section
                    let onboardingClass = '';
                    if (item.name === 'Moderate Comments') onboardingClass = 'onboarding-moderation';
                    else if (item.name === 'Moderated Users') onboardingClass = 'onboarding-moderated-users';
                    else if (item.name === 'Site Settings') onboardingClass = 'onboarding-settings';
                    else if (item.name === 'Analytics') onboardingClass = 'onboarding-analytics';
                    else if (item.name === 'User Management') onboardingClass = 'onboarding-users';
                    else if (item.name === 'Website Rules') onboardingClass = 'onboarding-rules';
                    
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

              {/* Integration Guide Container - Show below main nav when completed */}
              {hasSeenIntegration && (
                <nav className="bg-muted/30 p-3 rounded-lg border border-border mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">Integration Guide</span>
                    <span className="px-1.5 py-0.5 text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">
                      ✓ Complete
                    </span>
                  </div>
                  <button
                    type="button"
                    className="w-full flex items-center justify-start px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    onClick={() => {
                      setShowIntegrationDashboard(true);
                      handleNavClick('Integration Guide', 'integration');
                    }}
                  >
                    <BookOpen className="mr-2 h-4 w-4" />
                    <span>View Guide</span>
                  </button>
                </nav>
              )}
            </aside>

            {/* Main Content */}
            <div className="flex-1 md:w-3/4 lg:w-4/5 onboarding-content">
              {contentToDisplay || <p className="text-muted-foreground text-center p-8">Loading section content or select a section...</p>}
            </div>
          </div>
        </div>

        <CustomOnboarding 
          isActive={showOnboarding} 
          onComplete={handleOnboardingComplete} 
        />
      </main>
    </>
  );
}