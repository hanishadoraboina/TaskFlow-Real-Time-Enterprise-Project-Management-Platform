import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Save, User, Lock, Eye, Bell, Globe, CheckCircle2 } from 'lucide-react';
import Card from '../../components/Common/Card';
import Button from '../../components/Common/Button';
import Input from '../../components/Common/Input';

const SettingsPage = () => {
  const { user, updateProfile } = useAuth();

  // Profile fields state
  const [name, setName] = useState(user?.name || 'Hanisha');
  const [role, setRole] = useState(user?.role || 'Lead Developer');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [profileSuccess, setProfileSuccess] = useState('');

  // Password fields state
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  // Notification checklist states
  const [notifs, setNotifs] = useState({
    emailAssigned: true,
    emailComments: true,
    pushTomorrow: false,
    slackCompleted: true
  });
  const [notifSuccess, setNotifSuccess] = useState('');

  // Language & Theme states
  const [lang, setLang] = useState('English');
  const [theme, setTheme] = useState('Light');
  const [prefsSuccess, setPrefsSuccess] = useState('');

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setProfileSuccess('');
    
    if (!name.trim()) return;
    const res = updateProfile({ name, role, avatar });
    if (res.success) {
      setProfileSuccess('Profile credentials modified successfully.');
      setTimeout(() => setProfileSuccess(''), 2500);
    }
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!currPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill out all password fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password inputs do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    setPasswordSuccess('Account security credentials updated successfully.');
    setCurrPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordSuccess(''), 2500);
  };

  const handleSaveNotifications = (e) => {
    e.preventDefault();
    setNotifSuccess('System alert preferences saved.');
    setTimeout(() => setNotifSuccess(''), 2500);
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    setPrefsSuccess('System display preferences updated.');
    setTimeout(() => setPrefsSuccess(''), 2500);
  };

  return (
    <div className="flex-grow bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 select-none">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Title Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">System Settings</h1>
          <p className="text-sm text-slate-500 mt-1">Configure profile credentials, security passwords, alerts, and displays.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: Profile & Password settings (col-span-7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Panel 1: Profile settings */}
            <Card className="p-6 border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 mb-2">
                <User className="w-4 h-4 text-primary-600" />
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Profile Credentials</h3>
              </div>

              {profileSuccess && (
                <div className="text-2xs text-emerald-600 bg-emerald-50 p-2.5 rounded border border-emerald-100 flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-500 shrink-0" />
                  <span>{profileSuccess}</span>
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <Input
                  id="settingsName"
                  label="Display Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hanisha"
                  required
                />
                
                <Input
                  id="settingsRole"
                  label="Professional Role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Lead UI Designer"
                  required
                />

                <Input
                  id="settingsAvatar"
                  label="Avatar Image URL"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://api.dicebear.com/7.x/adventurer/svg?seed=Hanisha"
                />

                <div className="pt-2">
                  <Button type="submit" variant="primary" icon={Save} className="text-xs font-bold shadow-sm">
                    Save Profile Changes
                  </Button>
                </div>
              </form>
            </Card>

            {/* Panel 2: Change Password */}
            <Card className="p-6 border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 mb-2">
                <Lock className="w-4 h-4 text-primary-600" />
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Change Security Password</h3>
              </div>

              {passwordError && (
                <div className="text-2xs text-red-655 text-red-600 bg-red-50 p-2.5 rounded border border-red-100 flex items-center">
                  <span>⚠️ {passwordError}</span>
                </div>
              )}
              
              {passwordSuccess && (
                <div className="text-2xs text-emerald-600 bg-emerald-50 p-2.5 rounded border border-emerald-100 flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-500 shrink-0" />
                  <span>{passwordSuccess}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-4">
                <Input
                  id="currPass"
                  label="Current Password"
                  type="password"
                  value={currPassword}
                  onChange={(e) => setCurrPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />

                <Input
                  id="newPass"
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  required
                />

                <Input
                  id="confirmPass"
                  label="Confirm New Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  required
                />

                <div className="pt-2">
                  <Button type="submit" variant="primary" icon={Save} className="text-xs font-bold shadow-sm">
                    Update Password
                  </Button>
                </div>
              </form>
            </Card>

          </div>

          {/* RIGHT COLUMN: Alerts & Displays (col-span-5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Panel 3: Notifications settings */}
            <Card className="p-6 border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 mb-2">
                <Bell className="w-4 h-4 text-primary-600" />
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Notification Settings</h3>
              </div>

              {notifSuccess && (
                <div className="text-2xs text-emerald-600 bg-emerald-50 p-2 rounded border border-emerald-100 flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-500 shrink-0" />
                  <span>{notifSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSaveNotifications} className="space-y-3.5">
                {[
                  { key: 'emailAssigned', label: 'Email me when a task is assigned' },
                  { key: 'emailComments', label: 'Email me when someone comments on my tasks' },
                  { key: 'pushTomorrow', label: 'Send push alerts for cards due tomorrow' },
                  { key: 'slackCompleted', label: 'Notify Slack channels on checklist completions' }
                ].map((item) => (
                  <label key={item.key} className="flex items-start space-x-3 cursor-pointer text-xs font-bold text-slate-650">
                    <input
                      type="checkbox"
                      checked={notifs[item.key]}
                      onChange={(e) => setNotifs(prev => ({ ...prev, [item.key]: e.target.checked }))}
                      className="mt-0.5 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}

                <div className="pt-2">
                  <Button type="submit" variant="secondary" icon={Save} className="text-xs font-bold w-full">
                    Save Preferences
                  </Button>
                </div>
              </form>
            </Card>

            {/* Panel 4: Preferences (Language & Theme mock) */}
            <Card className="p-6 border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 mb-2">
                <Globe className="w-4 h-4 text-primary-600" />
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Global Preferences</h3>
              </div>

              {prefsSuccess && (
                <div className="text-2xs text-emerald-600 bg-emerald-50 p-2 rounded border border-emerald-100 flex items-center">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-500 shrink-0" />
                  <span>{prefsSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSavePreferences} className="space-y-4">
                {/* Language Select */}
                <div>
                  <label htmlFor="settingsLang" className="block text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Interface Language
                  </label>
                  <select
                    id="settingsLang"
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                    className="block w-full rounded-lg border border-slate-205 text-xs text-slate-700 bg-white p-2.5 focus:outline-none focus:ring-1 focus:ring-primary-500 font-semibold"
                  >
                    <option>English</option>
                    <option>Spanish (Español)</option>
                    <option>French (Français)</option>
                    <option>German (Deutsch)</option>
                  </select>
                </div>

                {/* Theme Select */}
                <div>
                  <label htmlFor="settingsTheme" className="block text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    System Style Theme
                  </label>
                  <select
                    id="settingsTheme"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    className="block w-full rounded-lg border border-slate-205 text-xs text-slate-700 bg-white p-2.5 focus:outline-none focus:ring-1 focus:ring-primary-500 font-semibold"
                  >
                    <option>Light Theme</option>
                    <option>Sleek Dark Theme</option>
                    <option>Glassmorphism (Frosted)</option>
                  </select>
                </div>

                <div className="pt-2">
                  <Button type="submit" variant="secondary" icon={Save} className="text-xs font-bold w-full">
                    Update Theme & Lang
                  </Button>
                </div>
              </form>
            </Card>

          </div>

        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
