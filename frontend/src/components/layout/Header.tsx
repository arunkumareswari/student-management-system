import React from 'react';
import { Bell, LogOut, User, Menu } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import logo from '../../assets/logo.png';

interface HeaderProps {
    onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
    const { admin, logout } = useAuth();

    // Inline style for vertical padding for exact control
    const headerPaddingY = "12px";

    return (
        <header className="glass border-b border-gray-200/60 sticky top-0 z-40 shadow-sm">
            <div
                className="flex items-center justify-between px-6"
                style={{ paddingTop: headerPaddingY, paddingBottom: headerPaddingY }}
            >
                {/* Left: Logo & Menu Toggle */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={onToggleSidebar}
                        className="lg:hidden p-2 hover:bg-gray-100/80 rounded-lg transition-colors"
                    >
                        <Menu className="w-6 h-6 text-gray-600" />
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <img src={logo} alt="University Logo" className="w-11 h-11 object-contain" />
                            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full shadow-sm"></div>
                        </div>
                        <div className="hidden md:block">
                            <h1
                                className="text-lg font-bold text-gray-800 tracking-tight leading-none"
                                style={{ marginBottom: '2px' }}
                            >
                                {import.meta.env.VITE_APP_NAME || 'Student Management System'}
                            </h1>
                            <p className="text-[11px] font-semibold text-primary-600 uppercase tracking-widest opacity-80">
                                {import.meta.env.VITE_UNIVERSITY_NAME || 'University'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right: Admin Info & Actions */}
                <div className="flex items-center gap-3">
                    {/* Notifications */}
                    <button className="relative p-2.5 hover:bg-gray-100/80 rounded-xl transition-all duration-200 text-gray-500 hover:text-primary-600">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 border-2 border-white rounded-full"></span>
                    </button>

                    {/* Admin Profile */}
                    <div className="flex items-center gap-4 pl-4 border-l border-gray-100 ml-2">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-gray-800 leading-tight">
                                {admin?.full_name || 'System Administrator'}
                            </p>
                            <div className="flex justify-end mt-0.5">
                                <span className="text-[10px] px-1.5 py-0.5 bg-primary-50 text-primary-700 rounded font-bold uppercase tracking-wider border border-primary-100/50">
                                    {admin?.role || 'Admin'}
                                </span>
                            </div>
                        </div>

                        <div className="w-10 h-10 bg-primary-100/50 rounded-xl flex items-center justify-center border border-primary-100 shadow-sm transition-transform hover:scale-105 cursor-pointer">
                            <User className="w-5.5 h-5.5 text-primary-600" />
                        </div>
                    </div>

                    {/* Logout */}
                    <button
                        onClick={logout}
                        className="p-2.5 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-xl transition-all duration-200 ml-1 group"
                        title="Logout"
                    >
                        <LogOut className="w-5.5 h-5.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                </div>
            </div>
        </header>
    );
};
