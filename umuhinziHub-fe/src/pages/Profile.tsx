import { useState, useEffect } from 'react';
import { User, Loader2, Bell, Eye, LogOut, Trash2, ChevronRight, Save, Settings, Shield, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/services/api';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';

interface ProfileData {
  full_name: string;
  region: string;
  village: string;
  phone_number?: string;
}

interface NotificationSettings {
  email_alerts: boolean;
  sms_alerts: boolean;
  weather_alerts: boolean;
  crop_health_alerts: boolean;
}

export default function Profile() {
  const { user, token, updateUserProfile, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'personal' | 'notifications' | 'security' | 'farm'>('personal');
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phoneNumber: '',
    location: '',
  });
  
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    email_alerts: true,
    sms_alerts: false,
    weather_alerts: true,
    crop_health_alerts: true,
  });

  const [farmSettings, setFarmSettings] = useState({
    preferredLanguage: 'en',
    irrigationReminders: true,
    plantingReminders: true,
    harvestReminders: true,
  });

  const [securitySettings, setSecuritySettings] = useState({
    showPassword: false,
    twoFactorEnabled: false,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const profile = await apiFetch<ProfileData>('/profiles/me', { token });
        setFormData(prev => ({
          ...prev,
          fullName: profile.full_name || prev.fullName,
          phoneNumber: profile.phone_number || '',
          location: profile.region && profile.village ? `${profile.village}, ${profile.region}` : (profile.region || ''),
        }));
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        toast({
          title: "Error",
          description: "Could not load your profile data.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [token, toast]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    const [village, region] = formData.location.split(',').map(s => s.trim());

    try {
      await apiFetch('/profiles/me', {
        method: 'PUT',
        token: token!,
        body: {
          full_name: formData.fullName,
          phone_number: formData.phoneNumber,
          region: region || village || '',
          village: region ? village : '',
        },
      });
      updateUserProfile({ name: formData.fullName });
      
      // Notify admin about profile update
      try {
        await apiFetch('/admin/notifications', {
          method: 'POST',
          token: token!,
          body: {
            type: 'farmer_action',
            title: 'Profile Updated',
            message: `${formData.fullName} updated their profile information.`,
          },
        });
      } catch (notifError) {
        console.error('Failed to send notification to admin:', notifError);
      }
      
      toast({ title: "Success", description: "Profile updated successfully!" });
    } catch (error: any) {
      toast({ title: "Update Failed", description: error.message || "Could not update profile.", variant: "destructive" });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleNotificationUpdate = async () => {
    setIsUpdating(true);
    try {
      await apiFetch('/settings/notifications', {
        method: 'PUT',
        token: token!,
        body: notificationSettings,
      });
      toast({ title: "Success", description: "Notification settings updated!" });
    } catch (error: any) {
      toast({ title: "Failed", description: error.message, variant: "destructive" });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleFarmSettingsUpdate = async () => {
    setIsUpdating(true);
    try {
      await apiFetch('/settings/farm', {
        method: 'PUT',
        token: token!,
        body: farmSettings,
      });
      toast({ title: "Success", description: "Farm settings updated!" });
    } catch (error: any) {
      toast({ title: "Failed", description: error.message, variant: "destructive" });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/login');
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure? This action cannot be undone. All your data will be permanently deleted.')) {
      toast({ title: "Account Deletion", description: "Feature coming soon", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="px-6 py-8">
        <h1 className="text-foreground text-3xl font-semibold mb-8">Settings & Profile</h1>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">Loading your profile...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-card border border-border rounded-2xl overflow-hidden sticky top-4">
                {/* Profile Mini Card */}
                <div className="bg-gradient-to-r from-primary to-primary/80 text-white p-4 flex flex-col items-center">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-3">
                    <User size={32} className="text-white" />
                  </div>
                  <h3 className="font-semibold text-center truncate">{formData.fullName}</h3>
                  <p className="text-xs opacity-90 text-center truncate">{formData.email}</p>
                </div>

                {/* Navigation Buttons */}
                <nav className="p-4 space-y-2">
                  {[
                    { id: 'personal', label: 'Personal Info', icon: User },
                    { id: 'notifications', label: 'Notifications', icon: Bell },
                    { id: 'farm', label: 'Farm Settings', icon: Settings },
                    { id: 'security', label: 'Security', icon: Shield },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id as any)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
                        activeTab === item.id
                          ? 'bg-primary/10 text-primary border-l-4 border-primary'
                          : 'text-muted-foreground hover:bg-secondary'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <item.icon size={18} />
                        <span>{item.label}</span>
                      </div>
                      {activeTab === item.id && <ChevronRight size={16} />}
                    </button>
                  ))}
                </nav>

                {/* Logout Button */}
                <div className="p-4 border-t border-border">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg font-medium text-sm transition-colors"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="lg:col-span-3 space-y-6">
              {/* Personal Info Tab */}
              {activeTab === 'personal' && (
                <div className="bg-card border border-border rounded-2xl p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <User size={24} className="text-primary" />
                    <h2 className="text-foreground text-2xl font-semibold">Personal Information</h2>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-foreground text-sm font-medium mb-2 block">Full Name</label>
                        <input
                          type="text"
                          value={formData.fullName || ''}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          disabled={isUpdating}
                          className="w-full bg-background text-foreground px-4 py-3 rounded-xl border border-input focus:outline-none focus:ring-2 focus:ring-primary"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="text-foreground text-sm font-medium mb-2 block">Email</label>
                        <input
                          type="email"
                          value={formData.email || ''}
                          disabled
                          className="w-full bg-background text-muted-foreground px-4 py-3 rounded-xl border border-input opacity-60"
                        />
                        <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="text-foreground text-sm font-medium mb-2 block">Phone Number</label>
                        <input
                          type="tel"
                          value={formData.phoneNumber || ''}
                          onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                          disabled={isUpdating}
                          placeholder="+250..."
                          className="w-full bg-background text-foreground px-4 py-3 rounded-xl border border-input focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      
                      <div>
                        <label className="text-foreground text-sm font-medium mb-2 block">Location (Village, Region)</label>
                        <input
                          type="text"
                          value={formData.location || ''}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          disabled={isUpdating}
                          placeholder="e.g. Gikondo, Kigali"
                          className="w-full bg-background text-foreground px-4 py-3 rounded-xl border border-input focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-3 rounded-xl transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                      {isUpdating && <Loader2 className="h-4 w-4 animate-spin" />}
                      <Save size={18} />
                      {isUpdating ? 'Updating...' : 'Save Changes'}
                    </button>
                  </form>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div className="bg-card border border-border rounded-2xl p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <Bell size={24} className="text-primary" />
                    <h2 className="text-foreground text-2xl font-semibold">Notification Preferences</h2>
                  </div>

                  <div className="space-y-4 mb-6">
                    {[
                      { key: 'email_alerts', label: 'Email Alerts', description: 'Receive important updates via email' },
                      { key: 'sms_alerts', label: 'SMS Alerts', description: 'Get critical alerts via SMS' },
                      { key: 'weather_alerts', label: 'Weather Alerts', description: 'Receive weather-related notifications' },
                      { key: 'crop_health_alerts', label: 'Crop Health Alerts', description: 'Get notified about crop health issues' },
                    ].map((setting) => (
                      <div key={setting.key} className="flex items-center justify-between p-4 bg-background rounded-lg border border-input hover:border-primary/30 transition-colors">
                        <div>
                          <p className="text-foreground font-medium">{setting.label}</p>
                          <p className="text-muted-foreground text-sm">{setting.description}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={notificationSettings[setting.key as keyof NotificationSettings]}
                          onChange={(e) => setNotificationSettings({
                            ...notificationSettings,
                            [setting.key]: e.target.checked
                          })}
                          className="w-5 h-5 text-primary rounded cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleNotificationUpdate}
                    disabled={isUpdating}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-3 rounded-xl transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {isUpdating && <Loader2 className="h-4 w-4 animate-spin" />}
                    <Save size={18} />
                    Save Preferences
                  </button>
                </div>
              )}

              {/* Farm Settings Tab */}
              {activeTab === 'farm' && (
                <div className="bg-card border border-border rounded-2xl p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <Settings size={24} className="text-primary" />
                    <h2 className="text-foreground text-2xl font-semibold">Farm Settings</h2>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="text-foreground text-sm font-medium mb-3 block">Preferred Language</label>
                      <select
                        value={farmSettings.preferredLanguage}
                        onChange={(e) => setFarmSettings({ ...farmSettings, preferredLanguage: e.target.value })}
                        className="w-full bg-background text-foreground px-4 py-3 rounded-xl border border-input focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="en">English</option>
                        <option value="rw">Kinyarwanda</option>
                        <option value="fr">Français</option>
                        <option value="sw">Kiswahili</option>
                      </select>
                    </div>

                    <div className="space-y-4">
                      <p className="text-foreground font-medium">Farming Reminders</p>
                      {[
                        { key: 'irrigationReminders', label: 'Irrigation Reminders', description: 'Get reminded when to irrigate' },
                        { key: 'plantingReminders', label: 'Planting Reminders', description: 'Seasonal planting suggestions' },
                        { key: 'harvestReminders', label: 'Harvest Reminders', description: 'Optimal harvest time alerts' },
                      ].map((setting) => (
                        <div key={setting.key} className="flex items-center justify-between p-4 bg-background rounded-lg border border-input hover:border-primary/30 transition-colors">
                          <div>
                            <p className="text-foreground font-medium">{setting.label}</p>
                            <p className="text-muted-foreground text-sm">{setting.description}</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={farmSettings[setting.key as keyof typeof farmSettings] as boolean}
                            onChange={(e) => setFarmSettings({
                              ...farmSettings,
                              [setting.key]: e.target.checked
                            })}
                            className="w-5 h-5 text-primary rounded cursor-pointer"
                          />
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={handleFarmSettingsUpdate}
                      disabled={isUpdating}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-3 rounded-xl transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                      {isUpdating && <Loader2 className="h-4 w-4 animate-spin" />}
                      <Save size={18} />
                      Save Settings
                    </button>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div className="bg-card border border-border rounded-2xl p-8 space-y-6">
                  <div className="flex items-center gap-3 mb-6">
                    <Shield size={24} className="text-primary" />
                    <h2 className="text-foreground text-2xl font-semibold">Security Settings</h2>
                  </div>

                  {/* Change Password */}
                  <div className="border-b border-border pb-6">
                    <h3 className="text-foreground font-semibold mb-4">Change Password</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-foreground text-sm font-medium mb-2 block">Current Password</label>
                        <div className="relative">
                          <input
                            type={securitySettings.showPassword ? 'text' : 'password'}
                            placeholder="Enter current password"
                            className="w-full bg-background text-foreground px-4 py-3 rounded-xl border border-input focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                          <button
                            type="button"
                            onClick={() => setSecuritySettings({ ...securitySettings, showPassword: !securitySettings.showPassword })}
                            className="absolute right-4 top-3 text-muted-foreground hover:text-foreground"
                          >
                            <Eye size={18} />
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="text-foreground text-sm font-medium mb-2 block">New Password</label>
                        <input
                          type="password"
                          placeholder="Enter new password"
                          className="w-full bg-background text-foreground px-4 py-3 rounded-xl border border-input focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div>
                        <label className="text-foreground text-sm font-medium mb-2 block">Confirm New Password</label>
                        <input
                          type="password"
                          placeholder="Confirm new password"
                          className="w-full bg-background text-foreground px-4 py-3 rounded-xl border border-input focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6 py-2 rounded-lg transition-colors">
                        Update Password
                      </button>
                    </div>
                  </div>

                  {/* Two-Factor Authentication */}
                  <div className="border-b border-border pb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-foreground font-semibold">Two-Factor Authentication</h3>
                        <p className="text-muted-foreground text-sm mt-1">Add extra security to your account</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={securitySettings.twoFactorEnabled}
                        onChange={(e) => setSecuritySettings({ ...securitySettings, twoFactorEnabled: e.target.checked })}
                        className="w-5 h-5 text-primary rounded cursor-pointer"
                      />
                    </div>
                    {securitySettings.twoFactorEnabled && (
                      <p className="text-green-600 text-sm">✓ Two-factor authentication is enabled</p>
                    )}
                  </div>

                  {/* Danger Zone */}
                  <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                    <h3 className="text-red-800 font-semibold mb-3 flex items-center gap-2">
                      <AlertCircle size={20} />
                      Danger Zone
                    </h3>
                    <button
                      onClick={handleDeleteAccount}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                    >
                      <Trash2 size={16} />
                      Delete Account Permanently
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}