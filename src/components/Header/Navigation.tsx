import { useEffect, useRef } from 'react';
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
  // Hidden for now. The /artists pages still work.
  // { path: '/artists', label: 'Artists' },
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
  // Set when the close button or Escape closes the menu. A menu link closes
  // it too, but then the page changes and focus stays with the new page.
  const returnFocus = useRef(false);

  // The open phone menu covers the page, so it holds focus until it closes:
  // the page behind it is inert, Tab cycles through the menu's links and its
  // close button, and Escape closes it.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const nav = document.getElementById('site-menu');
    if (!nav) return;

    // Everything outside the menu, from the menu up to <body>. Elements that
    // were already inert stay that way.
    const inerted: HTMLElement[] = [];
    for (let el: HTMLElement | null = nav; el && el !== document.body; el = el.parentElement) {
      for (const sibling of Array.from(el.parentElement?.children ?? [])) {
        if (sibling !== el && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          inerted.push(sibling);
        }
      }
    }

    const stops = () => Array.from(nav.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
    stops().find((el) => el.tagName === 'A')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        returnFocus.current = true;
        setMobileMenuOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const list = stops();
      const i = list.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        list[list.length - 1]?.focus();
      } else if (!e.shiftKey && (i === -1 || i === list.length - 1)) {
        e.preventDefault();
        list[0]?.focus();
      }
    };

    // From lg up the menu is an inline row, so an open phone menu closes.
    const wide = window.matchMedia('(min-width: 64rem)');
    const onWide = () => wide.matches && setMobileMenuOpen(false);

    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      for (const el of inerted) el.inert = false;
      if (returnFocus.current) {
        returnFocus.current = false;
        document.getElementById('menu-toggle')?.focus();
      }
    };
  }, [mobileMenuOpen, setMobileMenuOpen]);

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
          onClick={() => {
            returnFocus.current = true;
            setMobileMenuOpen(false);
          }}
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
