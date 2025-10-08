"use client";

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { CheckCircle, MessageSquare, Settings, BarChart3, Users, X, ArrowLeft, ArrowRight, UserX, BookOpen } from 'lucide-react';

interface OnboardingStep {
  title: string;
  description: string;
  content: string;
  icon: React.ElementType;
  targetSelector?: string;
  autoClick?: boolean;
  mobileContent?: string;
}

interface CustomOnboardingProps {
  isActive: boolean;
  onComplete: () => void;
}

const onboardingSteps: OnboardingStep[] = [
  {
    title: "Welcome! 🎉",
    description: "Your comment system is ready",
    content: "Your website has been successfully created! This is your central hub for managing all comment-related activities. Let's take a quick tour of the key features.",
    mobileContent: "Welcome to your dashboard! Let's quickly show you the main features.",
    icon: CheckCircle,
  },
  {
    title: "Navigation Menu",
    description: "Access all sections",
    content: "Use the sidebar to navigate between different sections. Each section helps you manage different aspects of your comment system - from moderation to analytics.",
    mobileContent: "Tap the menu items to navigate between sections.",
    icon: MessageSquare,
    targetSelector: '.onboarding-navigation',
  },
  {
    title: "Moderate Comments",
    description: "Review and manage comments",
    content: "This is where you'll spend most of your time. Review, approve, reject, or delete comments. You can also set up automated moderation rules to save time.",
    mobileContent: "Your main workspace for reviewing and managing comments.",
    icon: MessageSquare,
    targetSelector: '.onboarding-moderation',
    autoClick: true,
  },
  {
    title: "Moderated Users",
    description: "Manage users",
    content: "Keep track of users who have been moderated, banned, or flagged. Maintain a healthy community by managing user behavior effectively.",
    mobileContent: "Track and manage users who need attention.",
    icon: UserX,
    targetSelector: '.onboarding-moderated-users',
    autoClick: true,
  },
  {
    title: "Analytics",
    description: "Track engagement",
    content: "Monitor your comment engagement, see user activity patterns, and get insights into how your community is growing over time.",
    mobileContent: "View engagement stats and community growth insights.",
    icon: BarChart3,
    targetSelector: '.onboarding-analytics',
    autoClick: true,
  },
  {
    title: "Settings",
    description: "Configure your system",
    content: "Customize your comment system here. Set moderation preferences, manage notifications, get your integration code, and control the appearance of your comments.",
    mobileContent: "Customize your comment system and get integration code.",
    icon: Settings,
    targetSelector: '.onboarding-settings',
    autoClick: true,
  },
  {
    title: "User Management",
    description: "Manage permissions",
    content: "Handle user permissions, invite moderators, and manage user-related settings for your website. Keep your community organized and well-moderated.",
    mobileContent: "Manage user permissions and invite moderators.",
    icon: Users,
    targetSelector: '.onboarding-users',
    autoClick: true,
  },
  {
    title: "Website Rules",
    description: "Manage website rules",
    content: "Create your own set of rules that will be displayed in your comment sections for your users to abide by.",
    mobileContent: "Create your own set of rules.",
    icon: BookOpen,
    targetSelector: '.onboarding-rules',
    autoClick: true,
  },
];

