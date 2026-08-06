import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  LayoutGrid, 
  CheckSquare, 
  Users, 
  TrendingUp, 
  ArrowRight, 
  Sparkles, 
  Plus, 
  Clock, 
  MessageSquare,
  CheckCircle2,
  Lock,
  Zap,
  Globe,
  Star,
  Quote
} from 'lucide-react';
import { features } from '../services/mockData';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Common/Button';
import Card from '../components/Common/Card';

const iconMap = {
  LayoutGrid: LayoutGrid,
  CheckSquare: CheckSquare,
  Users: Users,
  TrendingUp: TrendingUp
};

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  const [boardTasks, setBoardTasks] = useState([
    { id: 1, title: 'Draft system design docs', status: 'todo', category: 'Design', comments: 3, check: '2/4' },
    { id: 2, title: 'Build Landing Page UI', status: 'progress', category: 'Frontend', comments: 5, check: '5/5' },
    { id: 3, title: 'Setup database schema', status: 'done', category: 'Backend', comments: 0, check: '1/1' },
  ]);

  const handleCardClick = (id) => {
    setBoardTasks(prevTasks =>
      prevTasks.map(task => {
        if (task.id === id) {
          const nextStatus = 
            task.status === 'todo' ? 'progress' : 
            task.status === 'progress' ? 'done' : 'todo';
          return { ...task, status: nextStatus };
        }
        return task;
      })
    );
  };

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/profile');
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="bg-slate-50 overflow-hidden min-h-screen">
      
      {/* 1. Hero Section */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Glow ambient background graphics */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute top-10 left-10 w-[250px] h-[250px] bg-cyan-400/10 rounded-full blur-3xl -z-10 pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-purple-400/5 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Hero Texts */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-gradient-to-r from-blue-50 to-indigo-50 text-primary-700 rounded-full text-xs font-semibold tracking-wide border border-blue-100 shadow-sm animate-pulse">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Project Management, Simplified</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Manage Your <br />
              <span className="bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Projects Smarter
              </span>
            </h1>
            
            <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Organize tasks, collaborate with your team in real-time, and track progress using an intuitive, next-gen Kanban experience.
            </p>

            {/* Metrics pills for real SaaS feel */}
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto lg:mx-0 pt-2 pb-4">
              <div className="bg-white p-3 rounded-xl border border-slate-150 shadow-2xs text-center hover:border-slate-300 transition-colors">
                <span className="block text-lg font-extrabold text-slate-800">14k+</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Active Users</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-150 shadow-2xs text-center hover:border-slate-300 transition-colors">
                <span className="block text-lg font-extrabold text-slate-800">1.2M+</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Tasks Done</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-150 shadow-2xs text-center hover:border-slate-300 transition-colors">
                <span className="block text-lg font-extrabold text-slate-800">99.9%</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Uptime</span>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-3 sm:space-y-0 sm:space-x-4">
              <Button 
                variant="primary" 
                size="lg" 
                onClick={handleGetStarted}
                icon={ArrowRight}
                iconPosition="right"
                className="w-full sm:w-auto shadow-lg hover:shadow-xl hover:shadow-blue-500/20 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-750 hover:to-indigo-750 border-none transition-all duration-200"
              >
                Get Started Free
              </Button>
              <a
                href="#features"
                className="w-full sm:w-auto text-center px-6 py-3 rounded-xl border border-slate-205 text-slate-700 bg-white hover:bg-slate-50 text-sm font-semibold shadow-xs transition-colors"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Right Interactive Mockup Board */}
          <div className="lg:col-span-6 flex justify-center w-full relative">
            {/* Ambient behind glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-purple-500/5 rounded-3xl blur-2xl -z-10" />
            
            <div className="relative w-full max-w-md md:max-w-xl bg-white/90 backdrop-blur-sm p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xl transition-all hover:scale-[1.01] duration-300">
              
              {/* Top Board controls header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                  <span className="text-[11px] font-bold text-slate-400 ml-2 uppercase tracking-wide">Live Showcase Board</span>
                </div>
                <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full animate-bounce">
                  Click cards to move columns!
                </span>
              </div>

              {/* Kanban Mock Columns */}
              <div className="grid grid-cols-3 gap-3">
                {/* Column 1: To Do */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-2xs font-bold text-slate-500 uppercase tracking-wider">To Do</span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md font-bold">
                      {boardTasks.filter(t => t.status === 'todo').length}
                    </span>
                  </div>
                  <div className="space-y-2.5 min-h-[160px] p-1.5 bg-slate-55/40 rounded-lg border border-dashed border-slate-200">
                    {boardTasks.filter(t => t.status === 'todo').map(task => (
                      <MockKanbanCard key={task.id} task={task} onClick={() => handleCardClick(task.id)} />
                    ))}
                    {boardTasks.filter(t => t.status === 'todo').length === 0 && <EmptyPlaceholder />}
                  </div>
                </div>

                {/* Column 2: In Progress */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-2xs font-bold text-blue-600 uppercase tracking-wider">Doing</span>
                    <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded-md font-bold">
                      {boardTasks.filter(t => t.status === 'progress').length}
                    </span>
                  </div>
                  <div className="space-y-2.5 min-h-[160px] p-1.5 bg-blue-50/10 rounded-lg border border-dashed border-blue-100">
                    {boardTasks.filter(t => t.status === 'progress').map(task => (
                      <MockKanbanCard key={task.id} task={task} onClick={() => handleCardClick(task.id)} />
                    ))}
                    {boardTasks.filter(t => t.status === 'progress').length === 0 && <EmptyPlaceholder />}
                  </div>
                </div>

                {/* Column 3: Done */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-2xs font-bold text-emerald-600 uppercase tracking-wider">Done</span>
                    <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded-md font-bold">
                      {boardTasks.filter(t => t.status === 'done').length}
                    </span>
                  </div>
                  <div className="space-y-2.5 min-h-[160px] p-1.5 bg-emerald-50/5 rounded-lg border border-dashed border-emerald-100">
                    {boardTasks.filter(t => t.status === 'done').map(task => (
                      <MockKanbanCard key={task.id} task={task} onClick={() => handleCardClick(task.id)} />
                    ))}
                    {boardTasks.filter(t => t.status === 'done').length === 0 && <EmptyPlaceholder />}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Integrations & Logos Section */}
      <section className="py-10 bg-white border-y border-slate-100 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-3xs font-extrabold text-slate-400 uppercase tracking-widest mb-6">Hydrating Team Workflows Everywhere</p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-14 opacity-50 grayscale hover:grayscale-0 transition-all">
            <span className="text-sm font-bold text-slate-700 select-none">🔗 SLACK</span>
            <span className="text-sm font-bold text-slate-700 select-none">📂 GITHUB</span>
            <span className="text-sm font-bold text-slate-700 select-none">⚡ DISCORD</span>
            <span className="text-sm font-bold text-slate-700 select-none">☁️ CLOUDINARY</span>
            <span className="text-sm font-bold text-slate-700 select-none">📧 GMAIL</span>
          </div>
        </div>
      </section>

      {/* 3. Features Section */}
      <section id="features" className="py-20 md:py-28 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Powering Teams with Next-Gen Organization
            </h2>
            <div className="w-16 h-1 bg-gradient-to-r from-primary-600 to-indigo-600 mx-auto rounded-full" />
            <p className="text-slate-500 text-base sm:text-lg">
              Streamline project stages and collaborate effectively with a dashboard tailored for success.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {features.map((feat) => {
              const IconComponent = iconMap[feat.iconName];
              return (
                <Card 
                  key={feat.id} 
                  hover={true}
                  className="flex flex-col p-6 border-slate-150 rounded-xl hover:border-primary-200 transition-all hover:shadow-lg group"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feat.color} text-white flex items-center justify-center mb-5 shadow-md shadow-blue-500/10 group-hover:scale-110 transition-transform`}>
                    {IconComponent && <IconComponent className="w-6 h-6" />}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{feat.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed flex-grow">
                    {feat.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Unique Interactive Section: Core Values / SaaS Workflow */}
      <section className="py-20 bg-slate-50/50 border-t border-slate-100 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Collaborative execution, <br />
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">engineered for speed</span>
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                TaskFlow gives developers, designers, and project managers a high-fidelity visual workspace to track tasks from ideation to production release. Avoid loose spreadsheets and misaligned sprints.
              </p>
              
              <div className="space-y-4">
                {[
                  { title: "Granular Member Perms", text: "Assign users as Viewers, Editors, or Owners to manage write perms.", icon: Lock },
                  { title: "In-App Notifications", text: "Get live alert notifications the second you are assigned or mentioned.", icon: Zap },
                  { title: "Global Search Filters", text: "Fast matching across boards, lists, task cards, and label priorities.", icon: Globe }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start space-x-3 text-sm">
                    <div className="bg-blue-50 border border-blue-100 text-primary-650 p-2 rounded-lg shrink-0 mt-0.5">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{item.title}</h4>
                      <p className="text-slate-500 text-xs mt-0.5 leading-normal">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white relative shadow-xl overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-xl pointer-events-none" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-center space-x-2">
                  <span className="bg-white/10 px-2.5 py-1 rounded text-2xs font-bold uppercase tracking-wider">Productivity Boost</span>
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold">"TaskFlow has completely reformed our release cycle pipelines. Sprints are clear and coordination is instant."</h3>
                
                <div className="flex items-center space-x-3.5 pt-4 border-t border-white/10">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
                    H
                  </div>
                  <div>
                    <h5 className="font-bold text-sm">Hanisha Doraboina</h5>
                    <p className="text-blue-200 text-3xs font-semibold uppercase tracking-wider mt-0.5">Lead Project Director</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Call to Action (CTA) Section */}
      <section className="bg-white py-16 md:py-20 relative border-t border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-primary-600 to-indigo-600 rounded-3xl p-8 md:p-12 shadow-2xl text-center text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <h3 className="text-2xl sm:text-3xl font-extrabold">Ready to Boost Your Team Productivity?</h3>
              <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
                Join thousands of teams who rely on TaskFlow to deliver their products faster, coordinate cleanly, and track every single detail under one roof.
              </p>
              <div className="pt-2">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleGetStarted}
                  className="bg-white hover:bg-slate-100 text-primary-600 border-none font-bold shadow-lg transition-transform active:scale-95 px-8"
                >
                  Create Free Account
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

const MockKanbanCard = ({ task, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white p-3 rounded-lg border border-slate-200/60 shadow-sm hover:shadow-md cursor-pointer hover:border-primary-400 select-none transition-all duration-200 group active:scale-95"
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
          task.category === 'Design' ? 'bg-indigo-50 text-indigo-600' :
          task.category === 'Frontend' ? 'bg-cyan-50 text-cyan-600' : 'bg-emerald-50 text-emerald-600'
        }`}>
          {task.category}
        </span>
        <Clock className="w-3 h-3 text-slate-300" />
      </div>
      <h4 className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug group-hover:text-primary-600">
        {task.title}
      </h4>
      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100 text-[9px] text-slate-400 font-medium">
        <span className="flex items-center">
          <MessageSquare className="w-2.5 h-2.5 mr-0.5" />
          {task.comments}
        </span>
        <span className="flex items-center text-primary-500 font-semibold bg-blue-50/50 px-1 rounded">
          <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />
          {task.check}
        </span>
      </div>
    </div>
  );
};

const EmptyPlaceholder = () => (
  <div className="flex flex-col items-center justify-center h-full min-h-[140px] text-slate-300 select-none">
    <CheckCircle2 className="w-8 h-8 stroke-1 text-slate-200 mb-1" />
    <span className="text-[10px] font-medium">Column Empty</span>
  </div>
);

export default LandingPage;
