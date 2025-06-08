"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Copy, Check, ChevronLeft, ChevronRight, ExternalLink, Code, Globe, Zap } from 'lucide-react';

interface IntegrationGuideDashboardProps {
  websiteName?: string;
  websiteId?: string;
  onComplete?: () => void;
}



const IntegrationGuideDashboard = ({ websiteName, websiteId, onComplete }: IntegrationGuideDashboardProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});

  // Move these BEFORE the steps array
  const scriptCode = `<!-- Yaply Comments Script -->
<script src="https://cdn.yaply.com/comments.js"></script>
<script>
  Yaply.init({
    siteId: '${websiteId}',
    theme: 'auto' // 'light', 'dark', or 'auto'
  });
</script>`;

  const containerCode = `<!-- Place this where you want comments to appear -->
<div id="yaply-comments" data-page-id="unique-page-identifier"></div>`;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates(prev => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [key]: false }));
      }, 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleComplete = () => {
    localStorage.setItem(`integration-completed-${websiteId}`, 'true');
    onComplete?.();
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // NOW define the steps array
  const steps = [
    {
      title: "Choose Your Platform",
      icon: Globe,
      description: "Select how you want to integrate comments into your website",
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Choose the integration method that works best for your website:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-2 border-blue-200 bg-blue-50/30 dark:border-blue-800 dark:bg-blue-950/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Code className="h-5 w-5 text-blue-600" />
                  <h4 className="font-semibold">HTML/JavaScript</h4>
                  <Badge variant="secondary">Recommended</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Simple script tag - works with any website, blog, or CMS
                </p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• WordPress, Squarespace, Wix</li>
                  <li>• Static sites, HTML pages</li>
                  <li>• Any website with HTML access</li>
                </ul>
              </CardContent>
            </Card>
            
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-5 w-5 text-green-600" />
                  <h4 className="font-semibold">React/Vue/Angular</h4>
                  <Badge variant="outline">Advanced</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Component library for modern frameworks
                </p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• React, Vue, Angular apps</li>
                  <li>• Next.js, Nuxt.js projects</li>
                  <li>• Custom implementations</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )
    },
    {
      title: "Copy the Code",
      icon: Copy,
      description: "Add this script to your website's HTML",
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-muted/50 rounded-lg border border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">HTML Script Tag</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleCopy('script', scriptCode)}
                className="h-7"
              >
                {copiedStates.script ? (
                  <>
                    <Check className="mr-1 h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1 h-3 w-3" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <pre className="text-xs bg-background p-3 rounded border overflow-x-auto">
              <code>{scriptCode}</code>
            </pre>
          </div>
          
          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Where to place this code:</h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>• Just before the closing <code>&lt;/body&gt;</code> tag</li>
              <li>• On every page where you want comments</li>
              <li>• Or in your site's footer template</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      title: "Add Comment Containers",
      icon: Code,
      description: "Place comment sections where you want them",
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Add this div wherever you want comments to appear on your pages:
          </p>
          
          <div className="p-4 bg-muted/50 rounded-lg border border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Comment Container</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleCopy('container', containerCode)}
                className="h-7"
              >
                {copiedStates.container ? (
                  <>
                    <Check className="mr-1 h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-1 h-3 w-3" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <pre className="text-xs bg-background p-3 rounded border overflow-x-auto">
              <code>{containerCode}</code>
            </pre>
          </div>
          
          <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
            <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">Pro Tips:</h4>
            <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
              <li>• Use unique <code>data-page-id</code> for each page (e.g., post ID, URL slug)</li>
              <li>• Place after your main content for best user experience</li>
              <li>• The container will automatically expand to fit comments</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      title: "Test & Launch",
      icon: Check,
      description: "Verify everything works and you're done!",
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20 rounded-lg border border-green-200 dark:border-green-800">
            <h4 className="font-medium text-green-900 dark:text-green-100 mb-3">🎉 Almost there!</h4>
            <p className="text-sm text-green-700 dark:text-green-300 mb-4">
              Your comment system is now ready. Here's what to check:
            </p>
            <ul className="text-sm text-green-700 dark:text-green-300 space-y-2">
              <li className="flex items-start gap-2">
                <span className="font-mono text-xs bg-green-100 dark:bg-green-900/30 px-1 rounded mt-0.5">✓</span>
                Visit your website and look for the comment section
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-xs bg-green-100 dark:bg-green-900/30 px-1 rounded mt-0.5">✓</span>
                Try posting a test comment to verify it works
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono text-xs bg-green-100 dark:bg-green-900/30 px-1 rounded mt-0.5">✓</span>
                Check back here to moderate comments and manage users
              </li>
            </ul>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              onClick={() => window.open(websiteName || '#', '_blank')}
              className="flex-1"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Visit Your Website
            </Button>
            <Button 
              onClick={handleComplete}
              variant="outline"
              className="flex-1"
            >
              Mark as Complete
            </Button>
          </div>
        </div>
      )
    }
  ];

  const currentStepData = steps[currentStep];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border rounded-lg p-4 md:p-6 shadow-lg bg-card">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <h3 className="text-xl font-semibold">Integration Guide</h3>
        </div>
        <p className="text-muted-foreground text-sm">
          Add comments to <span className="font-medium">{websiteName || "your website"}</span> in 4 simple steps
        </p>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium">Step {currentStep + 1} of {steps.length}</span>
            <span className="text-sm text-muted-foreground">{Math.round(((currentStep + 1) / steps.length) * 100)}% Complete</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Current Step */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <currentStepData.icon className="h-5 w-5" />
            {currentStepData.title}
          </CardTitle>
          <p className="text-muted-foreground">{currentStepData.description}</p>
        </CardHeader>
        <CardContent>
          {currentStepData.content}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          onClick={prevStep}
          disabled={currentStep === 0}
          variant="outline"
          className="flex items-center gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        <div className="flex items-center gap-2">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-colors ${
                index <= currentStep ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>

        <Button
          onClick={nextStep}
          disabled={currentStep === steps.length - 1}
          className="flex items-center gap-2"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default IntegrationGuideDashboard;