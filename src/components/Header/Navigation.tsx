import { Box, Button, IconButton } from '@okshaun/components';
import { css, cx } from '@styled-system/css';
import { Logo } from '../Logo';
import { NavLink } from './NavLink';
import { useLocation } from 'react-router-dom';

type NavigationProps = {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
};

// Home is reached by the logo, so it is not repeated here.
const navigationItems = [
  { path: '/programs', label: 'Programs' },
  { path: '/events', label: 'Events' },
  { path: '/artists', label: 'Artists' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

// Donate sits apart from the list: it is the one call to action, and it is
// styled as a button rather than a link so it reads that way at a glance.
const donateStyle = css({
  textDecoration: 'none',
  width: 'full',
  justifyContent: 'center',
  lg: {
    width: 'fit',
  },
});

// In the open menu the button lines up with the link text above it.
const donateWrap = css({
  width: 'full',
  px: '24',
  py: '16',
  xs: {
    px: '16',
  },
  lg: {
    width: 'fit',
    p: '0',
  },
});

const navStyle = css({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'start',
  alignItems: 'center',
  width: '0',
  height: '0',
  position: 'fixed',
  top: '0',
  right: '0',
  bg: 'transparent',
  zIndex: '1000',
  transition: ['background', 'colors', 'size'],
  overflow: 'hidden',
  // A closed menu is zero by zero, but its links would still take Tab
  // stops. Hidden takes them out until the menu opens.
  visibility: 'hidden',
  '&.mobile-menu-open': {
    visibility: 'visible',
    width: 'full',
    height: 'full',
    bg: 'surface.raised',
    boxShadow: 'elevated',
    transition: ['background', 'colors', 'size'],
  },
  xs: {
    position: 'absolute',
    top: '8',
    right: '32',
    width: '0',
    height: '0',
    rounded: '4',
    overflow: 'hidden',
    '&.mobile-menu-open': {
      width: '2xs',
      height: 'fit',
    },
  },
  sm: {
    right: '48',
  },
  lg: {
    position: 'relative',
    top: '0',
    right: '0',
    width: 'fit',
    height: 'fit',
    bg: 'transparent',
    boxShadow: 'zero',
    flexDirection: 'row',
    gap: '32',
    overflow: 'visible',
    visibility: 'visible',
  },
});

const navHeader = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: 'full',
  px: '24',
  py: '4',
  '& > svg': {
    height: '32',
    my: '4',
  },
  xs: {
    px: '0',
    py: '0',
    '& > svg': {
      mx: '16',
    },
  },
  lg: {
    display: 'none',
  },
});

/**
 * The nav item a page belongs to: its first path segment, so /events and
 * /events/program/maker-mondays both mark Events. An event's own page sits
 * under its program in the address (/programs/:program/:date), but people
 * reach it from Events, so it marks Events.
 */
function navSection(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts[0] === 'programs' && parts.length >= 3) return '/events';
  return parts.length ? `/${parts[0]}` : '/';
}

export function Navigation({
  mobileMenuOpen,
  setMobileMenuOpen,
}: NavigationProps) {
  const location = useLocation();
  const isActive = (path: string) => navSection(location.pathname) === path;

  return (
    <Box
      as='nav'
      id='site-menu'
      className={cx(navStyle, mobileMenuOpen && 'mobile-menu-open')}
    >
      <Box className={navHeader}>
        <Logo variant='mkbd-sm-bird' height='32' color='bg.neutral.pressed' />
        <IconButton
          iconName='x'
          appearance='subtle'
          altText='Close menu'
          size='lg'
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label='Close menu'
          aria-expanded={mobileMenuOpen}
        />
      </Box>

      {navigationItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          isActive={isActive(item.path)}
          className={cx(mobileMenuOpen && 'mobile-menu-open')}
          setMobileMenuOpen={setMobileMenuOpen}
        >
          {item.label}
        </NavLink>
      ))}

      <Box className={donateWrap}>
        <Button
          href='/donate'
          variant='primary'
          onClick={() => setMobileMenuOpen(false)}
          className={donateStyle}
        >
          Donate
        </Button>
      </Box>
    </Box>
  );
}
