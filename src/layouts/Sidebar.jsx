import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiHome,
  HiUsers,
  HiAcademicCap,
  HiChartBar,
  HiCog,
  HiLogout,
  HiBookOpen,
  HiClipboardList,
  HiPuzzle,
  HiLightBulb,
  HiUserGroup,
} from 'react-icons/hi';

const Sidebar = () => {
  const { user, logout, isAdmin, isTeacher, isStudent } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const adminLinks = [
    { to: '/admin', icon: HiHome, label: 'Dashboard', exact: true },
    { to: '/admin/users', icon: HiUsers, label: 'Users' },
    { to: '/admin/courses', icon: HiAcademicCap, label: 'Courses' },
    { to: '/admin/analytics', icon: HiChartBar, label: 'Analytics' },
    { to: '/admin/settings', icon: HiCog, label: 'Settings' },
  ];

  const teacherLinks = [
    { to: '/teacher', icon: HiHome, label: 'Dashboard', exact: true },
    { to: '/teacher/courses', icon: HiAcademicCap, label: 'My Courses' },
    { to: '/teacher/content', icon: HiBookOpen, label: 'Course Content' },
    { to: '/teacher/assignments', icon: HiClipboardList, label: 'Assignments' },
    { to: '/teacher/quizzes', icon: HiPuzzle, label: 'Quizzes' },
    { to: '/teacher/students', icon: HiUserGroup, label: 'Students' },
    { to: '/teacher/analytics', icon: HiChartBar, label: 'Analytics' },
  ];

  const studentLinks = [
    { to: '/student', icon: HiHome, label: 'Dashboard', exact: true },
    { to: '/student/explore', icon: HiBookOpen, label: 'Explore Courses' },
    { to: '/student/my-courses', icon: HiAcademicCap, label: 'My Courses' },
    { to: '/student/assignments', icon: HiClipboardList, label: 'Assignments' },
    { to: '/student/quizzes', icon: HiPuzzle, label: 'Quizzes' },
    { to: '/student/analytics', icon: HiChartBar, label: 'My Analytics' },
    { to: '/student/recommendations', icon: HiLightBulb, label: 'Recommendations' },
  ];

  const getLinks = () => {
    if (isAdmin()) return adminLinks;
    if (isTeacher()) return teacherLinks;
    if (isStudent()) return studentLinks;
    return [];
  };

  const links = getLinks();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-dark-900 border-r border-dark-700 flex flex-col z-40">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-dark-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
            <HiAcademicCap className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold gradient-text">LearnAI</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-4 scrollbar-thin">
        <ul className="space-y-2">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.exact}
                className={({ isActive }) =>
                  isActive ? 'nav-link-active' : 'nav-link'
                }
              >
                <link.icon className="w-5 h-5" />
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-dark-700">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-dark-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full nav-link text-red-400 hover:text-red-300 hover:bg-red-500/10"
        >
          <HiLogout className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
