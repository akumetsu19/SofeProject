import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Sparkles, User, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from './AuthProvider';

interface LoginPageProps {
  preSelectedRole?: 'customer' | 'admin' | null;
}

export function LoginPage({ preSelectedRole }: LoginPageProps) {
  const { login, verifyOtp, register, forgotPassword, resetPassword } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpEmail, setOtpEmail] = useState('');
  const [otpRole, setOtpRole] = useState<'customer' | 'admin' | null>(null);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetPage, setResetPage] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [resetConfirmPasswordValue, setResetConfirmPasswordValue] = useState('');
  const [activeTab, setActiveTab] = useState<'signin' | 'signup' | 'admin'>(
    preSelectedRole === 'admin' ? 'admin' : 'signin'
  );

  useEffect(() => {
    if (preSelectedRole === 'admin') {
      setActiveTab('admin');
    }
  }, [preSelectedRole]);

  useEffect(() => {
    let timeoutId: number | undefined;

    const resetTimer = () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      timeoutId = window.setTimeout(() => {
        window.location.reload();
      }, 10 * 60 * 1000);
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      'mousemove',
      'keydown',
      'click',
      'scroll',
      'touchstart',
    ];

    activityEvents.forEach((event) => {
      window.addEventListener(event, resetTimer);
    });

    resetTimer();

    return () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, []);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/reset-password') {
      const params = new URLSearchParams(window.location.search);
      setResetEmail((params.get('email') as string) || '');
      setResetToken((params.get('token') as string) || '');
      setResetPage(true);
    }
  }, []);

  // Add keyboard shortcut for admin access (Ctrl+Shift+D)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        setActiveTab('admin');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = activeTab === 'admin' ? 'admin' : 'customer';

    const result = await login(email, password, role);

    if (!result.success) {
      if (result.message === 'ROLE_MISMATCH_ADMIN_ON_CUSTOMER') {
        setError('Admin credentials detected. Please sign in using the Admin tab.');
        setActiveTab('admin');
      } else {
        setError(result.message || 'Invalid email or password');
      }
    } else if (result.otpRequired) {
      setIsOtpStep(true);
      setOtpEmail(email);
      setOtpRole(role);
      setOtpCode('');
      setInfo('We have sent a 6-digit OTP code to your email. Please enter it below to complete sign in.');
    }

    setIsLoading(false);
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    const result = await forgotPassword(email);

    if (!result.success) {
      setError(result.message || 'Failed to send reset link');
    } else {
      setInfo(result.message || 'If an account exists, a reset link has been sent.');
    }

    setIsLoading(false);
  };

  const handleOtpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setIsLoading(true);

    if (!otpEmail || !otpRole) {
      setError('Missing OTP session, please try logging in again.');
      setIsLoading(false);
      return;
    }

    const result = await verifyOtp(otpEmail, otpCode, otpRole);

    if (!result.success) {
      setError('Invalid or expired OTP');
    } else {
      setIsOtpStep(false);
      setOtpCode('');
      setInfo('Login successful.');
    }

    setIsLoading(false);
  };

  const handleSignupSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    const phone = formData.get('phone') as string;
    const address = formData.get('address') as string;

    // Validate name does not contain any numbers
    if (/\d/.test(name.trim())) {
      setError('Name must not contain any numbers');
      setIsLoading(false);
      return;
    }

    // Validate password match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    // Validate password length
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setIsLoading(false);
      return;
    }

    const result = await register({
      name,
      email,
      password,
      phone,
      address,
    });

    if (!result.success) {
      setError(result.error || 'Registration failed');
    }

    setIsLoading(false);
  };

  if (resetPage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#fef8f3] to-[#f8ede3] dark:from-[#1a1614] dark:to-[#241e1c] flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#FFFD8B]/10 via-[#B0CE88]/10 to-[#4C763B]/10 animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="w-full max-w-md relative z-10 animate-fade-in">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="size-12 text-[#8b6f47] dark:text-[#c4a57b] animate-float" />
            </div>
            <h1 className="mb-2 text-[#3d2817] dark:text-[#f8ede3]">CraftyNeth</h1>
            <p className="text-[#8b6f47] dark:text-[#a89178]">Reset your password</p>
          </div>

          <Card className="border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-white dark:bg-[#2d2420] rounded-3xl shadow-lg">
            <CardHeader className="bg-gradient-to-br from-[#f8ede3] to-white dark:from-[#241e1c] dark:to-[#2d2420] border-b border-[#e8d5c4] dark:border-[#3d342f] rounded-t-3xl">
              <CardTitle className="text-[#3d2817] dark:text-[#f8ede3]">Set New Password</CardTitle>
              <CardDescription className="text-[#8b6f47] dark:text-[#a89178]">
                Enter and confirm your new password
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-password" className="text-[#3d2817] dark:text-[#f8ede3]">New Password</Label>
                  <Input
                    id="reset-password"
                    type="password"
                    required
                    value={resetPasswordValue}
                    onChange={(e) => setResetPasswordValue(e.target.value)}
                    className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reset-confirm-password" className="text-[#3d2817] dark:text-[#f8ede3]">Confirm Password</Label>
                  <Input
                    id="reset-confirm-password"
                    type="password"
                    required
                    value={resetConfirmPasswordValue}
                    onChange={(e) => setResetConfirmPasswordValue(e.target.value)}
                    className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                  />
                </div>

                {error && (
                  <Alert variant="destructive" className="rounded-xl">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {info && !error && (
                  <Alert className="rounded-xl">
                    <AlertDescription>{info}</AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#8b6f47] to-[#a68357] hover:from-[#6d5737] hover:to-[#8b6f47] text-white rounded-xl shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? 'Saving...' : 'Save New Password'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fef8f3] to-[#f8ede3] dark:from-[#1a1614] dark:to-[#241e1c] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#FFFD8B]/10 via-[#B0CE88]/10 to-[#4C763B]/10 animate-pulse" style={{ animationDuration: '8s' }} />
      
      <div className="w-full max-w-md relative z-10 animate-fade-in">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="size-12 text-[#8b6f47] dark:text-[#c4a57b] animate-float" />
          </div>
          <h1 className="mb-2 text-[#3d2817] dark:text-[#f8ede3]">CraftyNeth</h1>
          <p className="text-[#8b6f47] dark:text-[#a89178]">
            Custom Printing & Crochet Store
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as any)}>
          {/* Only show customer tabs - admin tab is hidden */}
          {activeTab !== 'admin' ? (
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-white dark:bg-[#2d2420] border-2 border-[#e8d5c4] dark:border-[#3d342f]">
              <TabsTrigger value="signin" className="gap-2 data-[state=active]:bg-[#f8ede3] dark:data-[state=active]:bg-[#241e1c]">
                <User className="size-4" />
                Log In
              </TabsTrigger>
              <TabsTrigger value="signup" className="gap-2 data-[state=active]:bg-[#f8ede3] dark:data-[state=active]:bg-[#241e1c]">
                <UserPlus className="size-4" />
                Sign Up
              </TabsTrigger>
            </TabsList>
          ) : (
            // Admin header when in admin mode (via shortcut)
            <div className="mb-6 text-center p-4 bg-secondary/10 rounded-xl border-2 border-secondary">
              <div className="flex items-center justify-center gap-2 mb-2">
                <ShieldCheck className="size-6 text-secondary" />
                <h2 className="text-secondary">Admin Access</h2>
              </div>
              <p className="text-sm text-muted-foreground">Press Ctrl+Shift+D to access admin login</p>
              <p className="text-xs text-muted-foreground mt-1">Press Ctrl+Shift+C to return to customer login</p>
            </div>
          )}

          {/* Sign In Tab */}
          <TabsContent value="signin">
            <Card className="border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-white dark:bg-[#2d2420] rounded-3xl shadow-lg">
              <CardHeader className="bg-gradient-to-br from-[#f8ede3] to-white dark:from-[#241e1c] dark:to-[#2d2420] border-b border-[#e8d5c4] dark:border-[#3d342f] rounded-t-3xl">
                <CardTitle className="text-[#3d2817] dark:text-[#f8ede3]">Customer Login</CardTitle>
                <CardDescription className="text-[#8b6f47] dark:text-[#a89178]">
                  Access your account and orders
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {!isOtpStep ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customer-email" className="text-[#3d2817] dark:text-[#f8ede3]">Email</Label>
                    <Input
                      id="customer-email"
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      required
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                  </div>

                  <button
                    type="button"
                    className="text-xs text-[#8b6f47] dark:text-[#a89178] hover:underline"
                    onClick={() => {
                      setIsForgotPassword(true);
                      setError('');
                      setInfo('');
                    }}
                  >
                    Forgot password?
                  </button>
                  <div className="space-y-2">
                    <Label htmlFor="customer-password" className="text-[#3d2817] dark:text-[#f8ede3]">Password</Label>
                    <Input
                      id="customer-password"
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      required
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                  </div>

                  {error && (
                    <Alert variant="destructive" className="rounded-xl">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {info && !error && (
                    <Alert className="rounded-xl">
                      <AlertDescription>{info}</AlertDescription>
                    </Alert>
                  )}

                  {!isForgotPassword ? (
                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-to-r from-[#8b6f47] to-[#a68357] hover:from-[#6d5737] hover:to-[#8b6f47] text-white rounded-xl shadow-lg" 
                      disabled={isLoading}
                    >
                      {isLoading ? 'Signing in...' : 'Sign In'}
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="button"
                        onClick={() => {
                          setIsForgotPassword(false);
                          setError('');
                          setInfo('');
                        }}
                        variant="outline"
                        className="w-full rounded-xl mb-2"
                        disabled={isLoading}
                      >
                        Back to login
                      </Button>
                      <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 mt-2">
                        <div className="space-y-2">
                          <Label htmlFor="forgot-email" className="text-[#3d2817] dark:text-[#f8ede3]">Email</Label>
                          <Input
                            id="forgot-email"
                            name="email"
                            type="email"
                            placeholder="your@email.com"
                            required
                            className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                          />
                        </div>

                        <Button
                          type="submit"
                          className="w-full bg-gradient-to-r from-[#8b6f47] to-[#a68357] hover:from-[#6d5737] hover:to-[#8b6f47] text-white rounded-xl shadow-lg"
                          disabled={isLoading}
                        >
                          {isLoading ? 'Sending link...' : 'Send reset link'}
                        </Button>
                      </form>
                    </>
                  )}

                </form>
                ) : (
                <form onSubmit={handleOtpSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customer-otp" className="text-[#3d2817] dark:text-[#f8ede3]">OTP Code</Label>
                    <Input
                      id="customer-otp"
                      name="otp"
                      type="text"
                      placeholder="Enter 6-digit code"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                    <p className="text-xs text-[#8b6f47] dark:text-[#a89178]">
                      We sent the code to {otpEmail || 'your email'}
                    </p>
                  </div>

                  {error && (
                    <Alert variant="destructive" className="rounded-xl">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {info && !error && (
                    <Alert className="rounded-xl">
                      <AlertDescription>{info}</AlertDescription>
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-[#8b6f47] to-[#a68357] hover:from-[#6d5737] hover:to-[#8b6f47] text-white rounded-xl shadow-lg"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Verifying OTP...' : 'Verify OTP'}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full rounded-xl"
                    disabled={isLoading}
                    onClick={() => {
                      setIsOtpStep(false);
                      setOtpCode('');
                      setError('');
                      setInfo('');
                    }}
                  >
                    Back to email & password
                  </Button>
                </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sign Up Tab */}
          <TabsContent value="signup">
            <Card className="border-2 border-[#e8d5c4] dark:border-[#3d342f] bg-white dark:bg-[#2d2420] rounded-3xl shadow-lg">
              <CardHeader className="bg-gradient-to-br from-[#f8ede3] to-white dark:from-[#241e1c] dark:to-[#2d2420] border-b border-[#e8d5c4] dark:border-[#3d342f] rounded-t-3xl">
                <CardTitle className="text-[#3d2817] dark:text-[#f8ede3]">Create Account</CardTitle>
                <CardDescription className="text-[#8b6f47] dark:text-[#a89178]">
                  Fill in your details to get started
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name" className="text-[#3d2817] dark:text-[#f8ede3]">Full Name *</Label>
                    <Input
                      id="signup-name"
                      name="name"
                      type="text"
                      placeholder="Juan Dela Cruz"
                      required
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email" className="text-[#3d2817] dark:text-[#f8ede3]">Email *</Label>
                    <Input
                      id="signup-email"
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      required
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-phone" className="text-[#3d2817] dark:text-[#f8ede3]">Phone Number *</Label>
                    <Input
                      id="signup-phone"
                      name="phone"
                      type="tel"
                      placeholder="09XX XXX XXXX"
                      required
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                    <p className="text-xs text-[#8b6f47] dark:text-[#a89178]">
                      Format: 09XXXXXXXXX or +639XXXXXXXXX
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-address" className="text-[#3d2817] dark:text-[#f8ede3]">Complete Address *</Label>
                    <Textarea
                      id="signup-address"
                      name="address"
                      placeholder="Street, Barangay, City, Province"
                      required
                      rows={3}
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password" className="text-[#3d2817] dark:text-[#f8ede3]">Password *</Label>
                    <Input
                      id="signup-password"
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      required
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                    <p className="text-xs text-[#8b6f47] dark:text-[#a89178]">
                      Minimum 6 characters
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-confirm-password" className="text-[#3d2817] dark:text-[#f8ede3]">Confirm Password *</Label>
                    <Input
                      id="signup-confirm-password"
                      name="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      required
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                  </div>

                  {error && (
                    <Alert variant="destructive" className="rounded-xl">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-[#6b9b7b] to-[#7fb89e] hover:from-[#5b8b6b] hover:to-[#6b9b7b] text-white rounded-xl shadow-lg" 
                    disabled={isLoading}
                  >
                    {isLoading ? 'Creating Account...' : 'Create Account'}
                  </Button>

                  <p className="text-xs text-center text-[#8b6f47] dark:text-[#a89178]">
                    * All fields are required
                  </p>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admin Tab - Hidden from normal view, only accessible via keyboard shortcut */}
          <TabsContent value="admin">
            <Card className="border-2 border-secondary bg-white dark:bg-[#2d2420] rounded-3xl shadow-lg">
              <CardHeader className="bg-gradient-to-br from-secondary/20 to-white dark:from-secondary/10 dark:to-[#2d2420] border-b border-secondary/30 rounded-t-3xl">
                <CardTitle className="text-[#3d2817] dark:text-[#f8ede3]">Admin Login</CardTitle>
                <CardDescription className="text-[#8b6f47] dark:text-[#a89178]">
                  Manage orders, products, and inventory
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {!isOtpStep ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="admin-email" className="text-[#3d2817] dark:text-[#f8ede3]">Email</Label>
                    <Input
                      id="admin-email"
                      name="email"
                      type="email"
                      placeholder="ilcarpio3956qc@student.fatima.edu.ph"
                      defaultValue="ilcarpio3956qc@student.fatima.edu.ph"
                      required
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="admin-password" className="text-[#3d2817] dark:text-[#f8ede3]">Password</Label>
                    <Input
                      id="admin-password"
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      defaultValue="warlordid619"
                      required
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                  </div>

                  {error && (
                    <Alert variant="destructive" className="rounded-xl">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {info && !error && (
                    <Alert className="rounded-xl">
                      <AlertDescription>{info}</AlertDescription>
                    </Alert>
                  )}

                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-white rounded-xl shadow-lg" 
                    disabled={isLoading}
                  >
                    {isLoading ? 'Signing in...' : 'Sign In as Admin'}
                  </Button>

                  </form>
                ) : (
                <form onSubmit={handleOtpSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="admin-otp" className="text-[#3d2817] dark:text-[#f8ede3]">OTP Code</Label>
                    <Input
                      id="admin-otp"
                      name="otp"
                      type="text"
                      placeholder="Enter 6-digit code"
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="bg-[#fef8f3] dark:bg-[#1a1614] border-[#e8d5c4] dark:border-[#3d342f] text-[#3d2817] dark:text-[#f8ede3] rounded-xl"
                    />
                    <p className="text-xs text-[#8b6f47] dark:text-[#a89178]">
                      We sent the code to {otpEmail || 'your email'}
                    </p>
                  </div>

                  {error && (
                    <Alert variant="destructive" className="rounded-xl">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {info && !error && (
                    <Alert className="rounded-xl">
                      <AlertDescription>{info}</AlertDescription>
                    </Alert>
                  )}

                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-white rounded-xl shadow-lg"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Verifying OTP...' : 'Verify OTP'}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full rounded-xl"
                    disabled={isLoading}
                    onClick={() => {
                      setIsOtpStep(false);
                      setOtpCode('');
                      setError('');
                      setInfo('');
                    }}
                  >
                    Back to email & password
                  </Button>
                </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
