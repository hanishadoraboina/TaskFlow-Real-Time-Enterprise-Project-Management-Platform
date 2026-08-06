import React from 'react';
import { Link } from 'react-router-dom';
import { KanbanSquare } from 'lucide-react';

// Custom inline SVG icons because Lucide-react v1.0.0+ removed brand icons
const GithubIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const TwitterIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const LinkedinIcon = (props) => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          {/* Logo + Mission */}
          <div className="space-y-6 xl:col-span-1">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-primary-600 text-white p-2 rounded-lg">
                <KanbanSquare className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-slate-900">TaskFlow</span>
            </Link>
            <p className="text-slate-500 text-sm max-w-sm">
              Manage your projects smarter. Organize tasks, collaborate with your team, and track progress using an intuitive Kanban board interface.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-400 hover:text-primary-600 transition-colors">
                <span className="sr-only">Twitter</span>
                <TwitterIcon className="w-5 h-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-primary-600 transition-colors">
                <span className="sr-only">GitHub</span>
                <GithubIcon className="w-5 h-5" />
              </a>
              <a href="#" className="text-slate-400 hover:text-primary-600 transition-colors">
                <span className="sr-only">LinkedIn</span>
                <LinkedinIcon className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Grid Links */}
          <div className="mt-12 grid grid-cols-2 gap-8 xl:mt-0 xl:col-span-2">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Product</h3>
                <ul className="mt-4 space-y-2">
                  <li>
                    <a href="/#features" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Features</a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Integrations</a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Pricing</a>
                  </li>
                </ul>
              </div>
              <div className="mt-12 md:mt-0">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Support</h3>
                <ul className="mt-4 space-y-2">
                  <li>
                    <a href="#" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Documentation</a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Guides</a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Help Center</a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="md:grid md:grid-cols-1 md:gap-8">
              <div>
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Company</h3>
                <ul className="mt-4 space-y-2">
                  <li>
                    <a href="#" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">About Us</a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Careers</a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-slate-600 hover:text-primary-600 transition-colors">Privacy Policy</a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 border-t border-slate-100 pt-8 flex flex-col md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-slate-400">&copy; {new Date().getFullYear()} TaskFlow Inc. All rights reserved.</p>
          <p className="mt-2 text-xs text-slate-400 md:mt-0">Designed for modern project managers.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
