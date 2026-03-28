'use client';
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, Users, DollarSign, Megaphone, LogIn, UserPlus } from 'lucide-react';

export default function InstructorSideBar({ children }) {
    const pathname = usePathname();

    const menuItems = [
        { href: "/instructor", icon: LayoutDashboard, label: "Dashboard" },
        { href: "/instructor/course-management", icon: BookOpen, label: "My Courses" },
        { href: "/instructor/student", icon: Users, label: "My Students" },
        { href: "/instructor/earnings", icon: DollarSign, label: "Earnings" },
        { type: 'divider' },
        { href: "/auth/signin", icon: LogIn, label: "Sign In" },
        { href: "/auth/signup", icon: UserPlus, label: "Sign Up" },
    ];

    return (
        <div className="w-screen">
            <aside
                id="logo-sidebar"
                className="fixed top-0 left-0 z-40 w-64 h-screen transition-transform -translate-x-full sm:translate-x-0"
                aria-label="Sidebar"
            >
                <div className="h-full px-3 py-4 overflow-y-auto bg-gray-800 border-r border-gray-700">
                    <Link href="/instructor" className="flex items-center ps-2.5 mb-6">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-2">
                            <BookOpen className="w-5 h-5 text-white" />
                        </div>
                        <span className="self-center text-lg font-bold whitespace-nowrap text-white">
                            SkillShare
                        </span>
                    </Link>
                    <nav className="space-y-1 font-medium">
                        {menuItems.map((item, index) => {
                            if (item.type === 'divider') {
                                return <hr key={index} className="border-gray-700 my-3" />;
                            }
                            const isActive = pathname === item.href;
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={index}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition text-sm ${
                                        isActive
                                            ? 'bg-indigo-600/20 text-indigo-400 font-semibold'
                                            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                    }`}
                                >
                                    <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-400' : 'text-gray-400'}`} />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </aside>
            <div className="p-4 sm:ml-64">
                {children}
            </div>
        </div>
    );
}
