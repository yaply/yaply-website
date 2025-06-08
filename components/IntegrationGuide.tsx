"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { Copy, Check, ExternalLink, X, Code, Globe, Palette } from 'lucide-react';

interface IntegrationGuideProps {
  isActive: boolean;
  onClose: () => void;
  websiteName: string;
  websiteId: string;
}

export function IntegrationGuide({ isActive, onClose, websiteName, websiteId }: IntegrationGuideProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const integrationSteps = [
    {
      title: "Choose Your Integration Method",
      description: "Select how you want to add comments to your website",
      icon: Globe,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Choose the integration method that best fits your website setup:
          </p>
          <div className="grid gap-3">
            <div className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer">
              <h4 className="font-medium mb-1">HTML/JavaScript (Recommended)</h4>
              <p className="text-xs text-muted-foreground">Add a simple script tag to any HTML page</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer">
              <h4 className="font-medium mb-1">React Component</h4>
              <p className="text-xs text-muted-foreground">Install our React package for React apps</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer">
              <h4 className="font-medium mb-1">WordPress Plugin</h4>
              <p className="text-xs text-muted-foreground">Download our WordPress plugin</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Add the Script to Your Website",
      description: "Copy and paste this code into your HTML",
      icon: Code,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Add this script tag to the `&lt;head&gt;` section of your HTML:
          </p>
          <CodeBlock
            code={`<script src="https://yaply.dev/embed.js" data-website-id="${websiteId}"></script>`}
            onCopy={(code) => handleCopyCode(code, 'script')}
            copied={copiedCode === 'script'}
          />
          <p className="text-sm text-muted-foreground">
            Then add this div where you want the comments to appear:
          </p>
          <CodeBlock
            code={`<div id="yaply-comments" data-page-id="your-page-id"></div>`}
            onCopy={(code) => handleCopyCode(code, 'div')}
            copied={copiedCode === 'div'}
          />
        </div>
      )
    },
    {
      title: "Customize Your Comments",
      description: "Style the comments to match your website",
      icon: Palette,
      content: (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Customize the appearance by adding these optional attributes:
          </p>
          <CodeBlock
            code={`<div id="yaply-comments" 
     data-page-id="your-page-id"
     data-theme="light"
     data-primary-color="#3b82f6"
     data-show-reactions="true">
</div>`}
            onCopy={(code) => handleCopyCode(code, 'custom')}
            copied={copiedCode === 'custom'}
          />
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="text-xs">
              <strong>Available themes:</strong>
              <br />light, dark, auto
            </div>
            <div className="text-xs">
              <strong>Color format:</strong>
              <br />Hex codes (#3b82f6)
            </div>
          </div>
        </div>
      )
    }
  ];

  const handleCopyCode = async (code: string, type: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(type);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const handleNext = () => {
    if (currentStep < integrationSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (!isActive) return null;

  const currentStepData = integrationSteps[currentStep];
  const Icon = currentStepData.icon;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <CardHeader>
            <div className="flex justify-between items-start mb-4">
              <Badge variant="secondary" className="text-xs">
                Step {currentStep + 1} of {integrationSteps.length}
              </Badge>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Icon className="h-8 w-8 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl">{currentStepData.title}</CardTitle>
                <CardDescription className="mt-1">{currentStepData.description}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {currentStepData.content}
            
            {/* Progress indicator */}
            <div className="flex justify-center space-x-2">
              {integrationSteps.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    index === currentStep ? 'bg-primary' : index < currentStep ? 'bg-primary/50' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
            
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={onClose} 
                className="flex-1"
              >
                Close
              </Button>
              {currentStep > 0 && (
                <Button 
                  variant="outline" 
                  onClick={handlePrevious}
                >
                  Previous
                </Button>
              )}
              <Button 
                onClick={handleNext} 
                className="flex-1"
              >
                {currentStep < integrationSteps.length - 1 ? 'Next' : 'Finish'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function CodeBlock({ code, onCopy, copied }: { code: string; onCopy: (code: string) => void; copied: boolean }) {
  return (
    <div className="relative">
      <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
        <code>{code}</code>
      </pre>
      <Button
        variant="ghost"
        size="sm"
        className="absolute top-2 right-2 h-8 w-8 p-0"
        onClick={() => onCopy(code)}
      >
        {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
      </Button>
    </div>
  );
}