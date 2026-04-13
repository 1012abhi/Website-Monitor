import React, { useState, useContext } from 'react';
import {
  Menu,
  LayoutDashboard,
  Globe,
  Bell,
  Settings,
  LogOut,
  BarChart3,
} from 'lucide-react';
import { useNavigate, NavLink, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const drawerWidthClass = 'w-60';

const Layout = () => {
  const { user, logout } = useContext(AuthContext);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };      

  const menuItems = [
    { text: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { text: 'Websites', icon: Globe, path: '/websites' },
    { text: 'Analytics', icon: BarChart3, path: '/analytics' },
    { text: 'Settings', icon: Settings, path: '/settings' },
  ];

  const SidebarContent = ({ onNavigate }) => (
    <div className="flex h-full flex-col border-r border-zinc-800 bg-zinc-900">
      <div className="flex h-14 shrink-0 items-center border-b border-zinc-800 px-4">
        <span className="text-base font-bold text-zinc-100">Website Monitor</span>
      </div>
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.text}>
                <NavLink
                  to={item.path}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-zinc-800 text-sky-300'
                        : 'text-zinc-300 hover:bg-zinc-800/70 hover:text-zinc-100'
                    }`
                  }
                >
                  <Icon className="h-5 w-5 shrink-0 opacity-90" aria-hidden />
                  {item.text}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="shrink-0 border-t border-zinc-800 p-2">
        <button
          type="button"
          onClick={() => {
            handleLogout();
            onNavigate?.();
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800/70 hover:text-zinc-100"
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          aria-hidden
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-0 z-50 ${drawerWidthClass} transform border-r border-zinc-800 bg-zinc-900 shadow-xl transition-transform duration-200 ease-out md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </aside>

      <header className="fixed top-0 right-0 z-30 flex h-14 items-center border-b border-zinc-800 bg-zinc-900 px-4 text-zinc-100 md:left-60">
        <button
          type="button"
          aria-label="Open menu"
          className="mr-3 rounded-lg p-2 text-zinc-300 hover:bg-zinc-800 md:hidden"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-base font-medium md:text-lg">
          {user ? `Hello, ${user.username}` : 'Website Monitor'}
        </h1>
        <button
          type="button"
          aria-label="Notifications"
          className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-800"
        >
          <Bell className="h-5 w-5" />
        </button>
      </header>

      <main className="min-h-screen pt-14 md:pl-60">
        <div className="p-4 md:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;


// import React, { useState, useContext } from 'react';
// import {
//   Menu,
//   LayoutDashboard,
//   Globe,
//   Bell,
//   Settings,
//   LogOut,
//   BarChart3,
//   Plus,
// } from 'lucide-react';
// import { useNavigate, NavLink, Outlet } from 'react-router-dom';
// import { AuthContext } from '../context/AuthContext';
// import Sidebar from './Sidebar';

// const drawerWidthClass = 'w-60';

// const Layout = () => {
//   const { user, logout } = useContext(AuthContext);
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [sidebarOpen, setSidebarOpen] = useState(true);
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     logout();
//     navigate('/login');
//   };

//   const getMenuItems = (role) => {
//     const baseItems = [
//       { text: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
//       { text: 'Websites', icon: Globe, path: '/websites' },
//     ];

//     if (role === 'manager' || role === 'admin') {
//       baseItems.push({ text: 'Add Website', icon: Plus, path: '/websites/add' });
//     }

//     if (role === 'admin') {
//       baseItems.push({ text: 'Analytics', icon: BarChart3, path: '/analytics' });
//     }

//     return baseItems;
//   };

//   const menuItems = getMenuItems(user?.role || 'user');

//   return (
//     <div className="min-h-screen bg-zinc-950">
//       {mobileOpen && (
//         <div
//           className="fixed inset-0 z-40 bg-black/60 md:hidden"
//           aria-hidden
//           onClick={() => setMobileOpen(false)}
//         />
//       )}

//       <Sidebar
//         open={sidebarOpen}
//         handleDrawerClose={() => setSidebarOpen(!sidebarOpen)}
//         menuItems={menuItems}
//       />

//       <header className={`fixed top-0 right-0 z-30 flex h-14 items-center border-b border-zinc-800 bg-zinc-900 px-4 text-zinc-100 ${sidebarOpen ? 'md:left-60' : 'md:left-[57px]'}`}>
//         <button
//           type="button"
//           aria-label="Open menu"
//           className="mr-3 rounded-lg p-2 text-zinc-300 hover:bg-zinc-800 md:hidden"
//           onClick={() => setMobileOpen(true)}
//         >
//           <Menu className="h-6 w-6" />
//         </button>
//         <h1 className="min-w-0 flex-1 truncate text-base font-medium md:text-lg">
//           {user ? `Hello, ${user.username}` : 'Website Monitor'}
//         </h1>
//         <button
//           type="button"
//           aria-label="Notifications"
//           className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-800"
//         >
//           <Bell className="h-5 w-5" />
//         </button>
//       </header>

//       <main className={`min-h-screen pt-14 ${sidebarOpen ? 'md:pl-60' : 'md:pl-[57px]'}`}>
//         <div className="p-4 md:p-6">
//           <Outlet />
//         </div>
//       </main>
//     </div>
//   );
// };

// export default Layout;
