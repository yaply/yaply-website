"use client";

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {  AlertTriangle, BookOpen, Edit3, Eye, Info } from 'lucide-react';
import { MarkdownRenderer } from '../markdown-renderer';

interface SiteSettingsDashboardProps {
  websiteName?: string;
  websiteId?: string;
}


const WebsiteRules = ({ websiteId }: SiteSettingsDashboardProps) => {
  const [rules, setRules] = useState<string | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);

  const [error, setError] = useState<string | null>(null);
  
  const [settingsSavedSuccess, setSettingsSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    setTimeout(() => {
      setSettingsSavedSuccess(false);
    }, 1000);
  }, [settingsSavedSuccess])
  
  // load settings
  useEffect(() => {
    const fetch_and_load_data = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/settings/rules/fetch`,
        {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ website_id: websiteId }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch website rules.");
      }

      const data = await response.json();
      setRules(data.website_rules || "");
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred while fetching rules.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
    };
    
    fetch_and_load_data();
  }, [websiteId])

  const saveSettings = () => {
    // Save the rules to the backend
    setIsLoading(true);
    setError(null);

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/settings/rules/edit`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        website_id: websiteId,
        new_rules: rules,
      }),
    })
      .then(async (response) => {
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data?.error || "Failed to save website rules.");
        }
        setSettingsSavedSuccess(true);
      })
      .catch((err: unknown) => {
        const errorMessage = err instanceof Error ? err.message : "An error occurred while saving rules.";
        setError(errorMessage);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="border rounded-lg p-3 sm:p-4 md:p-6 shadow-lg bg-card">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          <h3 className="text-lg sm:text-xl font-semibold">Website Rules</h3>
        </div>
        <p className="text-muted-foreground text-xs sm:text-sm">
          <span>Customize the rules shown on your comment sections that will be displayed for your users to abide by.</span>
        </p>
      </div>

      {/* Rules Section */}
      <div className="border rounded-lg p-3 sm:p-4 md:p-6 bg-card">
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-sm font-medium text-foreground">Rules</h4>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-1 text-xs"
              onClick={() => setShowHelp(!showHelp)}
            >
              <Info className="h-4 w-4" />
              {showHelp ? "Hide Markdown Help" : "Markdown Help"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-1 text-xs"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? (
                <>
                  <Eye className="h-4 w-4" /> Preview
                </>
              ) : (
                <>
                  <Edit3 className="h-4 w-4" /> Edit
                </>
              )}
            </Button>
          </div>
        </div>

        {isLoading ? (
            <div className="text-sm text-muted-foreground">Loading...</div>
        ) : isEditing ? (
            <textarea
                value={rules || ''}
                onChange={(e) => setRules(e.target.value)}
                className="w-full h-48 p-2 text-sm border rounded-md bg-background resize-y focus:outline-none focus:ring-2 focus:ring-primary"
            />
        ) : (
            <MarkdownRenderer content={rules || 'No rules yet. Add your own rules now.'} />
        )}

        {/* Markdown Help Section */}
        {showHelp && (
          <div className="mt-4 border-t pt-3 text-xs sm:text-sm text-muted-foreground space-y-1">
            <p className="font-medium text-foreground mb-1">✅ Supported Markdown:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Headings: <code># Title</code>, <code>## Section</code></li>
              <li>Bold: <code>**bold**</code></li>
              <li>Italic: <code>*italic*</code></li>
              <li>Underline (non-standard HTML tag): <code>&lt;u&gt;text&lt;/u&gt;</code></li>
              <li>Strikethrough: <code>~~text~~</code></li>
              <li>Links: <code>[text](url)</code></li>
              <li>Inline code: <code>`code`</code>, Block code: <code>```code```</code></li>
              <li>Blockquote: <code>&gt; quote</code></li>
              <li>Lists: <code>- item</code>, <code>1. item</code></li>
              <li>Spoilers: <code>||spoiler||</code></li>
              <li>Highlights: <code>&lt;mark&gt;text&lt;/mark&gt;</code></li>
              <li>Horizontal rule: <code>---</code></li>
            </ul>
          </div>
        )}
      </div>


      {/* Display error taken from error here */}
      {error && (
        <div className="p-3 mb-2 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Save Button */}
      <div className="flex justify-end pt-2">
        {settingsSavedSuccess ? (
          <Button className="min-w-[100px] sm:min-w-[120px] text-sm bg-green-400" size="sm">
            Saved OK
          </Button>
        ) : (
          <Button onClick={saveSettings} className="min-w-[100px] sm:min-w-[120px] text-sm" size="sm">
            Save Settings
          </Button>
        )}
      </div>
    </div>
  );
};

export default WebsiteRules;