"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';

declare global {
  interface Window {
    __websiteCheckTimeout?: ReturnType<typeof setTimeout>;
  }
}
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, User } from 'lucide-react';
import { Header } from '@/components/Header';

interface LoggedInUserProfile {
  userId: string;
  userName: string | null; 
  userDisplayName: string | null; 
  userPfp: string | null;
}

export default function CreateWebsitePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    websiteName: '',
    websiteId: '',
    websiteDomain: '',
  });
  const [errors, setErrors] = useState({
    websiteName: '',
    websiteId: '',
    websiteDomain: '',
  });
  const [loggedInUserProfile, setLoggedInUserProfile] = useState<LoggedInUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [disableSubmitButton, setDisableSubmitButton] = useState<boolean>(true);

  // Fetch user email
  useEffect(() => {
    const fetchUserEmail = async () => {
      try {
        const request = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/account_page`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });
    
        if (request.ok) {
          const data = await request.json();
          setEmail(data.userInfo.user_email);
        }
      } catch (error) {
        console.error('Failed to fetch user email:', error);
      }
    };
  
    fetchUserEmail();
  }, []);

  useEffect(() => {
    if (loggedInUserProfile) {
      setLoading(false);
    }
  }, [loggedInUserProfile]);

  // ✅ Only redirect if Header explicitly says "no user"
  useEffect(() => {
    if (!loading && loggedInUserProfile === null) {
      console.log("No user found → redirecting to login...");
      const timeout = setTimeout(() => {
        window.location.href = '/login';
      }, 500); // tiny buffer for React state sync
      return () => clearTimeout(timeout);
    }
  }, [loading, loggedInUserProfile]);

  const user = loggedInUserProfile ? {
    name: loggedInUserProfile.userDisplayName || loggedInUserProfile.userName || "Unknown User",
    email: email || "Loading...",
    avatar: loggedInUserProfile.userPfp
  } : null;

  const validateForm = () => {
    const newErrors = {
      websiteName: '',
      websiteId: '',
      websiteDomain: '',
    };

    if (!formData.websiteName.trim()) {
      newErrors.websiteName = 'Website name is required';
    }

    if (!formData.websiteId.trim()) {
      newErrors.websiteId = 'Website shortname is required';
    }

    if (!formData.websiteDomain.trim()) {
      newErrors.websiteDomain = 'Website domain is required';
    }

    setErrors(newErrors);
    return !newErrors.websiteName && !newErrors.websiteId && !newErrors.websiteDomain;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
      setDisableSubmitButton(false);
    }

    if (formData.websiteDomain.length === 0 || formData.websiteId.length === 0 || formData.websiteName.length === 0) {
      setDisableSubmitButton(true);
    }

    // Set errors if needed
    if (field === "websiteName") {
      const valid = /^[A-Za-z0-9 ]{3,60}$/.test(value.trim());
      if (!valid) {
        setErrors(prev => ({
          ...prev,
          websiteName: "Website name must be 3-60 characters, letters, numbers, and spaces only."
        }));
        setDisableSubmitButton(true);
      }
    } else if (field === "websiteDomain") {
      // Accepts domain or full URL, but not with path
      const domainRegex = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/)?$/;
      if (!domainRegex.test(value.trim())) {
        setErrors(prev => ({
          ...prev,
          websiteDomain: "Enter a valid domain (e.g. example.com or https://example.com). No paths allowed."
        }));
        setDisableSubmitButton(true);
      }
    } else if (field === "websiteId") {
      const valid = /^[A-Za-z0-9]{3,60}$/.test(value.trim());
      if (!valid) {
        setErrors(prev => ({
          ...prev,
          websiteId: "Shortname must be 3-60 characters, letters and numbers only, no spaces."
        }));
        setDisableSubmitButton(true);
      }
    }

    // Debounced async check for websiteId and websiteDomain
    if (field === "websiteId" || field === "websiteDomain") {
      if (window.__websiteCheckTimeout) clearTimeout(window.__websiteCheckTimeout);
      window.__websiteCheckTimeout = setTimeout(async () => {
        if (field === "websiteId" && value.trim()) {
          try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/check_website_id`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ website_id: value.trim() })
          });
          const data = await res.json();
          if (res.status === 409 || data.status === "taken") {
            setErrors(prev => ({
              ...prev,
              websiteId: "This shortname is already taken."
            }));
            setDisableSubmitButton(true);
          }
          } catch {
          // Optionally handle error
          }
        }
        if (field === "websiteDomain" && value.trim()) {
          try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/check_website_url`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ website_url: value.trim() })
          });
          const data = await res.json();
          if (res.status === 409 || data.status === "taken") {
            setErrors(prev => ({
              ...prev,
              websiteDomain: "This domain is already registered."
            }));
            setDisableSubmitButton(true);
          }
          } catch {
          // Optionally handle error
          }
        }
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setSubmitError(null);

    // Optionally disable the button by setting a loading state (not shown in this snippet)

    if (validateForm()) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/website/create_website`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            website_id: formData.websiteId.trim(),
            url: formData.websiteDomain.trim(),
            name: formData.websiteName.trim(),
          }),
        });

        const data = await res.json();

        if (!res.ok || data.status === "error") {
          setSubmitError(data.message || "Something went wrong, try again later.");
          setDisableSubmitButton(true);
          return;
        }

        // set 2 local storage items
        // integration-completed-{website_id}
        // onboarding-completed-{website_id}
        // set them both to have value "false"
        if (typeof window !== "undefined") {
          const websiteId = formData.websiteId.trim();
          localStorage.setItem(`integration-completed-${websiteId}`, "false");
          localStorage.setItem(`onboarding-completed-${websiteId}`, "false");
        }

        router.push(`/dashboard/${formData.websiteId.trim()}?onboarding=true`);
      } catch {
        setSubmitError("Something went wrong, try again later.");
      }
    }
  };

  const handleBack = () => {
    router.push('/dashboard');
  };

  const handleSwitchAccount = () => {
    // TODO: Implement account switching logic
    alert('Account switching functionality to be implemented!');
  };

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <Header
          setUserDataOutside={(data) => {
            setLoggedInUserProfile((prev) => {
              if (JSON.stringify(prev) === JSON.stringify(data)) return prev; // no change
              return data;
            });
            setLoading(false);
          }}
        />
      </Suspense>
      <main className="container mx-auto p-4 md:p-8 mt-14 max-w-2xl">
        <Button 
          onClick={handleBack} 
          variant="outline" 
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Create New Website</h1>
            <p className="text-muted-foreground">
              Set up a new website to start managing with Yaply. We&apos;re so excited to have you!
            </p>
          </div>

          {/* User Profile Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Site Owner</CardTitle>
              <CardDescription>
                This website will be associated with the following account:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading || !user ? (
                <div className="flex items-center space-x-4 animate-pulse">
                  <div className="h-12 w-12 bg-muted rounded-full"></div>
                  <div>
                    <div className="h-4 w-32 bg-muted rounded mb-2"></div>
                    <div className="h-3 w-48 bg-muted rounded"></div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={user.avatar || undefined} alt={user.name} />
                    <AvatarFallback>
                      <User className="h-6 w-6" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              )}
              <p className="text-sm text-muted-foreground">
                To associate a different account as the site owner,{' '}
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm underline"
                  onClick={handleSwitchAccount}
                >
                  login with a different account
                </Button>
                Please note that you may not change ownership of the website at a later point.
              </p>
            </CardContent>
          </Card>

          {/* Website Creation Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Website Details</CardTitle>
              <CardDescription>
                Provide the basic information for your new website.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="websiteDomain">
                    Website domain <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="websiteDomain"
                    type="text"
                    placeholder="Enter your website domain"
                    value={formData.websiteDomain}
                    onChange={(e) => handleInputChange('websiteDomain', e.target.value)}
                    className={errors.websiteDomain? 'border-red-500' : ''}
                  />
                  {errors.websiteDomain && (
                    <p className="text-sm text-red-500">{errors.websiteDomain}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="websiteName">
                    Website Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="websiteName"
                    type="text"
                    placeholder="Enter your website name"
                    value={formData.websiteName}
                    onChange={(e) => handleInputChange('websiteName', e.target.value)}
                    className={errors.websiteName ? 'border-red-500' : ''}
                  />
                  {errors.websiteName && (
                    <p className="text-sm text-red-500">{errors.websiteName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="websiteId">
                    Website Shortname <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="websiteId"
                    type="text"
                    placeholder="Enter your website shortname."
                    value={formData.websiteId}
                    onChange={(e) => handleInputChange('websiteId', e.target.value)}
                    className={errors.websiteId ? 'border-red-500' : ''}
                  />
                  <p className="text-sm text-muted-foreground">This will be used to identify your website. No spaces allowed.</p>
                  {errors.websiteId && (
                    <p className="text-sm text-red-500">{errors.websiteId}</p>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="flex-1" disabled={disableSubmitButton}>
                    Create Website
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleBack}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  {submitError && (
                    <p className="text-sm text-red-500">{submitError}</p>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}