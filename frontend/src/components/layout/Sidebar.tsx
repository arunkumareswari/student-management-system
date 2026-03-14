import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    QrCode,
    BookOpen,
    FileText
} from 'lucide-react';


interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const navigationItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Students', path: '/students', icon: Users },
    { name: 'QR Scanner', path: '/qr-scan', icon: QrCode },
    { name: 'Courses', path: '/courses', icon: BookOpen },
    { name: 'Marks Entry', path: '/marks', icon: FileText },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          fixed lg:sticky top-0 left-0 h-screen bg-white border-r border-gray-100/80
          w-sidebar z-50 transition-all duration-300 flex flex-col
          ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
        `}
            >
                <div className="py-7 px-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-primary-200 ring-4 ring-primary-50">
                        CS
                    </div>
                    <span className="font-bold text-gray-900 tracking-tight text-lg">CS Academic</span>
                </div>

                <div className="px-6 mb-4">
                    <div className="h-px bg-gradient-to-r from-gray-200 via-transparent to-transparent"></div>
                </div>

                {/* Navigation */}
                <nav
                    className="px-3 flex-1"
                    style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
                >
                    {navigationItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `group relative transition-all duration-200 ${!isActive ? 'hover:bg-gray-50' : ''}`
                            }
                            style={({ isActive }) => ({
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                paddingLeft: '16px',
                                paddingRight: '16px',
                                paddingTop: '10px',
                                paddingBottom: '10px',
                                borderRadius: '12px',
                                backgroundColor: isActive ? '#2563eb' : 'transparent', // Professional Primary Blue
                                color: isActive ? '#ffffff' : '#4b5563',
                                fontWeight: isActive ? '600' : '500',
                                textDecoration: 'none',
                                margin: '0 4px',
                                boxShadow: isActive ? '0 4px 12px rgba(37, 99, 235, 0.25)' : 'none'
                            })}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="text-[14px]">{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Professional Minimal Footer */}
                <div className="p-6">
                    <div className="p-4 rounded-2xl bg-gray-50/80 border border-gray-100 flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>
                            <span className="text-[11px] font-bold text-gray-900 uppercase tracking-widest">Periyar Univ.</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                            <span className="text-gray-500 font-medium">CS Department</span>
                            <span className="text-gray-400 font-bold tabular-nums">v1.2.4</span>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
};
