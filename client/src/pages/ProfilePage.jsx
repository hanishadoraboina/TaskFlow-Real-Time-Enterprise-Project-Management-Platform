import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  Briefcase, 
  Calendar, 
  LogOut, 
  Edit3, 
  X, 
  Save, 
  CheckCircle2, 
  Layout, 
  CheckSquare, 
  Users 
} from 'lucide-react';
import Button from '../components/Common/Button';
import Card from '../components/Common/Card';
import Input from '../components/Common/Input';

const ProfilePage = () => {
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Edit Form state
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');

  // Initializing edit fields when user changes or modal opens
  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditRole(user.role);
      setEditAvatar(user.avatar);
    }
  }, [user, isEditModalOpen]);

  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    setEditError('');
    setEditSuccess('');

    if (!editName.trim()) {
      setEditError('Name is required');
      return;
    }

    if (!editRole.trim()) {
      setEditError('Role is required');
      return;
    }

    const res = updateProfile({
      name: editName,
      role: editRole,
      avatar: editAvatar
    });

    if (res.success) {
      setEditSuccess('Profile updated successfully!');
      setTimeout(() => {
        setIsEditModalOpen(false);
        setEditSuccess('');
      }, 1000);
    } else {
      setEditError('Failed to update profile.');
    }
  };

  // Quick preset avatars for demo
  const avatarPresets = [
    `https://api.dicebear.com/7.x/adventurer/svg?seed=Hanisha`,
    `https://api.dicebear.com/7.x/adventurer/svg?seed=Jordan`,
    `https://api.dicebear.com/7.x/adventurer/svg?seed=Morgan`,
    `https://api.dicebear.com/7.x/adventurer/svg?seed=Taylor`
  ];

  return (
    <div className="flex-grow bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Upper Title Area */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">User Account</h1>
            <p className="text-sm text-slate-500 mt-1">Manage your professional credentials and profile details.</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              variant="secondary" 
              onClick={() => setIsEditModalOpen(true)}
              icon={Edit3}
            >
              Edit Profile
            </Button>
            <Button 
              variant="danger" 
              onClick={handleLogout}
              icon={LogOut}
              className="bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border-none shadow-none"
            >
              Logout
            </Button>
          </div>
        </div>

        {/* Profile Details Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Big Profile Card */}
          <Card className="lg:col-span-4 p-6 text-center border-slate-200/80 shadow-md">
            <div className="relative inline-block">
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-28 h-28 rounded-full border-4 border-white shadow-lg mx-auto object-cover bg-slate-100"
              />
              <span className="absolute bottom-0 right-2 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" title="Online" />
            </div>
            <h2 className="text-xl font-bold text-slate-950 mt-4">{user.name}</h2>
            <p className="text-xs font-semibold text-primary-600 bg-primary-50 px-3 py-1 rounded-full inline-block mt-2">
              {user.role}
            </p>
            
            {/* Short horizontal rule */}
            <hr className="my-5 border-slate-100" />
            
            <div className="text-left space-y-3.5">
              <div className="flex items-center space-x-3 text-slate-600">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-xs truncate" title={user.email}>{user.email}</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-600">
                <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-xs">{user.role}</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-xs">Joined {user.joinedDate}</span>
              </div>
            </div>
          </Card>

          {/* Right Column: Dynamic Board Stats (Making the app look recruiter-friendly and realistic) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Status Statistics */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="p-4 flex items-center space-x-4 border-slate-200/60 shadow-sm">
                <div className="bg-blue-50 text-blue-600 p-2.5 rounded-lg shrink-0">
                  <Layout className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900">4</div>
                  <div className="text-slate-400 text-2xs font-medium uppercase tracking-wider">Active Boards</div>
                </div>
              </Card>
              <Card className="p-4 flex items-center space-x-4 border-slate-200/60 shadow-sm">
                <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-lg shrink-0">
                  <CheckSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900">12</div>
                  <div className="text-slate-400 text-2xs font-medium uppercase tracking-wider">Tasks Done</div>
                </div>
              </Card>
              <Card className="p-4 flex items-center space-x-4 border-slate-200/60 shadow-sm">
                <div className="bg-purple-50 text-purple-600 p-2.5 rounded-lg shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900">7</div>
                  <div className="text-slate-400 text-2xs font-medium uppercase tracking-wider">Teammates</div>
                </div>
              </Card>
            </div>

            {/* Quick Profile Bio/Overview */}
            <Card className="p-6 border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Profile Bio</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                As a {user.role || 'teammate'} at TaskFlow, you coordinate project cycles, plan release sprints, drag-and-drop tasks across boards, and interact with collaborative project pipelines. You have administrative permissions to edit workspace configurations.
              </p>
            </Card>

            {/* Activity Stream Mockup */}
            <Card className="p-6 border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Recent Workspace Activities</h3>
              <div className="space-y-4">
                {[
                  { id: 1, action: 'Updated task description on board "Sprint Plan"', time: '2 hours ago' },
                  { id: 2, action: 'Added checklist items to card "Landing Page Integration"', time: '1 day ago' },
                  { id: 3, action: 'Joined "Product Release" board', time: '3 days ago' },
                ].map(act => (
                  <div key={act.id} className="flex items-start space-x-3 text-sm">
                    <span className="text-primary-600 shrink-0">⚡</span>
                    <div className="flex-grow">
                      <p className="text-slate-700 font-medium text-xs">{act.action}</p>
                      <span className="text-slate-400 text-3xs">{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

          </div>
        </div>

        {/* Edit Modal Overlay */}
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
            <Card className="w-full max-w-md shadow-2xl p-6 bg-white animate-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-900">Edit Profile</h3>
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Feedback messages */}
              {editError && (
                <p className="mt-3 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100 flex items-center">
                  <span>⚠️ {editError}</span>
                </p>
              )}
              {editSuccess && (
                <p className="mt-3 text-xs text-emerald-600 bg-emerald-50 p-2 rounded border border-emerald-100 flex items-center animate-pulse">
                  <CheckCircle2 className="w-4 h-4 mr-1 text-emerald-500" />
                  <span>{editSuccess}</span>
                </p>
              )}

              {/* Edit Form */}
              <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
                
                {/* Name */}
                <Input 
                  id="editName"
                  label="Display Name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Your Name"
                  required
                />

                {/* Role */}
                <Input 
                  id="editRole"
                  label="Professional Role"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  placeholder="e.g. Lead Developer"
                  required
                />

                {/* Preset Avatar Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Select Profile Avatar</label>
                  <div className="flex space-x-3">
                    {avatarPresets.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setEditAvatar(preset)}
                        className={`
                          p-1 rounded-full border-2 transition-all duration-150 bg-slate-50
                          ${editAvatar === preset ? 'border-primary-500 scale-105 shadow' : 'border-transparent hover:border-slate-300'}
                        `}
                      >
                        <img src={preset} alt="preset avatar" className="w-10 h-10 rounded-full" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Avatar URL Input */}
                <Input 
                  id="editAvatar"
                  label="Custom Avatar Image URL"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                />

                {/* Modal Footer Buttons */}
                <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100 mt-5">
                  <Button 
                    variant="secondary" 
                    onClick={() => setIsEditModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    variant="primary" 
                    icon={Save}
                  >
                    Save Changes
                  </Button>
                </div>

              </form>
            </Card>
          </div>
        )}

      </div>
    </div>
  );
};

export default ProfilePage;
