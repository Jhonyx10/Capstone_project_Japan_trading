
import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;

    const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [firstLoad, setFirstLoad] = useState(() => sessionStorage.getItem('sidebarAnimated') !== 'true');

    const [systemManagementOpen, setSystemManagementOpen] = useState(false);
    const [repairRequestOpen, setRepairRequestOpen] = useState(false);
    const [AssignJobOpen, setAssignJobOpen] = useState(false);

    // Auto-open submenus when an active NavLink resides within them
    const { url } = usePage(); // track route changes
    useEffect(() => {
        // System Management routes
        const systemRoutes = [
            'workers.index',
            'vehicles.index',
            'inventory.index',
            'inventory.movements',
            'jobs.index',
        ];
        // Repair Request routes
        const repairRoutes = [
            'customer-requests.index',
            'inventory-requests.index',
        ];
        // Assign Job routes
        const assignRoutes = [
            'repair-jobs.index',
        ];
        setSystemManagementOpen(systemRoutes.some(r => route().current(r)));
        setRepairRequestOpen(repairRoutes.some(r => route().current(r)));
        setAssignJobOpen(assignRoutes.some(r => route().current(r)));
    }, [url]);

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar */}
            <motion.aside className={`${sidebarOpen ? 'w-64' : 'w-0'} bg-black/95 backdrop-blur-xl border-r border-white/10 fixed h-full z-30 overflow-hidden`} initial={{ width: 0 }} animate={{ width: sidebarOpen ? 256 : 0 }} transition={firstLoad ? { type: "spring", stiffness: 300 } : { duration: 0 }} onAnimationComplete={() => { setFirstLoad(false); sessionStorage.setItem('sidebarAnimated', 'true'); }}>
                <div className="flex flex-col h-full">


                    {/* Logo */}
                    <div className="flex items-center justify-center h-16 border-b border-white/10">
                        <span className="text-2xl font-black tracking-tight uppercase">
                            <span className="text-green-600">JAPAN</span>
                            <span className="text-white">TRADING</span>
                        </span>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 w-full py-6 space-y-2">
                        {/* Dashboard */}
                        <NavLink
                            href={route('dashboard')}
                            active={route().current('dashboard')}
                            className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${route().current('dashboard')
                                ? 'bg-green-600 text-white'
                                : 'text-white hover:bg-green-600/20 hover:text-green-500'
                                }`}
                        >
                            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Dashboard
                        </NavLink>

                        {/* System Management Submenu */}
                        <div>
                            <button
                                onClick={() => setSystemManagementOpen(!systemManagementOpen)}
                                className="flex items-center justify-between w-full px-4 py-3 text-white rounded-lg hover:bg-green-600/20 hover:text-green-500 transition-colors"
                            >
                                <div className="flex items-center">
                                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <span>Manage</span>
                                </div>
                                <svg
                                    className={`w-4 h-4 transition-transform ${systemManagementOpen ? 'rotate-180' : ''}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            <AnimatePresence>
                                {systemManagementOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="ml-8 mt-2 space-y-1"
                                        transition={firstLoad ? { type: "spring", stiffness: 300 } : { duration: 0 }}
                                    >
                                        <NavLink
                                            href={route('workers.index')}
                                            active={route().current('workers.index')}
                                            className={`block w-full px-4 py-2 text-sm rounded-lg transition-colors ${route().current('workers.index')
                                                ? 'bg-green-600 text-white'
                                                : 'text-gray-300 hover:bg-green-600/20 hover:text-green-500'
                                                }`}
                                        >
                                            Manage Worker
                                        </NavLink>
                                        <NavLink
                                            href={route('vehicles.index')}
                                            active={route().current('vehicles.index')}
                                            className={`block w-full px-4 py-2 text-sm rounded-lg transition-colors ${route().current('vehicles.index')
                                                ? 'bg-green-600 text-white'
                                                : 'text-gray-300 hover:bg-green-600/20 hover:text-green-500'
                                                }`}
                                        >
                                            Manage Vehicle
                                        </NavLink>
                                        <NavLink
                                            href={route('inventory.index')}
                                            active={route().current('inventory.index')}
                                            className={`block w-full px-4 py-2 text-sm rounded-lg transition-colors ${route().current('inventory.index')
                                                ? 'bg-green-600 text-white'
                                                : 'text-gray-300 hover:bg-green-600/20 hover:text-green-500'
                                                }`}
                                        >
                                            Manage Inventory
                                        </NavLink>
                                        <NavLink
                                            href={route('inventory.movements')}
                                            active={route().current('inventory.movements')}
                                            className={`block w-full px-4 py-2 text-sm rounded-lg transition-colors ${route().current('inventory.movements')
                                                ? 'bg-green-600 text-white'
                                                : 'text-gray-300 hover:bg-green-600/20 hover:text-green-500'
                                                }`}
                                        >
                                            Inventory Movements
                                        </NavLink>
                                        <NavLink
                                            href={route('jobs.index')}
                                            active={route().current('jobs.index')}
                                            className={`block w-full px-4 py-2 text-sm rounded-lg transition-colors ${route().current('jobs.index')
                                                ? 'bg-green-600 text-white'
                                                : 'text-gray-300 hover:bg-green-600/20 hover:text-green-500'
                                                }`}
                                        >
                                            Manage Jobs
                                        </NavLink>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>


                        {/* Repair Request Submenu */}
                        <div>
                            <button
                                onClick={() => setRepairRequestOpen(!repairRequestOpen)}
                                className="flex items-center justify-between w-full px-4 py-3 text-white rounded-lg hover:bg-green-600/20 hover:text-green-500 transition-colors"
                            >
                                <div className="flex items-center">
                                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span>Request</span>
                                </div>
                                <svg
                                    className={`w-4 h-4 transition-transform ${repairRequestOpen ? 'rotate-180' : ''}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            <AnimatePresence>
                                {repairRequestOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="ml-8 mt-2 space-y-1"
                                        transition={firstLoad ? { type: "spring", stiffness: 300 } : { duration: 0 }}
                                    >
                                        <NavLink
                                            href={route('customer-requests.index')}
                                            active={route().current('customer-requests.index')}
                                            className={`block w-full px-4 py-2 text-sm rounded-lg transition-colors ${route().current('customer-requests.index')
                                                ? 'bg-green-600 text-white'
                                                : 'text-gray-300 hover:bg-green-600/20 hover:text-green-500'
                                                }`}
                                        >
                                            Customer Request
                                        </NavLink>

                                        <NavLink
                                            href="#"
                                            className={`block w-full px-4 py-2 text-sm rounded-lg transition-colors ${'text-gray-300 hover:bg-green-600/20 hover:text-green-500'
                                                }`}
                                        >
                                            My Request
                                        </NavLink>

                                        <NavLink
                                            href={route('inventory-requests.index')}
                                            active={route().current('inventory-requests.index')}
                                            className={`block w-full px-4 py-2 text-sm rounded-lg transition-colors ${route().current('inventory-requests.index')
                                                ? 'bg-green-600 text-white'
                                                : 'text-gray-300 hover:bg-green-600/20 hover:text-green-500'
                                                }`}
                                        >
                                            Inventory Requests
                                        </NavLink>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Assign Job Submenu */}
                        <div>
                            <button
                                onClick={() => setAssignJobOpen(!AssignJobOpen)}
                                className="flex items-center justify-between w-full px-4 py-3 text-white rounded-lg hover:bg-green-600/20 hover:text-green-500 transition-colors"
                            >
                                <div className="flex items-center">
                                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2
        M9 5a2 2 0 002 2h2a2 2 0 002-2
        M9 14l2 2 4-4" />
                                    </svg>
                                    <span>Manage Assigment</span>
                                </div>
                                <svg
                                    className={`w-4 h-4 transition-transform ${AssignJobOpen ? 'rotate-180' : ''}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            <AnimatePresence>
                                {AssignJobOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="ml-8 mt-2 space-y-1"
                                        transition={firstLoad ? { type: "spring", stiffness: 300 } : { duration: 0 }}
                                    >
                                        <NavLink
                                            href={route('repair-jobs.index')}
                                            active={route().current('repair-jobs.index')}
                                            className={`block w-full px-4 py-2 text-sm rounded-lg transition-colors ${route().current('repair-jobs.index')
                                                ? 'bg-green-600 text-white'
                                                : 'text-gray-300 hover:bg-green-600/20 hover:text-green-500'
                                                }`}
                                        >
                                            Assign Job
                                        </NavLink>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Profile */}
                        <NavLink
                            href={route('profile.edit')}
                            active={route().current('profile.edit')}
                            className={`flex items-center w-full px-4 py-3 rounded-lg transition-colors ${route().current('profile.edit')
                                    ? 'bg-green-600 text-white'
                                    : 'text-white hover:bg-green-600/20 hover:text-green-500'
                                }`}
                        >
                            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Profile
                        </NavLink>
                    </nav>

                    {/* User Info */}
                    <div className="border-t border-white/10 p-4">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white font-semibold">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-white">{user.name}</p>
                                <p className="text-xs text-gray-400">{user.email}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.aside>

            {/* Main Content */}
            <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
                <nav className="border-b border-gray-100 bg-white">
                    <div className="px-4 sm:px-6 lg:px-8">
                        <div className="flex h-16 justify-between">
                            <div className="flex items-center">
                                <button
                                    onClick={() => setSidebarOpen(!sidebarOpen)}
                                    className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
                                >
                                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                </button>
                            </div>

                            <div className="hidden sm:ms-6 sm:flex sm:items-center">
                                <div className="relative ms-3">
                                    <Dropdown>
                                        <Dropdown.Trigger>
                                            <span className="inline-flex rounded-md">
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center rounded-md border border-transparent bg-white px-3 py-2 text-sm font-medium leading-4 text-gray-500 transition duration-150 ease-in-out hover:text-gray-700 focus:outline-none"
                                                >
                                                    {user.name}

                                                    <svg
                                                        className="-me-0.5 ms-2 h-4 w-4"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        viewBox="0 0 20 20"
                                                        fill="currentColor"
                                                    >
                                                        <path
                                                            fillRule="evenodd"
                                                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                            clipRule="evenodd"
                                                        />
                                                    </svg>
                                                </button>
                                            </span>
                                        </Dropdown.Trigger>

                                        <Dropdown.Content>
                                            <Dropdown.Link
                                                href={route('profile.edit')}
                                            >
                                                Profile
                                            </Dropdown.Link>
                                            <Dropdown.Link
                                                href={route('logout')}
                                                method="post"
                                                as="button"
                                            >
                                                Log Out
                                            </Dropdown.Link>
                                        </Dropdown.Content>
                                    </Dropdown>
                                </div>
                            </div>

                            <div className="-me-2 flex items-center sm:hidden">
                                <button
                                    onClick={() =>
                                        setShowingNavigationDropdown(
                                            (previousState) => !previousState,
                                        )
                                    }
                                    className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 transition duration-150 ease-in-out hover:bg-gray-100 hover:text-gray-500 focus:bg-gray-100 focus:text-gray-500 focus:outline-none"
                                >
                                    <svg
                                        className="h-6 w-6"
                                        stroke="currentColor"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            className={
                                                !showingNavigationDropdown
                                                    ? 'inline-flex'
                                                    : 'hidden'
                                            }
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M4 6h16M4 12h16M4 18h16"
                                        />
                                        <path
                                            className={
                                                showingNavigationDropdown
                                                    ? 'inline-flex'
                                                    : 'hidden'
                                            }
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div
                        className={
                            (showingNavigationDropdown ? 'block' : 'hidden') +
                            ' sm:hidden'
                        }
                    >
                        <div className="space-y-1 pb-3 pt-2">
                            <ResponsiveNavLink
                                href={route('dashboard')}
                                active={route().current('dashboard')}
                            >
                                Dashboard
                            </ResponsiveNavLink>
                        </div>

                        <div className="border-t border-gray-200 pb-1 pt-4">
                            <div className="px-4">
                                <div className="text-base font-medium text-gray-800">
                                    {user.name}
                                </div>
                                <div className="text-sm font-medium text-gray-500">
                                    {user.email}
                                </div>
                            </div>

                            <div className="mt-3 space-y-1">
                                <ResponsiveNavLink href={route('profile.edit')}>
                                    Profile
                                </ResponsiveNavLink>
                                <ResponsiveNavLink
                                    method="post"
                                    href={route('logout')}
                                    as="button"
                                >
                                    Log Out
                                </ResponsiveNavLink>
                            </div>
                        </div>
                    </div>
                </nav>

                {header && (
                    <header className="bg-white shadow">
                        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                            {header}
                        </div>
                    </header>
                )}

                <main>{children}</main>
            </div>
        </div>
    );
}
