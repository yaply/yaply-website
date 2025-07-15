"use client";

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Settings, Shield, Ban, Clock, AlertTriangle, Info, Plus, X, Eye, Heart, ThumbsUp } from 'lucide-react';
import ThemePreview from './ThemePreview';

interface SiteSettingsDashboardProps {
  websiteName?: string;
}

interface AutoActionRule {
  id: string;
  words: string;
  action: 'delete' | 'ban-1d' | 'ban-7d' | 'ban-14d' | 'ban-28d' | 'ban-permanent';
}

type SettingsTab = 'general' | 'automod' | 'appearance' | 'reactions';

const SiteSettingsDashboard = ({ websiteName }: SiteSettingsDashboardProps) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [error, setError] = useState<string | null>(null);
  
  // General Settings
  const [minAccountAge, setMinAccountAge] = useState(0);
  
  // Auto-flag Settings
  const [autoFlagEnabled, setAutoFlagEnabled] = useState(true);
  const [badWordFilterEnabled, setBadWordFilterEnabled] = useState(true);
  const [spamFilterEnabled, setSpamFilterEnabled] = useState(true);
  
  // Reactions Settings
  const [reactionsEnabled, setReactionsEnabled] = useState(true);
  const [allowedReactions, setAllowedReactions] = useState(['like', 'love', 'laugh']);
  const [reactionCooldown, setReactionCooldown] = useState(5);

  // Selected theme
  const [selectedTheme, setSelectedTheme] = useState<'white' | 'dark'>('white');

  const [settingsSavedSuccess, setSettingsSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    setTimeout(() => {
      setSettingsSavedSuccess(false);
    }, 1000);
  }, [settingsSavedSuccess])
  
  // Custom Auto-Action Rules
  const [autoActionRules, setAutoActionRules] = useState<AutoActionRule[]>([
    { id: '1', words: 'spam, scam, fake', action: 'delete' },
    { id: '2', words: 'idiot, stupid', action: 'ban-1d' }
  ]);
  
  const [newRuleWords, setNewRuleWords] = useState('');
  const [newRuleAction, setNewRuleAction] = useState<AutoActionRule['action']>('delete');

  const tabs = [
    { id: 'general', label: 'General', icon: Settings, shortLabel: 'General' },
    { id: 'automod', label: 'Auto-Moderation', icon: Shield, shortLabel: 'Auto-Mod' },
    { id: 'appearance', label: 'Appearance', icon: Eye, shortLabel: 'Theme' },
    { id: 'reactions', label: 'Reactions', icon: Heart, shortLabel: 'Reactions' },
  ] as const;

  const actionLabels = {
    'flag': 'Flag the message for review',
    'delete': 'Delete message only',
    'ban-1d': 'Delete & ban for 1 day',
    'ban-7d': 'Delete & ban for 7 days', 
    'ban-14d': 'Delete & ban for 14 days',
    'ban-28d': 'Delete & ban for 28 days',
    'ban-permanent': 'Delete & ban permanently'
  };

  const actionColors = {
    'delete': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    'ban-1d': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    'ban-7d': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    'ban-14d': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    'ban-28d': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    'ban-permanent': 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900'
  };

  const reactionOptions = [
    { id: 'like', label: '👍 Like', emoji: '👍' },
    { id: 'love', label: '❤️ Love', emoji: '❤️' },
    { id: 'laugh', label: '😂 Laugh', emoji: '😂' },
    { id: 'wow', label: '😮 Wow', emoji: '😮' },
    { id: 'sad', label: '😢 Sad', emoji: '😢' },
    { id: 'angry', label: '😠 Angry', emoji: '😠' },
  ];

  // load settings
  useEffect(() => {
    const fetch_and_load_data = async () => {
      try {
        // extract website_id from the URL (assumes /dashboard/:website_id)
        const match = window.location.pathname.match(/\/dashboard\/([^/?]+)/);
        const website_id = match ? match[1] : null;

        if (!website_id) {
          setError("Could not determine website ID from URL.");
          return;
        }

        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/settings/fetch?website_id=${website_id}`, {
          credentials: 'include',
        });

        if (!res.ok) {
          setError("Failed to fetch settings.");
          return;
        }

        const data = await res.json();
        if (typeof data.minimum_account_age_in_days === "number") {
          setMinAccountAge(data.minimum_account_age_in_days);
        }
        if (typeof data.enable_auto_flag === 'boolean') {
          setAutoFlagEnabled(data.enable_auto_flag);
        }
        if (typeof data.bad_word_filter === 'boolean') {
          setBadWordFilterEnabled(data.bad_word_filter);
        }
        if (typeof data.spam_protection === 'boolean') {
          setSpamFilterEnabled(data.spam_protection);
        }
        if (data.theme === 'white' || data.theme === 'dark') {
          setSelectedTheme(data.theme);
        }

        if (Array.isArray(data.auto_action_rules) && data.auto_action_rules.every(
          (rule: any) =>
            typeof rule === "object" &&
            typeof rule.words === "string" &&
            typeof rule.action === "string"
        )) {
          setAutoActionRules(
            data.auto_action_rules.map((rule: any, idx: number) => ({
              id: rule.id || String(idx + 1),
              words: rule.words,
              action: rule.action,
            }))
          );
        }
      } catch {
        setError("Failed to fetch settings.");
      }
    };
    
    fetch_and_load_data();
  }, [])

  const addNewRule = () => {
    if (newRuleWords.trim()) {
      const newRule: AutoActionRule = {
        id: Date.now().toString(),
        words: newRuleWords.trim(),
        action: newRuleAction
      };
      setAutoActionRules([...autoActionRules, newRule]);
      setNewRuleWords('');
      setNewRuleAction('delete');
    }
  };

  const removeRule = (id: string) => {
    setAutoActionRules(autoActionRules.filter(rule => rule.id !== id));
  };

  const toggleReaction = (reactionId: string) => {
    if (allowedReactions.includes(reactionId)) {
      setAllowedReactions(allowedReactions.filter(id => id !== reactionId));
    } else {
      setAllowedReactions([...allowedReactions, reactionId]);
    }
  };

  const saveSettings = () => {
    console.log('Saving settings for tab:', activeTab);
    
    if (activeTab === 'general') {
      // verify that minAccountAge is a number between 0 and 365
      if (isNaN(minAccountAge) || minAccountAge < 0 || minAccountAge > 365) {
        setError("Account age must be a number between 0 and 365.");
        return;
      }
      // extract website_id from the URL
      const match = window.location.pathname.match(/\/dashboard\/([^/?]+)/);
      const website_id = match ? match[1] : null;
      if (!website_id) {
        setError("Could not determine website ID from URL.");
        return;
      }
      setError(null);
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/settings/edit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          minimum_account_age_in_days: minAccountAge,
          website_id,
        }),
        credentials: 'include',
      })
        .then(async (r) => {
          if (!r.ok) {
            const data = await r.json();
            setError(data.message || "Failed to save settings.");
          }
          setSettingsSavedSuccess(true);
        })
        .catch(() => setError("Failed to save settings."));
    }

    if (activeTab === 'automod') {
      // extract website_id from the URL
      const match = window.location.pathname.match(/\/dashboard\/([^/?]+)/);
      const website_id = match ? match[1] : null;
      if (!website_id) {
        setError("Could not determine website ID from URL.");
        return;
      }
      setError(null);
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/settings/automod`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enable_auto_flag: autoFlagEnabled,
          bad_word_filter: badWordFilterEnabled,
          spam_protection: spamFilterEnabled,
          auto_action_rules: autoActionRules,
          website_id,
        }),
        credentials: 'include',
      })
        .then(async (r) => {
          if (!r.ok) {
            const data = await r.json();
            setError(data.message || "Failed to save settings.");
          }
          setSettingsSavedSuccess(true);
        })
        .catch(() => setError("Failed to save settings."));
    }

    if (activeTab === 'appearance') {
      const match = window.location.pathname.match(/\/dashboard\/([^/?]+)/);
      const website_id = match ? match[1] : null;
      
      if (!website_id) {
        setError("Could not determine website ID from URL.");
        return;
      }
      
      try {
        setError(null);
        
        fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/settings/theme`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ theme: selectedTheme, website_id }),
            credentials: "include",
          }
        ).then(async (r) => {
          if (!r.ok) {
            const data = await r.json();
            setError(data.message || "Failed to save settings.");
          }
          setSettingsSavedSuccess(true);
        })
        .catch(() => setError("Failed to save settings."));
        
        setSettingsSavedSuccess(true);
      } catch {
        setError("Failed to save theme.");
      }
    }

  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="border rounded-lg p-3 sm:p-4 md:p-6 shadow-lg bg-card">
        <div className="flex items-center gap-2 mb-2">
          <Settings className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          <h3 className="text-lg sm:text-xl font-semibold">Site Settings</h3>
        </div>
        <p className="text-muted-foreground text-xs sm:text-sm">
          Configure settings for <span className="font-medium">{websiteName || "your site"}</span>
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-border bg-card rounded-lg overflow-hidden">
        <nav className="grid grid-cols-2 sm:flex" aria-label="Settings Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium transition-colors justify-center sm:justify-start whitespace-nowrap border-b-2 sm:border-b-2 min-w-0
                ${activeTab === tab.id
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
            >
              <tab.icon className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden text-xs">{tab.shortLabel}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-4 sm:space-y-6">
        {activeTab === 'general' && (
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Settings className="h-4 w-4" />
                General Settings
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Basic configuration options for your comment system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium">Minimum account age to comment</label>
                  <p className="text-xs text-muted-foreground mt-0.5">Users must have accounts older than this to comment</p>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    value={minAccountAge}
                    onChange={(e) => setMinAccountAge(parseInt(e.target.value) || 0)}
                    className="w-16 sm:w-20 h-8 sm:h-9 text-sm"
                  />
                  <span className="text-xs sm:text-sm text-muted-foreground">days</span>
                </div>
              </div>
              
              <div className="p-3 bg-muted/30 rounded-md">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  More general settings like comment length limits, rate limiting, etc. will be added here.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
        

        {activeTab === 'automod' && (
          <div className="space-y-4 sm:space-y-6">
            {/* Auto-Flag Settings */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Shield className="h-4 w-4" />
                  Auto-Flag Settings
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Automatically flag suspicious comments for review
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div className="flex items-start sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <label className="text-sm font-medium">Enable auto-flagging</label>
                    <p className="text-xs text-muted-foreground mt-0.5">Automatically flag potentially problematic comments</p>
                  </div>
                  <Switch
                    checked={autoFlagEnabled}
                    onCheckedChange={setAutoFlagEnabled}
                    className="mt-1 sm:mt-0"
                  />
                </div>

                <div className="flex items-start sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <label className="text-sm font-medium">Bad word filter</label>
                    <p className="text-xs text-muted-foreground mt-0.5">Use our premade list of inappropriate words</p>
                  </div>
                  <Switch
                    checked={badWordFilterEnabled}
                    onCheckedChange={setBadWordFilterEnabled}
                    disabled={!autoFlagEnabled}
                    className="mt-1 sm:mt-0"
                  />
                </div>

                <div className="flex items-start sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <label className="text-sm font-medium">Smart spam detection</label>
                    <p className="text-xs text-muted-foreground mt-0.5">AI-powered spam and promotional content detection</p>
                  </div>
                  <Switch
                    checked={spamFilterEnabled}
                    onCheckedChange={setSpamFilterEnabled}
                    disabled={!autoFlagEnabled}
                    className="mt-1 sm:mt-0"
                  />
                </div>

                {!autoFlagEnabled && (
                  <div className="p-3 bg-yellow-50 dark:bg-yellow-950/30 rounded-md border border-yellow-200 dark:border-yellow-800">
                    <div className="flex items-start gap-2">
                      <Info className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-yellow-800 dark:text-yellow-200">
                        Auto-flagging is disabled. Individual filters won't work until you enable auto-flagging.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Custom Auto-Action Rules */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Ban className="h-4 w-4" />
                  Custom Auto-Action Rules
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Set up automatic actions when specific words or phrases are detected
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Existing Rules */}
                <div className="space-y-2 sm:space-y-3">
                  {autoActionRules.length > 0 ? (
                    autoActionRules.map((rule) => (
                      <div key={rule.id} className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 border rounded-md bg-muted/30">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
                            <code className="text-xs bg-muted px-2 py-1 rounded font-mono break-all">
                              {rule.words}
                            </code>
                            <Badge className={`text-xs ${actionColors[rule.action]} mt-1 sm:mt-0`}>
                              {actionLabels[rule.action]}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Words separated by commas (supports regex patterns)
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeRule(rule.id)}
                          className="h-6 w-6 sm:h-8 sm:w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                        >
                          <X className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 sm:py-6 text-muted-foreground">
                      <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-xs sm:text-sm">No custom rules configured yet</p>
                    </div>
                  )}
                </div>

                {/* Add New Rule */}
                <div className="border-t pt-3 sm:pt-4">
                  <h4 className="text-sm font-medium mb-2 sm:mb-3">Add New Rule</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Words/Phrases (comma separated)</label>
                      <Textarea
                        placeholder="e.g., buy now, click here, viagra, (?i)urgent.*offer"
                        value={newRuleWords}
                        onChange={(e) => setNewRuleWords(e.target.value)}
                        className="mt-1 min-h-[50px] sm:min-h-[60px] text-sm"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Supports regex patterns. Use (?i) for case-insensitive matching.
                      </p>
                    </div>
                    
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Action</label>
                      <Select value={newRuleAction} onValueChange={(value: AutoActionRule['action']) => setNewRuleAction(value)}>
                        <SelectTrigger className="mt-1 h-8 sm:h-9 text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(actionLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value} className="text-sm">{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button 
                      onClick={addNewRule}
                      disabled={!newRuleWords.trim()}
                      className="w-full sm:w-auto text-sm"
                      size="sm"
                    >
                      <Plus className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                      Add Rule
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'appearance' && (
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <Eye className="h-4 w-4" />
          Appearance Settings
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
          Customize how the comment widget looks on your site
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-w-2xl mx-auto">
          <label className="block text-sm font-medium mb-4">Theme</label>
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Light Theme Preview */}
            <ThemePreview
              theme="white"
              selected={selectedTheme === 'white'}
              onSelect={async () => {
                setSelectedTheme('white');
              }}
            />
            {/* Dark Theme Preview */}
            <ThemePreview
              theme="dark"
              selected={selectedTheme === 'dark'}
              onSelect={async () => {
                setSelectedTheme('dark');
              }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Choose between a light or dark theme for your comment widget.
          </p>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/*
        {activeTab === 'reactions' && (
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Heart className="h-4 w-4" />
                Reactions & Engagement
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Configure how users can react to comment threads
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              <div className="flex items-start sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-medium">Enable reactions</label>
                  <p className="text-xs text-muted-foreground mt-0.5">Allow users to react to comment thread with emojis</p>
                </div>
                <Switch
                  checked={reactionsEnabled}
                  onCheckedChange={setReactionsEnabled}
                  className="mt-1 sm:mt-0"
                />
              </div>

              {reactionsEnabled && (
                <>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Available Reactions</label>
                    <p className="text-xs text-muted-foreground mb-3">Select which reactions users can use</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {reactionOptions.map((reaction) => (
                        <button
                          key={reaction.id}
                          onClick={() => toggleReaction(reaction.id)}
                          className={`flex items-center gap-2 p-2 sm:p-3 border rounded-md text-sm transition-colors
                            ${allowedReactions.includes(reaction.id)
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'border-border bg-background hover:bg-muted/50'
                            }`}
                        >
                          <span className="text-base sm:text-lg">{reaction.emoji}</span>
                          <span className="text-xs sm:text-sm">{reaction.label.split(' ')[1]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    <div className="flex-1">
                      <label className="text-sm font-medium">Reaction cooldown</label>
                      <p className="text-xs text-muted-foreground mt-0.5">Seconds between reactions per user</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max="300"
                        value={reactionCooldown}
                        onChange={(e) => setReactionCooldown(parseInt(e.target.value) || 0)}
                        className="w-16 sm:w-20 h-8 sm:h-9 text-sm"
                      />
                      <span className="text-xs sm:text-sm text-muted-foreground">sec</span>
                    </div>
                  </div>
                </>
              )}

              {!reactionsEnabled && (
                <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-md border border-blue-200 dark:border-blue-800">
                  <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-blue-800 dark:text-blue-200">
                      Reactions are disabled. Users won't be able to react to comments with emojis.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
        */}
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

export default SiteSettingsDashboard;