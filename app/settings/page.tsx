"use client";

import { Header } from '@/components/Header';
import { useState, ReactNode, useRef, useEffect } from 'react';
import { User, Shield, LockKeyhole, LucideIcon } from 'lucide-react';
import { toast } from 'react-toastify';

interface SettingsNavItem {
  name: string;
  icon: LucideIcon;
  content: ReactNode;
}

function toTitleCase(str: string) {
    return str
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

const handleOAuthLogin = (provider: string, email: string | null) => {
  const state = encodeURIComponent(JSON.stringify({ from: 'landing', link_account: email }));
  window.location.href = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/oauth/${provider}?state=${state}`;
};

const ProfileSettings = ({ userData }: { userData: { userId: string; userName?: string | null; userDisplayName?: string | null; userPfp?: string | null; } | undefined }) => {
  const [name, setName] = useState(userData?.userDisplayName || '');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState(userData?.userPfp || 'https://avatar.vercel.sh/leerob');
  const bio__before = useRef<string | undefined>("");

  useEffect(() => {
    const fetchUserBio = async () => {
      const request = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/bio`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username: userData?.userName }),
        credentials: "include",
      });
  
      if (request.ok) {
        const data = await request.json();
        setBio(data.userInfo.user_bio);
        bio__before.current = data.userInfo.user_bio;
      }
    };
  
    fetchUserBio();
  }, [userData]);

  const [formChanged, setFormChanged] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; bio?: string; avatar?: string }>({});
  const [saveError, setSaveError] = useState('');
  const [disableSave, setDisableSave] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(userData?.userDisplayName || '');
    setAvatarPreview(userData?.userPfp || 'https://avatar.vercel.sh/leerob');
  }, [userData]);

  useEffect(() => {
    console.log("New bio: ", bio);
  }, [bio])

  const handleInputChange = (field: 'name' | 'bio', value: string) => {
    setFormChanged(true);
    if (field === 'name') setName(value);
    if (field === 'bio') setBio(value);
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, avatar: 'Selected file is not an image.' }));
      setDisableSave(true);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, avatar: 'Image size must be under 5MB.' }));
      setDisableSave(true);
      return;
    }

    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
    setFormChanged(true);
    setDisableSave(false);
    setErrors((prev) => ({ ...prev, avatar: '' }));
  };

  const handleSubmit = async () => {
    const formData = new FormData();
    if (userData) formData.append('userId', userData.userId);

    if (name !== (userData?.userDisplayName || '')) formData.append('displayName', name);
    if (bio !== bio__before.current) {
      formData.append('bio', bio);
    }
    if (avatar) formData.append('attachment', avatar);

    if (name === (userData?.userDisplayName || '') && bio === bio__before.current && avatar === null) {
      setFormChanged(false);
      return;
    }

    setDisableSave(true);
    setSaveError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/edit`, {
        method: 'POST',
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors(data.errors || {});
        const errorMessage = data.message || 'Failed to save changes.';
        setSaveError(errorMessage);
        toast.error(errorMessage);
      } else {
        setFormChanged(false);
        setErrors({});
        if (bio !== bio__before.current) {
            bio__before.current = bio;
        }
        const update_access_token = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (update_access_token.ok) {
          toast.success('Your changes have been saved!');
        } else {
          const refreshError = 'Profile saved, but failed to refresh session. Please reload.';
          setSaveError(refreshError);
          toast.warn(refreshError);
        }
      }
    } catch (err) {
      const catchMessage = 'Something went wrong. Please try again later.';
      setSaveError(catchMessage);
      toast.error(catchMessage);
    } finally {
      setDisableSave(false);
    }
  };

  return (
    <div className="border rounded-lg p-6 shadow-lg bg-card">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium">Profile</h3>
          <p className="text-sm text-muted-foreground">
            Control your profile information, both what it says and what other people see. User profiles are shown across all Disqus sites. To understand what's acceptable to display on profiles, please read our{' '}
            <a className="underline" href="#" target="_blank" rel="noopener noreferrer">guidelines</a>.
          </p>
        </div>

        <div className="space-y-4">
          {/* Avatar Section */}
          <div className="flex items-center gap-4">
            <span className="relative flex h-16 w-16 shrink-0 overflow-hidden rounded-full">
              <img className="aspect-square h-full w-full" alt="User avatar" src={avatarPreview} />
            </span>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="px-3 py-2 text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md"
              >
                Change Avatar
              </button>
              <input
                type="file"
                accept="image/*"
                ref={avatarInputRef}
                onChange={handleAvatarChange}
                className="hidden"
              />
              {errors.avatar && <p className="text-sm text-red-500">{errors.avatar}</p>}
            </div>
          </div>

          {/* Name Field */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-foreground">
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              value={name}
              onChange={(e) => handleInputChange('name', e.target.value)}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          {/* Bio Field */}
          <div>
            <label htmlFor="bio" className="block text-sm font-medium text-foreground">
              Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              value={bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
            />
            {errors.bio && <p className="text-sm text-red-500">{errors.bio}</p>}
          </div>
        </div>

        {/* Save Button */}
        {formChanged && (
          <p className="text-sm text-muted-foreground">
            Changes won&apos;t be saved until you press &quot;Save Changes&quot;.
          </p>
        )}

        {saveError && <p className="text-sm text-red-500">{saveError}</p>}

        <div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={disableSave || !formChanged}
            className={`px-4 py-2 font-medium rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
              (disableSave || !formChanged)
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            }`}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

const AccountSettings = ({ userData }: { userData?: { userName?: string | null } }) => { // Assuming userData might be passed for username
  const [username, setUsername] = useState<string | null>(userData?.userName || null);
  const [email, setEmail] = useState<string | null>(null);

  const [oauthProvider, setOauthProvider] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  useEffect(() => {
    const fetchUserEmail = async () => {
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
        setOauthProvider(data.userInfo.oauth_provider || null);
      }
    };
  
    fetchUserEmail();
  }, [userData]);

  const [passwordFormChanged, setPasswordFormChanged] = useState(false);
  const [errors, setErrors] = useState<string | null>(null);
  const [disableSave, setDisableSave] = useState(false);

  const handleInputChange = (field: 'password' | 'confirmpassword' | 'currentpassword', value: string) => {
    setPasswordFormChanged(true);
    if (field === 'currentpassword') setCurrentPassword(value);
    if (field === 'password') setPassword(value);
    if (field === 'confirmpassword') setConfirmPassword(value);
  };

  const handlePasswordSubmit = async () => {
    // verify password

    if (!currentPassword || currentPassword.length < 8 || currentPassword.length > 100) {
      setErrors('Invalid current password.');
      return;
    }

    if (password !== confirmPassword) {
      setErrors('Passwords do not match.');
      return;
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,100}$/; // At least 8 characters, at least one letter and one number, max 100
    if (!passwordRegex.test(password)) {
      setErrors('Password must be at least 8 characters long, less than 100, and contain at least one letter and one number.');
      return;
    }

    setDisableSave(true);
    setErrors(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/edit`, {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password: password, currentPassword: currentPassword }),
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors(data.errors || {});
        const errorMessage = data.message || 'Failed to save changes.';
        setErrors(errorMessage);
        toast.error(errorMessage);
      } else {
        setPasswordFormChanged(false);
        setErrors(null);

        const update_access_token = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (update_access_token.ok) {
          toast.success('Your changes have been saved!');
        } else {
          const refreshError = 'Profile saved, but failed to refresh session. Please reload.';
          setErrors(refreshError);
          toast.warn(refreshError);
        }
      }
    } catch (err) {
      const catchMessage = 'Something went wrong. Please try again later.';
      setErrors(catchMessage);
      toast.error(catchMessage);
    } finally {
      setDisableSave(false);
    }
  };


  const [showDeleteConfirm1, setShowDeleteConfirm1] = useState(false);
  const [showDeleteConfirm2, setShowDeleteConfirm2] = useState(false);
  const [typedUsername, setTypedUsername] = useState('');
  const [deleteError, setDeleteError] = useState('');

  // Placeholder for the actual current username - you'll need to get this from userData or state
  const currentUsername = userData?.userName || "your_username"; // Replace with actual username source

  const handleDeleteInitiate = () => {
    setDeleteError('');
    setShowDeleteConfirm1(true);
  };

  const handleConfirmDelete1 = () => {
    setShowDeleteConfirm1(false);
    setShowDeleteConfirm2(true);
  };

  const handleFinalDelete = async () => {
    if (typedUsername !== currentUsername) {
      setDeleteError('The typed username does not match.');
      // Optionally, show a toast error here as well if the inline error isn't prominent enough
      // toast.error('The typed username does not match.');
      return;
    }
    setDeleteError('');

    // --- ACTUAL DELETE API CALL WOULD GO HERE ---
    try {
      // Simulate API Call
      console.log('Proceeding with account deletion for:', currentUsername);
      // const response = await fetch('/api/user/delete', { method: 'POST', body: JSON.stringify({ username: currentUsername }) });
      // if (!response.ok) {
      //   const errorData = await response.json();
      //   throw new Error(errorData.message || 'Failed to delete account');
      // }

      // Handle successful deletion
      setShowDeleteConfirm2(false);
      setTypedUsername(''); // Clear the typed username
      toast.success(`Account for ${currentUsername} has been deleted.`);
      // Potentially redirect user or update UI further (e.g., logout)

    } catch (error: any) {
      const deleteErrorMessage = error.message || 'Could not delete account.';
      setDeleteError(deleteErrorMessage); // For inline error in the modal
      toast.error(deleteErrorMessage); // Show toast error
    }
    // For simulation without actual API call:
    // setShowDeleteConfirm2(false);
    // setTypedUsername('');
    // toast.info(`Simulated: Account for ${currentUsername} would be deleted.`);
  };

  return (
    <div className="space-y-8">
      {/* Account Details Section */}
      <div className="border rounded-lg p-6 shadow-lg bg-card">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium">Account</h3>
            <p className="text-sm text-muted-foreground">
              These are your account details typeshit.
            </p>
          </div>
          <div className="space-y-4">
            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-foreground">
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                defaultValue={username || ''} // Replace with actual user data
                disabled
              />
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                defaultValue={email || ''} // Replace with actual user data
                disabled
              />
            </div>
          </div>
        </div>
      </div>

            {/* Change Password Section */}
      <div className="border rounded-lg p-6 shadow-lg bg-card">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium">Change Password</h3> {/* Changed heading */}
            <p className="text-sm text-muted-foreground">
              Update your current password.
            </p>
          </div>
          {/* Change Password Fields directly here */}
          <div className="space-y-3">
            <div>
              <input
                type="password"
                id="currentPassword"
                name="currentPassword"
                placeholder="Current Password"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                onChange={(e) => handleInputChange('currentpassword', e.target.value)}
              />
            </div>
            <div>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                placeholder="New Password"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                onChange={(e) => handleInputChange('password', e.target.value)}
              />
            </div>
            <div>
              <input
                type="password"
                id="confirmNewPassword"
                name="confirmNewPassword"
                placeholder="Confirm New Password"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                onChange={(e) => handleInputChange('confirmpassword', e.target.value)}
              />
            </div>

            {/* Save Button */}
            {passwordFormChanged && (
              <p className="text-sm text-muted-foreground">
                Changes won&apos;t be saved until you press &quot;Save new password&quot;.
              </p>
            )}

            {errors && <p className="text-sm text-red-500">{errors}</p>}

            <div className="pt-2">
              <button
                type="button"
                className="w-full sm:w-auto px-3 py-1.5 bg-primary text-primary-foreground font-medium rounded-md hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onClick={handlePasswordSubmit}
              >
                Save New Password
              </button>
            </div>
          </div>
          {/* Reset Password Option */}
          <div className="pt-4">
            <button
              type="button"
              className="text-sm font-medium text-primary hover:underline"
            >
              Forgot your password? Reset it here.
            </button>
          </div>
        </div>
      </div>


      {/* Connected Accounts Section */}
      <div className="border rounded-lg p-6 shadow-lg bg-card">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium">Connected Accounts</h3>
            <p className="text-sm text-muted-foreground">
              Connect your account to other services for easier login.
            </p>
          </div>
          {oauthProvider ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You are currently connected with {toTitleCase(oauthProvider)}.
              </p>
            </div>
            ) : (
            <div className="flex flex-wrap gap-3"> {/* Use flex-wrap for responsive layout */}
              <button type="button" className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md text-sm font-medium" onClick={() => handleOAuthLogin('google', email)}>
                {/* Placeholder for Google Icon */}
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/><path d="M1 1h22v22H1z" fill="none"/></svg>
                Connect with Google
              </button>
              <button type="button" className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md text-sm font-medium" onClick={() => handleOAuthLogin('facebook', email)}>
                {/* Placeholder for Facebook Icon */}
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"/></svg>
                Connect with Facebook
              </button>
              <button type="button" className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md text-sm font-medium" onClick={() => handleOAuthLogin('discord', email)}>
                {/* Placeholder for Discord Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-discord" viewBox="0 0 16 16">
                <title>Discord</title>
                  <path d="M13.545 2.907a13.2 13.2 0 0 0-3.257-1.011.05.05 0 0 0-.052.025c-.141.25-.297.577-.406.833a12.2 12.2 0 0 0-3.658 0 8 8 0 0 0-.412-.833.05.05 0 0 0-.052-.025c-1.125.194-2.22.534-3.257 1.011a.04.04 0 0 0-.021.018C.356 6.024-.213 9.047.066 12.032q.003.022.021.037a13.3 13.3 0 0 0 3.995 2.02.05.05 0 0 0 .056-.019q.463-.63.818-1.329a.05.05 0 0 0-.01-.059l-.018-.011a9 9 0 0 1-1.248-.595.05.05 0 0 1-.02-.066l.015-.019q.127-.095.248-.195a.05.05 0 0 1 .051-.007c2.619 1.196 5.454 1.196 8.041 0a.05.05 0 0 1 .053.007q.121.1.248.195a.05.05 0 0 1-.004.085 8 8 0 0 1-1.249.594.05.05 0 0 0-.03.03.05.05 0 0 0 .003.041c.24.465.515.909.817 1.329a.05.05 0 0 0 .056.019 13.2 13.2 0 0 0 4.001-2.02.05.05 0 0 0 .021-.037c.334-3.451-.559-6.449-2.366-9.106a.03.03 0 0 0-.02-.019m-8.198 7.307c-.789 0-1.438-.724-1.438-1.612s.637-1.613 1.438-1.613c.807 0 1.45.73 1.438 1.613 0 .888-.637 1.612-1.438 1.612m5.316 0c-.788 0-1.438-.724-1.438-1.612s.637-1.613 1.438-1.613c.807 0 1.451.73 1.438 1.613 0 .888-.631 1.612-1.438 1.612"/>
                </svg>
                Connect with Discord
              </button>
            </div>
            )}
        </div>
      </div>

      {/* Delete Account Section */}
      <div className="border border-destructive/50 rounded-lg p-6 shadow-lg bg-card">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-destructive">Delete Account</h3>
            <p className="text-sm text-muted-foreground">
              Permanently delete your Yaply account and all of your content. This action is not reversible.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDeleteInitiate}
            className="px-4 py-2 bg-destructive text-destructive-foreground font-medium rounded-md hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Delete Your Account
          </button>
        </div>
      </div>

      {/* First Deletion Confirmation Dialog */}
      {showDeleteConfirm1 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-card p-6 rounded-lg shadow-xl max-w-sm w-full">
            <h4 className="text-lg font-semibold text-foreground mb-2">Are you sure?</h4>
            <p className="text-sm text-muted-foreground mb-4">
              This action is permanent and cannot be undone. All your data will be erased.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm1(false)}
                className="px-4 py-2 text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete1}
                className="px-4 py-2 text-sm font-medium bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-md"
              >
                Yes, delete my account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Second Deletion Confirmation Dialog (Username Input) */}
      {showDeleteConfirm2 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-card p-6 rounded-lg shadow-xl max-w-sm w-full">
            <h4 className="text-lg font-semibold text-foreground mb-2">Confirm Deletion</h4>
            <p className="text-sm text-muted-foreground mb-1">
              To confirm, please type your username: <strong className="text-foreground">{currentUsername}</strong>
            </p>
            <p className="text-xs text-muted-foreground mb-4">This is an irreversible action.</p>
            <input
              type="text"
              value={typedUsername}
              onChange={(e) => {
                setTypedUsername(e.target.value);
                if (deleteError) setDeleteError(''); // Clear error when user types
              }}
              placeholder="Type your username here"
              className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm mb-3"
            />
            {deleteError && <p className="text-sm text-red-500 mb-3">{deleteError}</p>}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm2(false);
                  setTypedUsername('');
                  setDeleteError('');
                }}
                className="px-4 py-2 text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFinalDelete}
                disabled={typedUsername !== currentUsername}
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  typedUsername === currentUsername
                    ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                    : 'bg-muted text-muted-foreground cursor-not-allowed'
                }`}
              >
                Confirm Deletion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const BlockingSettings = () => {
  return (
    <div className="border rounded-lg p-6 shadow-lg bg-card">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium">Blocking</h3>
          <p className="text-sm text-muted-foreground">
            When you block someone, that person can no longer follow or message you, and you won't see their notifications.
          </p>
        </div>
        <div>
          <p className="text-sm text-foreground">
            You aren't blocking anyone right now.
          </p>
          {/* Future: Add a way to search for users to block or see a list of blocked users */}
        </div>
      </div>
    </div>
  );
};

export default function SettingsPage() {
  const [userData, setUserData] = useState<{
    userId: string;
    userName?: string | null;
    userDisplayName?: string | null;
    userPfp?: string | null;
  }>();
  const [receivedData, setReceivedData] = useState<string>('not_received');

  useEffect(() => {
    if (receivedData === 'failed') {
      window.location.href = '/login';
    }
  }, [receivedData]);

  const settingsNavItems: SettingsNavItem[] = [
    { name: 'Profile', icon: User, content: <ProfileSettings userData={userData} /> },
    { name: 'Account', icon: LockKeyhole, content: <AccountSettings userData={userData} /> },
    { name: 'Blocking', icon: Shield, content: <BlockingSettings /> },
  ];

  const [activeSetting, setActiveSetting] = useState<string>(settingsNavItems[0].name);

  // take from url query "tab"
  // If "tab" exists in the URL, set the activeSetting accordingly
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    // Clear the params after accessing
    window.history.replaceState({}, document.title, window.location.pathname);
    const tab = params.get("tab");

    if (tab?.toLocaleLowerCase() === "edit") {
      setActiveSetting('Profile');
    } else if (tab?.toLocaleLowerCase() === "manage") {
      setActiveSetting('Account');
    }
  }, [settingsNavItems]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header setUserDataOutside={(value) => {
        // Cast or convert value if necessary
        setUserData(value ?? undefined);
      }} setReceivedData={setReceivedData} />
      <main className="flex-1 py-10 md:py-16">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center text-center space-y-4 mb-10 md:mb-12">
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tighter">
              Settings
            </h1>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
              Manage your account settings and preferences.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
            <aside className="md:w-1/4 lg:w-1/5">
              <nav className="bg-card p-4 rounded-lg shadow-lg border border-border flex flex-col space-y-2">
                {settingsNavItems.map((item) => {
                  const isActive = activeSetting === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      className={`
                        w-full flex items-center justify-start px-3 py-2 rounded-md text-sm font-medium
                        transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                        ${
                          isActive
                            ? 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                            : 'hover:bg-accent hover:text-accent-foreground'
                        }
                      `}
                      onClick={() => setActiveSetting(item.name)}
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>
            <div className="flex-1 md:w-3/4 lg:w-4/5">
              {settingsNavItems.find(item => item.name === activeSetting)?.content}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}