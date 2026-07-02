import { NavLink } from 'react-router-dom';
import { FiGrid, FiCheckSquare, FiCalendar, FiUser, FiTarget } from 'react-icons/fi';

const tabs = [
  { to: '/dashboard', icon: <FiGrid size={13} />, label: 'Home' },
  { to: '/focus', icon: <FiTarget size={13} />, label: 'Focus' },
  { to: '/academics', icon: <FiCalendar size={13} />, label: 'Academics' },
  { to: '/tasks', icon: <FiCheckSquare size={13} />, label: 'Tasks' },
  { to: '/account', icon: <FiUser size={13} />, label: 'Profile Center' },
];

export default function TopTabs() {
  return (
    <div className="top-tabs">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.to === '/dashboard'}
          className={({ isActive }) => `top-tab ${isActive ? 'active' : ''}`}
          aria-label={tab.label}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </div>
  );
}
