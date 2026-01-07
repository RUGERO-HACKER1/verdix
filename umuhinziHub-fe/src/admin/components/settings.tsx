import { useState, useEffect } from "react";
import {
  Settings,
  User,
  Mail,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  Save,
  Loader2,
} from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/services/api';
import { useToast } from '@/components/ui/use-toast';

interface SettingSection {
  id: string;
  title: string;
  description: string;
  icon: React.ReactElement;
}

// Add interface for profile data from backend
interface ProfileData {
  full_name: string;
  region: string;
  village: string;
  phone_number?: string;
}

export default function Setting() {
  const [activeSection, setActiveSection] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);
  
  // Add these state variables for fetching and updating profile
  const { user, token, updateUserProfile } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Add form data state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: user?.email || '',
    phone: '',
    location: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Add useEffect to fetch admin profile data on component mount
  useEffect(() => {
    const fetchAdminProfile = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        // Fetch profile data from backend
        // ✅ *** FIX 1: Removed 'token' property ***
        const profile = await apiFetch<ProfileData>('/profiles/me');
        
        // Split full_name into first and last name
        const nameParts = profile.full_name?.split(' ') || ['', ''];
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        
        // Update form data with fetched profile
        setFormData(prev => ({
          ...prev,
          firstName,
          lastName,
          phone: profile.phone_number || '',
          location: profile.region && profile.village 
            ? `${profile.village}, ${profile.region}` 
            : (profile.region || ''),
        }));
      } catch (error) {
        console.error("Failed to fetch admin profile:", error);
        toast({
          title: "Error",
          description: "Could not load your profile data.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminProfile();
  }, [token, toast]);

  // Add function to handle saving profile changes
  const handleSaveChanges = async () => {
    setIsSaving(true);

    try {
      // Split location into village and region
      const [village, region] = formData.location.split(',').map(s => s.trim());
      
      // Combine first and last name
      const fullName = `${formData.firstName} ${formData.lastName}`.trim();

      // Update profile via API
      // ✅ *** FIX 2: Removed 'token' property ***
      await apiFetch('/profiles/me', {
        method: 'PUT',
        body: {
          full_name: fullName,
          phone_number: formData.phone,
          region: region || village || '',
          village: region ? village : '',
        },
      });

      // Update auth context with new name
      updateUserProfile({ name: fullName });

      toast({
        title: "Success",
        description: "Profile updated successfully!",
      });

      // Clear password fields after successful save
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      toast({
        title: "Update Failed",
        description: error.message || "Could not update profile.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const settingSections: SettingSection[] = [
    { id: "profile", title: "Profile", description: "Personal information", icon: <User className="w-4 h-4" /> },
  ];

  const renderProfileSection = () => (
    <div className="space-y-6">
      {/* Show loading spinner while fetching data */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="ml-4 text-muted-foreground">Loading Profile...</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4 mb-6">
            {/* ✅ Changed bg-green-500 to bg-primary */}
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-primary-foreground" />
            </div>
            <div>
              {/* ✅ Changed text-white to text-foreground */}
              <h2 className="text-xl font-semibold text-foreground">
                {formData.firstName} {formData.lastName}
              </h2>
              {/* ✅ Changed text-gray-400 to text-muted-foreground */}
              <p className="text-muted-foreground">UmuhinziHub Administrator</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              {/* ✅ Changed text-gray-300 to text-foreground */}
              <label className="block text-sm font-medium text-foreground mb-2">First Name</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                disabled={isSaving}
                // ✅ Changed bg-gray-800, border-gray-700, text-white to theme colors
                className="w-full px-3 py-2 bg-background border border-input text-foreground rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                disabled={isSaving}
                className="w-full px-3 py-2 bg-background border border-input text-foreground rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-foreground mb-2">Email</label>
              <div className="relative">
                {/* ✅ Changed text-gray-400 to text-muted-foreground */}
                <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled
                  className="w-full pl-10 pr-3 py-2 bg-background border border-input text-foreground rounded-lg focus:outline-none focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  disabled={isSaving}
                  className="w-full pl-10 pr-3 py-2 bg-background border border-input text-foreground rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  disabled={isSaving}
                  placeholder="e.g. Gikondo, Kigali"
                  className="w-full pl-10 pr-3 py-2 bg-background border border-input text-foreground rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <h3 className="text-lg font-semibold text-foreground mb-4">Change Password</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Current Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={formData.currentPassword}
                    onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                    disabled={isSaving}
                    className="w-full px-3 py-2 bg-background border border-input text-foreground rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">New Password</label>
                  <input
                    type="password"
                    value={formData.newPassword}
                    onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                    disabled={isSaving}
                    className="w-full px-3 py-2 bg-background border border-input text-foreground rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Confirm Password</label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    disabled={isSaving}
                    className="w-full px-3 py-2 bg-background border border-input text-foreground rounded-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderSection = () => {
    switch (activeSection) {
      case "profile":
        return renderProfileSection();
      default:
        return <div className="text-muted-foreground">Select a setting section from the navigation.</div>;
    }
  };

  return (
    // ✅ Changed bg-[#0A0E1A] to bg-background and removed max-width centering
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      {/* ✅ Changed border-gray-800 to border-border */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div className="flex items-center gap-3">
          {/* ✅ Changed bg-green-500 to bg-primary */}
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Settings className="w-5 h-5 text-primary-foreground" />
          </div>
          {/* ✅ Changed text-white to text-foreground */}
          <h1 className="text-xl font-semibold text-foreground">Settings</h1>
        </div>
        <div className="flex items-center gap-2">
          {/* ✅ Changed bg-green-500/hover:bg-green-600 to bg-primary/hover:bg-primary/90 */}
          <button 
            onClick={handleSaveChanges}
            disabled={isSaving || isLoading}
            className="px-4 py-2 bg-primary hover:bg-primary/90 rounded-lg text-primary-foreground flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>

      {/* ✅ Changed bg-[#0F1419] and border-gray-800 to bg-card and border-border */}
      <div className="bg-card border-b border-border">
        <div className="flex overflow-x-auto">
          {settingSections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              // ✅ Changed green colors to primary and gray colors to theme colors
              className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
                activeSection === section.id
                  ? "border-primary text-primary bg-primary/10"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              {section.icon}
              <span className="font-medium">{section.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ✅ Removed max-w-4xl and mx-auto to make it full width */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="mb-6">
            {/* ✅ Changed text-white to text-foreground */}
            <h2 className="text-2xl font-semibold text-foreground capitalize">{activeSection}</h2>
            {/* ✅ Changed text-gray-400 to text-muted-foreground */}
            <p className="text-muted-foreground mt-1">
              {settingSections.find(s => s.id === activeSection)?.description}
            </p>
          </div>
          {renderSection()}
        </div>
      </div>
    </div>
  );
}