export function CustomOnboarding({ isActive, onComplete }: CustomOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [highlightedElement, setHighlightedElement] = useState<HTMLElement | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isActive) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [isActive]);

  useEffect(() => {
    if (!isActive) {
      if (highlightedElement) {
        highlightedElement.style.boxShadow = '';
        highlightedElement.style.borderRadius = '';
        highlightedElement.style.transition = '';
        highlightedElement.style.position = '';
        highlightedElement.style.zIndex = '';
      }
      return;
    }

    const step = onboardingSteps[currentStep];
    
    if (highlightedElement) {
      highlightedElement.style.boxShadow = '';
      highlightedElement.style.borderRadius = '';
      highlightedElement.style.transition = '';
      highlightedElement.style.position = '';
      highlightedElement.style.zIndex = '';
    }

    if (step.targetSelector) {
      const element = document.querySelector(step.targetSelector) as HTMLElement;
      if (element) {
        setHighlightedElement(element);
        
        // Scroll first, then highlight and click
        // On mobile, scroll with offset to account for bottom sheet
        const scrollOptions: ScrollIntoViewOptions = isMobile 
          ? { behavior: 'smooth', block: 'start', inline: 'nearest' }
          : { behavior: 'smooth', block: 'center', inline: 'nearest' };
        
        setTimeout(() => {
          element.scrollIntoView(scrollOptions);
          
          // On mobile, add extra offset to prevent overlap with bottom sheet
          if (isMobile) {
            const offset = -150; // Adjust based on bottom sheet height
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset + offset;
            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        }, 200);
        
        // Apply highlight after scroll starts
        setTimeout(() => {
          element.style.boxShadow = isMobile 
            ? '0 0 0 3px rgba(99, 102, 241, 0.6), 0 0 15px rgba(99, 102, 241, 0.4)' 
            : '0 0 0 4px rgba(99, 102, 241, 0.5), 0 0 20px rgba(99, 102, 241, 0.3)';
          element.style.borderRadius = '8px';
          element.style.transition = 'box-shadow 0.3s ease, border-radius 0.3s ease';
          element.style.position = 'relative';
          element.style.zIndex = '30';
        }, 500);
        
        // Auto-click after everything settles
        if (step.autoClick) {
          setTimeout(() => element.click(), 800);
        }
      }
    } else {
      setHighlightedElement(null);
    }
  }, [currentStep, isActive, isMobile, highlightedElement]);

  const handleComplete = useCallback(() => {
    if (isTransitioning) return;
    setIsVisible(false);
    setTimeout(() => {
      if (highlightedElement) {
        highlightedElement.style.boxShadow = '';
        highlightedElement.style.borderRadius = '';
        highlightedElement.style.transition = '';
        highlightedElement.style.position = '';
        highlightedElement.style.zIndex = '';
      }
      onComplete();
      setCurrentStep(0);
    }, 300);
  }, [highlightedElement, onComplete, isTransitioning]);

  const handleNext = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => setIsTransitioning(false), 500);
    
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  }, [currentStep, isTransitioning, handleComplete]);

  const handlePrevious = useCallback(() => {
    if (isTransitioning || currentStep === 0) return;
    setIsTransitioning(true);
    setTimeout(() => setIsTransitioning(false), 500);
    setCurrentStep(currentStep - 1);
  }, [currentStep, isTransitioning]);

  const handleSkip = useCallback(() => {
    if (isTransitioning) return;
    handleComplete();
  }, [handleComplete, isTransitioning]);

  // Keyboard navigation (desktop only)
  useEffect(() => {
    if (!isActive || isMobile) return; // Disable keyboard nav on mobile

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleSkip();
      } else if (event.key === 'ArrowRight') {
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        handlePrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, isMobile, handleSkip, handleNext, handlePrevious]);

  if (!isActive && !isVisible) return null;

  const currentStepData = onboardingSteps[currentStep];
  const Icon = currentStepData.icon;

  return (
    <>
      {/* Mobile: Ultra-compact bottom sheet */}
      {isMobile ? (
        <>
          {/* Backdrop overlay - subtle dimming without blur */}
          <div 
            className={`fixed inset-0 bg-black/10 z-40 transition-opacity duration-300 ${
              isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            onClick={handleSkip}
          />
          
          {/* Bottom sheet */}
          <div 
            className={`fixed bottom-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out ${
              isVisible ? 'translate-y-0' : 'translate-y-full'
            }`}
            style={{
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              maxHeight: '40vh',
            }}
          >
            <Card className="rounded-t-2xl rounded-b-none border-t-2 border-x-0 border-b-0 shadow-2xl overflow-hidden">
              <CardContent className="p-4 space-y-3 max-h-[40vh] overflow-y-auto">
                {/* Header: Progress + X button */}
                <div className="flex justify-between items-center flex-shrink-0">
                  <Badge variant="secondary" className="text-xs px-2 py-1">
                    {currentStep + 1} of {onboardingSteps.length}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleSkip} 
                    className="h-7 w-7 p-0 flex-shrink-0"
                    disabled={isTransitioning}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Short description only */}
                <p className="text-sm text-foreground font-medium text-center leading-relaxed px-2 flex-shrink-0">
                  {currentStepData.mobileContent || currentStepData.content}
                </p>
                
                {/* Progress bar */}
                <div className="w-full bg-muted rounded-full h-2 flex-shrink-0">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentStep + 1) / onboardingSteps.length) * 100}%` }}
                  />
                </div>
                
                {/* Buttons */}
                <div className="flex gap-2 flex-shrink-0">
                  <Button 
                    variant="outline" 
                    onClick={handleSkip} 
                    className="flex-1 h-10 text-sm"
                    disabled={isTransitioning}
                  >
                    Skip
                  </Button>
                  <Button 
                    onClick={handleNext} 
                    className="flex-1 h-10 text-sm"
                    disabled={isTransitioning}
                  >
                    {isTransitioning ? (
                      '...'
                    ) : currentStep === 0 ? (
                      "Got it!"
                    ) : currentStep < onboardingSteps.length - 1 ? (
                      "Next"
                    ) : (
                      'Done!'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      ) : (
        /* Desktop: Bottom-left positioned modal */
        <div 
          className={`fixed bottom-6 left-6 z-50 w-80 max-w-[90vw] transition-all duration-300 ease-in-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <Card className="shadow-2xl border-2">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start mb-3">
                <Badge variant="secondary" className="text-xs">
                  {currentStep + 1} of {onboardingSteps.length}
                </Badge>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleSkip} 
                  className="h-6 w-6 p-0"
                  disabled={isTransitioning}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10 flex-shrink-0">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="text-sm leading-tight">{currentStepData.title}</CardTitle>
                  <CardDescription className="text-xs mt-1">{currentStepData.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                {currentStepData.content}
              </p>
              
              <div className="flex justify-center space-x-1">
                {onboardingSteps.map((_, index) => (
                  <div
                    key={index}
                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                      index === currentStep ? 'bg-primary' : index < currentStep ? 'bg-primary/50' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={handleSkip} 
                  size="sm"
                  className="flex-1 text-xs h-8"
                  disabled={isTransitioning}
                >
                  Skip
                </Button>
                {currentStep > 0 && (
                  <Button 
                    variant="outline" 
                    onClick={handlePrevious}
                    size="sm"
                    className="h-8 w-8 p-0"
                    disabled={isTransitioning}
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </Button>
                )}
                <Button 
                  onClick={handleNext} 
                  size="sm"
                  className="flex-1 text-xs h-8"
                  disabled={isTransitioning}
                >
                  {isTransitioning ? (
                    '...'
                  ) : currentStep === 0 ? (
                    "Got it!"
                  ) : currentStep < onboardingSteps.length - 1 ? (
                    <>
                      Next <ArrowRight className="ml-1 h-3 w-3" />
                    </>
                  ) : (
                    'Done!'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}