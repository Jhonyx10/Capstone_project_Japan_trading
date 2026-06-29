import CustomerLayout from '@/Layouts/CustomerLayout';
import { Head } from '@inertiajs/react';

import {
    Car,
    Wrench,
    BarChart3,
    FileText,
    User,
    LifeBuoy,
    ArrowRight
} from 'lucide-react';

export default function CustomerDashboard() {

    const cards = [
        {
            title: "My Vehicles",
            desc: "Manage your car collection, specs, and service history in one place.",
            icon: Car,
        },
        {
            title: "Request Repair",
            desc: "Submit repair requests instantly and get real-time updates.",
            icon: Wrench,
        },
        {
            title: "Track Progress",
            desc: "Monitor repair progress from inspection to completion.",
            icon: BarChart3,
        },
        {
            title: "Invoices",
            desc: "Access billing history, receipts, and payment records.",
            icon: FileText,
        },
        {
            title: "Profile",
            desc: "Update your personal details and account preferences.",
            icon: User,
        },
        {
            title: "Support",
            desc: "Get assistance from our automotive service team anytime.",
            icon: LifeBuoy,
        },
    ];

    return (
        <CustomerLayout>
            <Head title="Automotive Dashboard" />

            <div className="min-h-screen w-full bg-gradient-to-br from-black via-[#050814] to-black text-white relative overflow-hidden">

                {/* ================= BACKGROUND GLOW ================= */}
                <div className="absolute top-[-200px] left-[-150px] w-[520px] h-[520px] bg-red-500/10 blur-[140px] rounded-full" />
                <div className="absolute bottom-[-220px] right-[-160px] w-[520px] h-[520px] bg-red-500/10 blur-[140px] rounded-full" />

                {/* ================= MAIN WRAPPER ================= */}
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10">

                    {/* ================= HERO SECTION ================= */}
                    <section className="relative overflow-hidden rounded-[26px] sm:rounded-[34px] border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl">

                        {/* BACKGROUND IMAGE */}
                        <img
                            src="/images/dashboard.jpg"
                            alt="Car Hero"
                            className="absolute inset-0 w-full h-full object-cover"
                        />

                        {/* DARK OVERLAY */}
                        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/40" />

                        {/* RED LIGHT EFFECT */}
                        <div className="absolute inset-0 bg-red-500/5" />

                        {/* HERO CONTENT */}
                        <div className="relative z-10 flex items-center min-h-[420px] sm:min-h-[520px] lg:min-h-[600px] px-5 sm:px-10 lg:px-16">

                            <div className="max-w-2xl w-full">

                                <p className="text-red-400 uppercase tracking-[0.35em] text-xs sm:text-sm">
                                    Welcome back, Driver
                                </p>

                                <h1 className="text-3xl sm:text-5xl lg:text-7xl font-bold leading-tight mt-4 sm:mt-6">
                                    Your vehicle,<br />
                                    perfectly managed
                                </h1>

                                <p className="text-gray-300 text-sm sm:text-base lg:text-lg mt-5 sm:mt-6 leading-relaxed">
                                    A premium automotive service platform built for performance,
                                    precision, and complete control over your vehicle experience.
                                </p>

                                {/* ACTION BUTTONS */}
                                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-8 sm:mt-10">

                                    <button className="w-full sm:w-auto px-6 sm:px-7 py-3 sm:py-4 rounded-2xl bg-red-500 hover:bg-red-600 transition shadow-[0_0_30px_rgba(255,0,0,0.35)]">
                                        Request Repair
                                    </button>

                                    <button className="w-full sm:w-auto px-6 sm:px-7 py-3 sm:py-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition">
                                        View Vehicles
                                    </button>

                                </div>

                            </div>

                        </div>

                    </section>

                    {/* ================= QUICK ACCESS HEADER ================= */}
                    <div className="mt-12 sm:mt-16 lg:mt-20">

                        <h2 className="text-xl sm:text-2xl font-bold">
                            Quick Access
                        </h2>

                        <p className="text-gray-500 text-sm sm:text-base mt-2">
                            Your automotive control center for fast actions and management
                        </p>

                    </div>

                    {/* ================= CARDS GRID ================= */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mt-6 sm:mt-8">

                        {cards.map((card, i) => {
                            const Icon = card.icon;

                            return (
                                <div
                                    key={i}
                                    className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 sm:p-6 transition duration-300 hover:-translate-y-1 sm:hover:-translate-y-2 hover:border-red-500/30 hover:shadow-[0_0_40px_rgba(255,0,0,0.15)]"
                                >

                                    {/* HOVER GLOW */}
                                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-red-500/5 blur-2xl" />

                                    {/* ICON */}
                                    <div className="relative z-10 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 text-red-400">
                                        <Icon size={20} />
                                    </div>

                                    {/* TITLE */}
                                    <h3 className="text-lg sm:text-xl font-semibold mt-4 sm:mt-5 relative z-10">
                                        {card.title}
                                    </h3>

                                    {/* DESCRIPTION */}
                                    <p className="text-gray-400 text-sm sm:text-base mt-2 sm:mt-3 leading-relaxed relative z-10">
                                        {card.desc}
                                    </p>

                                    {/* ACTION */}
                                    <div className="mt-5 sm:mt-6 flex items-center gap-2 text-red-400 group-hover:gap-3 transition relative z-10 text-sm sm:text-base">
                                        <span>Explore</span>
                                        <ArrowRight size={18} />
                                    </div>

                                </div>
                            );
                        })}

                    </section>

                </div>
            </div>
        </CustomerLayout>
    );
}