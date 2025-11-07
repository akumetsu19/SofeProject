import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  MapPin, 
  Camera, 
  Eye, 
  EyeOff,
  Check,
  X,
  Upload,
  AtSign
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Separator } from './ui/separator';
import { useAuth } from './AuthProvider';

interface ProfileData {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  profilePicture: string;
}

interface ValidationErrors {
  fullName?: string;
  username?: string;
  email?: string;
  phone?: string;
  password?: string;
  address?: string;
}

export function ProfileEdit() {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize profile data from authenticated user
  const [formData, setFormData] = useState<ProfileData>({
    fullName: user?.name || '',
    username: user?.email.split('@')[0] || '',
    email: user?.email || '',
    phone: user?.phone || '',
    password: '',
    address: user?.address || '',
    profilePicture: '',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Update form data when user changes (e.g., after login)
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.name,
        username: user.email.split('@')[0],
        email: user.email,
        phone: user.phone,
        password: '',
        address: user.address,
        profilePicture: '',
      });
    }
  }, [user]);

  const validateField = (name: keyof ProfileData, value: string): string | undefined => {
    switch (name) {
      case 'fullName':
        if (!value.trim()) return 'Full name is required';
        if (value.trim().length < 2) return 'Name must be at least 2 characters';
        return undefined;
      
      case 'username':
        if (!value.trim()) return 'Username is required';
        if (value.length < 3) return 'Username must be at least 3 characters';
        if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Username can only contain letters, numbers, and underscores';
        return undefined;
      
      case 'email':
        if (!value.trim()) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Invalid email format';
        return undefined;
      
      case 'phone':
        if (!value.trim()) return 'Phone number is required';
        if (!/^09\d{9}$/.test(value)) return 'Invalid Philippine phone number (09XXXXXXXXX)';
        return undefined;
      
      case 'password':
        if (value && value.length < 8) return 'Password must be at least 8 characters';
        return undefined;
      
      case 'address':
        if (!value.trim()) return 'Address is required';
        if (value.trim().length < 5) return 'Please provide a complete address';
        return undefined;
      
      default:
        return undefined;
    }
  };

  const handleInputChange = (name: keyof ProfileData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Validate on change if field has been touched
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (name: keyof ProfileData) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setFormData(prev => ({ ...prev, profilePicture: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    // Validate all fields
    const newErrors: ValidationErrors = {};
    let hasErrors = false;

    (Object.keys(formData) as Array<keyof ProfileData>).forEach(key => {
      if (key !== 'profilePicture') {
        const error = validateField(key, formData[key]);
        if (error) {
          newErrors[key] = error;
          hasErrors = true;
        }
      }
    });

    setErrors(newErrors);
    setTouched({
      fullName: true,
      username: true,
      email: true,
      phone: true,
      password: true,
      address: true,
    });

    if (hasErrors) {
      toast.error('Please fix the errors before saving');
      return;
    }

    // Update user profile in context and localStorage
    updateProfile({
      name: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
    });

    setIsEditing(false);
    toast.success('Profile updated successfully!', {
      description: 'Your changes have been saved.',
    });
  };

  const handleCancel = () => {
    // Reset to current user data
    if (user) {
      setFormData({
        fullName: user.name,
        username: user.email.split('@')[0],
        email: user.email,
        phone: user.phone,
        password: '',
        address: user.address,
        profilePicture: '',
      });
    }
    setImagePreview('');
    setErrors({});
    setTouched({});
    setIsEditing(false);
    toast.info('Changes discarded');
  };

  const getInputClassName = (fieldName: keyof ProfileData) => {
    if (!touched[fieldName]) return '';
    if (errors[fieldName]) return 'border-destructive focus-visible:ring-destructive';
    return 'border-primary focus-visible:ring-primary';
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Show message if no user is logged in
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="border-2 card-elevated">
          <CardContent className="pt-6 text-center">
            <User className="size-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">Not Logged In</h2>
            <p className="text-muted-foreground">Please log in to view and edit your profile.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Profile Settings</h1>
        <p className="text-muted-foreground">Manage your account information and preferences</p>
      </div>

      <div className="grid gap-6">
        {/* Profile Picture Card */}
        <Card className="border-2 card-elevated">
          <CardHeader>
            <CardTitle>Profile Picture</CardTitle>
            <CardDescription>Upload a photo to personalize your account</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="relative">
                <Avatar className="size-32 border-4 border-border">
                  <AvatarImage src={imagePreview || formData.profilePicture} alt={formData.fullName} />
                  <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                    {getInitials(formData.fullName)}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 p-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors border-2 border-background"
                  >
                    <Camera className="size-4" />
                  </button>
                )}
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <h3 className="font-semibold mb-1">{formData.fullName}</h3>
                <p className="text-sm text-muted-foreground mb-4">@{formData.username}</p>
                
                {isEditing && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="gap-2"
                    >
                      <Upload className="size-4" />
                      Upload New Photo
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                      JPG, PNG or GIF. Max size 5MB.
                    </p>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Information Card */}
        <Card className="border-2 card-elevated">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details</CardDescription>
              </div>
              {!isEditing && (
                <Button onClick={() => setIsEditing(true)} className="gradient-bg-primary">
                  <User className="size-4 mr-2" />
                  Edit Profile
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6">
              {/* Full Name */}
              <div className="grid gap-2">
                <Label htmlFor="fullName" className="flex items-center gap-2">
                  <User className="size-4 text-muted-foreground" />
                  Full Name
                  {touched.fullName && !errors.fullName && (
                    <Check className="size-4 text-primary ml-auto" />
                  )}
                </Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  onBlur={() => handleBlur('fullName')}
                  disabled={!isEditing}
                  className={getInputClassName('fullName')}
                  placeholder="Enter your full name"
                />
                {touched.fullName && errors.fullName && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <X className="size-3" />
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Username */}
              <div className="grid gap-2">
                <Label htmlFor="username" className="flex items-center gap-2">
                  <AtSign className="size-4 text-muted-foreground" />
                  Username
                  {touched.username && !errors.username && (
                    <Check className="size-4 text-primary ml-auto" />
                  )}
                </Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  onBlur={() => handleBlur('username')}
                  disabled={!isEditing}
                  className={getInputClassName('username')}
                  placeholder="Choose a username"
                />
                {touched.username && errors.username && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <X className="size-3" />
                    {errors.username}
                  </p>
                )}
              </div>

              <Separator />

              {/* Email */}
              <div className="grid gap-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="size-4 text-muted-foreground" />
                  Email Address
                  {touched.email && !errors.email && (
                    <Check className="size-4 text-primary ml-auto" />
                  )}
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  disabled={!isEditing}
                  className={getInputClassName('email')}
                  placeholder="your.email@example.com"
                />
                {touched.email && errors.email && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <X className="size-3" />
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div className="grid gap-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="size-4 text-muted-foreground" />
                  Phone Number
                  {touched.phone && !errors.phone && (
                    <Check className="size-4 text-primary ml-auto" />
                  )}
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  onBlur={() => handleBlur('phone')}
                  disabled={!isEditing}
                  className={getInputClassName('phone')}
                  placeholder="09XXXXXXXXX"
                />
                {touched.phone && errors.phone && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <X className="size-3" />
                    {errors.phone}
                  </p>
                )}
              </div>

              <Separator />

              {/* Password */}
              <div className="grid gap-2">
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Lock className="size-4 text-muted-foreground" />
                  Password
                  {formData.password && touched.password && !errors.password && (
                    <Check className="size-4 text-primary ml-auto" />
                  )}
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    onBlur={() => handleBlur('password')}
                    disabled={!isEditing}
                    className={getInputClassName('password')}
                    placeholder={isEditing ? "Enter new password (optional)" : "••••••••"}
                  />
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  )}
                </div>
                {isEditing && !formData.password && (
                  <p className="text-xs text-muted-foreground">Leave blank to keep current password</p>
                )}
                {touched.password && errors.password && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <X className="size-3" />
                    {errors.password}
                  </p>
                )}
              </div>

              <Separator />

              {/* Address */}
              <div className="grid gap-2">
                <Label htmlFor="address" className="flex items-center gap-2">
                  <MapPin className="size-4 text-muted-foreground" />
                  Address
                  {touched.address && !errors.address && (
                    <Check className="size-4 text-primary ml-auto" />
                  )}
                </Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  onBlur={() => handleBlur('address')}
                  disabled={!isEditing}
                  className={getInputClassName('address')}
                  placeholder="Enter your complete address"
                  rows={3}
                />
                {touched.address && errors.address && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <X className="size-3" />
                    {errors.address}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex flex-col sm:flex-row gap-3 mt-8 pt-6 border-t">
                <Button
                  onClick={handleSave}
                  className="gradient-bg-primary flex-1 sm:flex-none"
                >
                  <Check className="size-4 mr-2" />
                  Save Changes
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="flex-1 sm:flex-none"
                >
                  <X className="size-4 mr-2" />
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
