import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import Login from './Auth/Login';


export default function Home({ canLogin }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    return (
        <>
            <Head title="AUTOSKYE" />

            <div className="min-h-screen bg-black text-white overflow-hidden relative">

                {/* Animated Background */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-green-700/20 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-green-600/20 rounded-full blur-3xl animate-pulse"></div>
                </div>

                {/* Navigation */}
                <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-black/40 border-b border-white/10">
                    <div className="max-w-7xl mx-auto px-6 lg:px-8">
                        <div className="flex justify-between items-center h-20">

                            {/* Logo */}
                            <div className="text-3xl font-black tracking-tight uppercase">
                                <span className="text-green-600">JAPAN</span>
                                <span className="text-white">TRADING</span>
                            </div>

                            {/* Nav Links */}
                            <div className="hidden md:flex items-center gap-10 text-sm uppercase tracking-widest">
                                <a href="#" className="hover:text-green-500 transition">
                                    Inventory
                                </a>
                                <a href="#" className="hover:text-green-500 transition">
                                    About
                                </a>
                                <a href="#" className="hover:text-green-500 transition">
                                    Contact
                                </a>
                            </div>

                            {/* Login Button */}
                            {canLogin && (
                                <button
                                    onClick={() => setIsSidebarOpen(true)}
                                    className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-full font-semibold transition duration-300 shadow-lg shadow-green-600/30 hover:scale-105"
                                >
                                    Log In
                                </button>
                            )}
                        </div>
                    </div>
                </nav>

                {/* Hero Section */}
                <section className="relative min-h-screen flex items-center justify-center px-6">

                    {/* Diagonal Accents */}
                    <div className="absolute top-0 left-0 w-72 h-72 bg-gradient-to-br from-green-500 to-green-800 rotate-[-35deg] -translate-x-40 -translate-y-20 opacity-70"></div>

                    <div className="absolute bottom-0 right-0 w-72 h-72 bg-gradient-to-tl from-green-500 to-green-800 rotate-[-35deg] translate-x-40 translate-y-20 opacity-70"></div>

                    {/* Hero Content */}
                    <div className="relative z-10 text-center max-w-6xl mx-auto">

                        {/* Small Label */}
                        <div className="inline-flex items-center gap-3 bg-white/5 border border-white/10 px-6 py-2 rounded-full mb-8 backdrop-blur-md">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
                            <span className="uppercase tracking-[0.3em] text-xs text-gray-300">
                                Premium Automotive Trading
                            </span>
                        </div>

                        {/* Main Heading */}

                        <div className="flex items-center justify-center bg-white rounded-full w-40 h-40 mx-auto mb-4 mt-8">
                            <img src="/images/company-logo.png.png" alt="Company Logo" className="h-42" />
                        </div>
                        <h1 className="text-6xl md:text-8xl lg:text-[10rem] font-black uppercase leading-none tracking-tighter drop-shadow-2xl">
                            <span className="text-green-600">JAPAN</span>
                            <span className="text-white">TRADING</span>
                        </h1>

                        {/* Subtitle */}
                        <p className="mt-8 text-gray-300 text-lg md:text-2xl max-w-3xl mx-auto leading-relaxed">
                            Selling affordable quality cars with premium service,
                            trusted performance, and modern automotive excellence.
                        </p>

                        {/* Buttons */}
                        <div className="mt-12 flex flex-col sm:flex-row gap-6 justify-center">

                            {/* Primary Button */}
                            <button className="group relative overflow-hidden bg-green-600 hover:bg-green-700 px-10 py-5 text-lg font-bold uppercase tracking-wide transition-all duration-300 hover:scale-105 shadow-2xl shadow-green-600/30">

                                <span className="relative z-10 flex items-center gap-3">
                                    Explore Inventory

                                    <svg
                                        className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                                        />
                                    </svg>
                                </span>

                                <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-green-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </button>

                            {/* Secondary Button */}
                            <button className="border border-white/20 hover:border-green-500 hover:bg-green-600/10 px-10 py-5 text-lg font-semibold uppercase tracking-wide transition-all duration-300 backdrop-blur-sm">
                                View Collection
                            </button>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24">

                            <div className="bg-white/5 border border-white/10 backdrop-blur-md p-8 rounded-2xl">
                                <h3 className="text-5xl font-black text-green-500">
                                    500+
                                </h3>
                                <p className="mt-2 text-gray-300 uppercase tracking-widest text-sm">
                                    Cars Sold
                                </p>
                            </div>

                            <div className="bg-white/5 border border-white/10 backdrop-blur-md p-8 rounded-2xl">
                                <h3 className="text-5xl font-black text-green-500">
                                    98%
                                </h3>
                                <p className="mt-2 text-gray-300 uppercase tracking-widest text-sm">
                                    Customer Satisfaction
                                </p>
                            </div>

                            <div className="bg-white/5 border border-white/10 backdrop-blur-md p-8 rounded-2xl">
                                <h3 className="text-5xl font-black text-green-500">
                                    24/7
                                </h3>
                                <p className="mt-2 text-gray-300 uppercase tracking-widest text-sm">
                                    Support Service
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="relative z-10 border-t border-white/10 py-10 bg-black/50 backdrop-blur-md">
                    <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">

                        <div>
                            <h2 className="text-2xl font-black uppercase">
                                <span className="text-green-600">AUTO</span>
                                <span className="text-white">SKYE</span>
                            </h2>

                            <p className="text-gray-400 mt-2 text-sm">
                                Selling Affordable Quality Cars
                            </p>
                        </div>

                        <div className="text-gray-500 text-sm text-center md:text-right">
                            © 2026 AUTOSKYE. All rights reserved.
                        </div>
                    </div>
                </footer>

                {/* Login Sidebar */}
                <>
                    {/* Backdrop */}
                    <div
                        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                            }`}
                        onClick={() => setIsSidebarOpen(false)}
                    />

                    {/* Sidebar */}
                    <div
                        className={`fixed top-0 right-0 h-full w-full max-w-md bg-black/95 backdrop-blur-xl border-l border-white/10 z-[70] transform transition-transform duration-500 ease-out ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
                            }`}
                    >
                        <div className="p-8 h-full overflow-y-auto">
                            {/* Close Button */}
                            <button
                                onClick={() => setIsSidebarOpen(false)}
                                className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors"
                            >
                                <svg
                                    className="w-8 h-8"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>

                            {/* Logo */}
                            <div className="text-3xl font-black tracking-tight uppercase mb-10">
                                <span className="text-green-600">JAPAN</span>
                                <span className="text-white">SKYE</span>
                            </div>

                            {/* Login Form */}
                            <Login canResetPassword={true} />
                        </div>
                    </div>
                </>
            </div>
        </>
    );
}