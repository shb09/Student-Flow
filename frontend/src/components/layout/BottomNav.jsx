import { FiGrid, FiCheckSquare, FiCalendar, FiUser, FiSettings, FiTarget } from 'react-icons/fi';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/dashboard', icon: <FiGrid />, label: 'Home' },
  { to: '/focus', icon: <FiTarget />, label: 'Focus' },
  { to: '/academics', icon: <FiCalendar />, label: 'Academics' },
  { to: '/tasks', icon: <FiCheckSquare />, label: 'Tasks' },
  { to: '/account', icon: <FiUser />, label: 'Profile Center' },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav" role="navigation" aria-label="Bottom navigation">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.to === '/dashboard'}
          className={({ isActive }) => `bottom-nav-link ${isActive ? 'active' : ''}`}
          aria-label={link.label}
        >
          {link.icon}
          <span>{link.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
