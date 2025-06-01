"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
    organization: ''
  });
  const [errors, setErrors] = useState({
    websiteName: '',
    organization: ''
  });
  const [loggedInUserProfile, setLoggedInUserProfile] = useState<LoggedInUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);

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

  const user = loggedInUserProfile ? {
    name: loggedInUserProfile.userDisplayName || loggedInUserProfile.userName || "Unknown User",
    email: email || "Loading...",
    avatar: loggedInUserProfile.userPfp
  } : null;

  const validateForm = () => {
    const newErrors = {
      websiteName: '',
      organization: ''
    };

    if (!formData.websiteName.trim()) {
      newErrors.websiteName = 'Website name is required';
    }

    if (!formData.organization.trim()) {
      newErrors.organization = 'Organization is required';
    }

    setErrors(newErrors);
    return !newErrors.websiteName && !newErrors.organization;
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
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      console.log('Creating website with data:', formData);
      // TODO: Implement actual website creation logic
      alert('Website creation functionality to be implemented!');
      // router.push('/dashboard');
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
      <Header setUserDataOutside={setLoggedInUserProfile} />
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
              Set up a new website to start managing with Yaply
            </p>
          </div>

          {/* User Profile Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Site Owner</CardTitle>
              <CardDescription>
                This website will be associated with the following account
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
              </p>
            </CardContent>
          </Card>

          {/* Website Creation Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Website Details</CardTitle>
              <CardDescription>
                Provide the basic information for your new website
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="organization">
                    Organization <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="organization"
                    type="text"
                    placeholder="Enter your organization name"
                    value={formData.organization}
                    onChange={(e) => handleInputChange('organization', e.target.value)}
                    className={errors.organization ? 'border-red-500' : ''}
                  />
                  {errors.organization && (
                    <p className="text-sm text-red-500">{errors.organization}</p>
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

                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="flex-1">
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
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}