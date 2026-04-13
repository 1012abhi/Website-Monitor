import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Globe,
  Settings,
  LogOut,
  Plus,
  BarChart3,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Sidebar = ({ open, handleDrawerClose }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const linkBase =
    'flex min-h-12 items-center rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800/70 hover:text-zinc-100';

  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-screen flex-col shrink-0 border-r border-zinc-800 bg-zinc-900 transition-[width] duration-200 ease-out ${
        open ? 'w-60' : 'w-[57px]'
      }`}
    >
      <div className="flex h-14 items-center justify-end border-b border-zinc-800 px-1">
        <button
          type="button"
          onClick={handleDrawerClose}
          className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {open ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </button>
      </div>
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
        <Link to="/dashboard" className={`${linkBase} ${open ? 'gap-3' : 'justify-center'}`}>
          <LayoutDashboard className="h-5 w-5 shrink-0" />
          {open && <span>Dashboard</span>}
        </Link>
        <Link to="/websites" className={`${linkBase} ${open ? 'gap-3' : 'justify-center'}`}>
          <Globe className="h-5 w-5 shrink-0" />
          {open && <span>Websites</span>}
        </Link>
        <Link
          to="/websites/add"
          className={`${linkBase} ${open ? 'gap-3' : 'justify-center'}`}
        >
          <Plus className="h-5 w-5 shrink-0" />
          {open && <span>Add Website</span>}
        </Link>
        <Link to="/analytics" className={`${linkBase} ${open ? 'gap-3' : 'justify-center'}`}>
          <BarChart3 className="h-5 w-5 shrink-0" />
          {open && <span>Analytics</span>}
        </Link>
      </nav>
      <div className="mt-auto border-t border-zinc-800 p-2">
        <Link to="/settings" className={`${linkBase} ${open ? 'gap-3' : 'justify-center'}`}>
          <Settings className="h-5 w-5 shrink-0" />
          {open && <span>Settings</span>}
        </Link>
        <button
          type="button"
          className={`${linkBase} mt-1 w-full ${open ? 'gap-3' : 'justify-center'}`}
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {open && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;



// import React from 'react';
// import {
//   ChevronLeft,
//   ChevronRight,
//   LayoutDashboard,
//   Globe,
//   Settings,
//   LogOut,
//   Plus,
//   BarChart3,
// } from 'lucide-react';
// import { Link, useNavigate } from 'react-router-dom';

// const Sidebar = ({ open, handleDrawerClose, menuItems }) => {
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     localStorage.removeItem('token');
//     navigate('/login');
//   };

//   const linkBase =
//     'flex min-h-12 items-center rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800/70 hover:text-zinc-100';

//   return (
//     <aside
//       className={`fixed left-0 top-0 z-40 flex h-screen flex-col shrink-0 border-r border-zinc-800 bg-zinc-900 transition-[width] duration-200 ease-out ${
//         open ? 'w-60' : 'w-[57px]'
//       }`}
//     >
//       <div className="flex h-14 items-center justify-end border-b border-zinc-800 px-1">
//         <button
//           type="button"
//           onClick={handleDrawerClose}
//           className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
//           aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
//         >
//           {open ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
//         </button>
//       </div>
//       <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
//         {menuItems.map((item) => {
//           const Icon = item.icon;
//           return (
//             <Link key={item.text} to={item.path} className={`${linkBase} ${open ? 'gap-3' : 'justify-center'}`}>
//               <Icon className="h-5 w-5 shrink-0" />
//               {open && <span>{item.text}</span>}
//             </Link>
//           );
//         })}
//       </nav>
//       <div className="mt-auto border-t border-zinc-800 p-2">
//         <Link to="/settings" className={`${linkBase} ${open ? 'gap-3' : 'justify-center'}`}>
//           <Settings className="h-5 w-5 shrink-0" />
//           {open && <span>Settings</span>}
//         </Link>
//         <button
//           type="button"
//           className={`${linkBase} mt-1 w-full ${open ? 'gap-3' : 'justify-center'}`}
//           onClick={handleLogout}
//         >
//           <LogOut className="h-5 w-5 shrink-0" />
//           {open && <span>Logout</span>}
//         </button>
//       </div>
//     </aside>
//   );
// };

// export default Sidebar;
