"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Copy, Check, ChevronLeft, ChevronRight, ExternalLink, Code, Globe, Zap } from 'lucide-react';
import { cn } from "@/lib/utils";


interface IntegrationGuideDashboardProps {
  websiteName?: string;
  websiteId?: string;
  websiteUrl: string;
  onComplete?: () => void;
}



const IntegrationGuideDashboard = ({ websiteName, websiteId, websiteUrl, onComplete }: IntegrationGuideDashboardProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const [selectedPlatform, setSelectedPlatform] = useState<'html' | 'frameworks'>('html');

  const scriptCode = `<!-- Yaply Comments Script -->
<script>
  (function () {
    var script = document.createElement("script");
    script.src = "https://yaply.chat/embed/s.js";
    script.async = true;

    script.onload = function () {
      const obj = window.Yaply.create("yaply");

      if (obj) {
        obj.init({
          website_id: "${websiteId}",
          theme: "light"
        });
      }
    };

    document.body.appendChild(script);
  })();
</script>
`;

  const containerCode = `<!-- Place this where you want comments to appear -->
<div id="yaply"></div>`;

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
            
            {/* HTML/JavaScript Card */}
            <Card
              onClick={() => setSelectedPlatform('html')}
              className={cn(
                "cursor-pointer transition-all",
                selectedPlatform === 'html'
                  ? "border-2 border-blue-200 bg-blue-50/30 dark:border-blue-800 dark:bg-blue-950/20"
                  : "border-border"
              )}
            >
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Code className="h-5 w-5 text-blue-600" />
                    <h4 className="font-semibold">HTML/JavaScript</h4>
                  </div>
                  <Badge variant="secondary" className="self-start lg:self-auto">Recommended</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Simple script tag – works with any website, blog, or CMS
                </p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• WordPress, Squarespace, Wix</li>
                  <li>• Static sites, HTML pages</li>
                  <li>• Any website with HTML access</li>
                </ul>
              </CardContent>
            </Card>

            {/* Frameworks Card */}
            <Card
              onClick={() => setSelectedPlatform('frameworks')}
              className={cn(
                "cursor-pointer transition-all",
                selectedPlatform === 'frameworks'
                  ? "border-2 border-green-200 bg-green-50/30 dark:border-green-800 dark:bg-green-950/20"
                  : "border-border"
              )}
            >
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-green-600" />
                    <h4 className="font-semibold">React/Vue/Angular</h4>
                  </div>
                  <Badge variant="outline" className="self-start lg:self-auto">Advanced</Badge>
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
              Your comment system is now ready. Here&apos;s what to check:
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

          <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
            <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">Please read:</h4>
            <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
              <li>• Learn how to get the most out of Yaply here: <a href="https://yaply.chat/help/get-the-most-out-of-yaply" className="text-blue-400">Click me</a></li>
              <li>• This includes: dynamically changing the color theme, including more than 1 comment section per page and more.</li>
              <li>• Thank YOU for choosing Yaply.</li>
            </ul>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              onClick={() => window.open(websiteUrl || '#', '_blank')}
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

  const reactScriptCode = `<!-- Yaply React Comments Script -->
  import { useRef } from 'react';
  import { YaplyComments, YaplyHandle } from 'yaply-comments-react';

  function App() {
    const comment1Ref = useRef<YaplyHandle>(null);

    return (
      <div>
        <h1>Test Yaply Comments</h1>
        <YaplyComments ref={comment1Ref} website_id="${websiteId}" />
      </div>
    );
  }

  export default App;
  `;

  const vueScriptCode = `<!-- Yaply Vue Comments Script -->
  <template>
    <div>
      <h1>Test Yaply Comments</h1>
      <YaplyComments
        ref="yaplyRef"
        website_id="${websiteId}"
      />
    </div>
  </template>

  <script setup lang="ts">
    import { ref } from 'vue'
    import YaplyComments from './components/YaplyComments.vue'

    const yaplyRef = ref<any>()
  </script>
  `;


  const stepsForSecondIntegration = [
    {
      title: "Ignore this",
      icon: Code,
      description: "Ignore this",
      content: (<div></div>)
    }, 
    {
      title: "Follow the instructions",
      icon: Copy,
      description: "React & Vue Support Available",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* React Instructions */}
          <div className="p-4 bg-muted/50 rounded-lg border border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">React</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleCopy('script', reactScriptCode)}
                className="h-7"
              >
                {copiedStates.react ? (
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
              <code>npm i yaply-comments-react</code>
            </pre>
            <pre className="text-xs bg-background p-3 rounded border overflow-x-auto">
              <code>{reactScriptCode}</code>
            </pre>
          </div>

          {/* Vue Instructions */}
          <div className="p-4 bg-muted/50 rounded-lg border border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Vue</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleCopy('script', vueScriptCode)}
                className="h-7"
              >
                {copiedStates.vue ? (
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
              <code>npm i yaply-comments-vue</code>
            </pre>
            <pre className="text-xs bg-background p-3 rounded border overflow-x-auto">
              <code>{vueScriptCode}</code>
            </pre>
          </div>
        </div>
      )
    },
    {
      title: "Please Note",
      icon: Code,
      description: "Learn more about Yaply",
      content: (
        <div className="space-y-4 text-sm text-muted-foreground">
          <p>
            The scripts you just saw and probably already implemented are very basic examples of Yaply usage.
          </p>

          <p>
            To find out more about how you can get the most out of Yaply, visit:
          </p>

          <ul className="list-disc list-inside space-y-1 pl-2">
            <li>
              <span className="font-medium text-foreground">React → </span>
              <a
                href="https://yaply.chat/help/react-docs"
                className="text-primary underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                yaply.chat/help/react-docs
              </a>
            </li>
            <li>
              <span className="font-medium text-foreground">Vue → </span>
              <a
                href="https://yaply.chat/help/vue-docs"
                className="text-primary underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                yaply.chat/help/vue-docs
              </a>
            </li>
          </ul>

          <p>
            For any support needed, contact us. <strong>24/7</strong>.
          </p>

          <p>Thank you for choosing Yaply. You can always go back to this window. Go to the next step to mark it as completed.</p>
        </div>
      )
    },
    {
      title: "Ignore this",
      icon: Code,
      description: "Ignore this",
      content: (<div></div>)
    }
  ]

  const currentStepData =
    (selectedPlatform === 'frameworks' && (currentStep === 1 || currentStep === 2))
      ? stepsForSecondIntegration[currentStep]
      : steps[currentStep];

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