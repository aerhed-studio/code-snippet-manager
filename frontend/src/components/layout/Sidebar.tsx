[complete contents]
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../../lib/constants';
import { FolderTree } from '../folders/FolderTree';

export function Sidebar() {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', icon: '📊', path: ROUTES.DASHBOARD },
    { name: 'Snippets', icon: '📝', path: ROUTES.SNIPPET_NEW },
    { name: 'Settings', icon: '⚙️', path: ROUTES.SETTINGS },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">SnipVault</h2>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  location.pathname === item.path
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Folders</h3>
        <FolderTree />
      </div>
    </div>
  );
}