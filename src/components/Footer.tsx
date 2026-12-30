import {
  splitProps,
  Divider,
  type BoxProps,
  ThemeSwitcher,
  // BreakpointIndicator,
} from '@okshaun/components';
import { css, cx } from '@styled-system/css';
import { Flex } from '@styled-system/jsx';
import { Link } from 'react-router';
import { SiteWrapper } from './SiteWrapper';
import { Logo } from './Logo';
import { NewsletterForm } from './forms';

type FooterProps = BoxProps & {};

// Two groups: the places to look around, then the ways to take part. Desktop
// shows each group as a centered row. A phone shows them as two columns.
const footerLinks = [
  [
    { to: '/programs', label: 'Programs' },
    { to: '/events', label: 'Events' },
    // Hidden for now. The /artists pages still work.
    // { to: '/artists', label: 'Artists' },
    { to: '/exhibitions', label: 'Exhibitions' },
    { to: '/about', label: 'About' },
  ],
  [
    { to: '/first-time', label: 'First time here' },
    { to: '/partner', label: 'Partner with us' },
    { to: '/for-churches', label: 'For churches' },
    { to: '/contact', label: 'Contact' },
    { to: '/donate', label: 'Donate' },
  ],
];

const linkGroups = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  columnGap: '24',
  width: 'full',
  md: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    rowGap: '12',
  },
});

const linkList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '12',
  listStyle: 'none',
  p: '0',
  m: '0',
  md: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: '24',
  },
});

const footerLink = css({
  fontFamily: 'mono',
  fontSize: '16',
  lineHeight: 'tight',
  color: 'text.subtlest',
  textDecoration: 'none',
  transitionDuration: 'fast',
  transitionProperty: 'colors',
  _hover: {
    color: 'text',
  },
});

const footerStyle = css({
  py: '64',
  gap: '56',
  maxW: '3xl',
});

export function Footer({ ...props }: FooterProps) {
  const [className, otherProps] = splitProps(props);

  return (
    <SiteWrapper className={cx(footerStyle, className)} {...otherProps}>
      <Divider w='full' maxWidth='lg' />
      <nav aria-label='Footer' className={linkGroups}>
        {footerLinks.map((group, i) => (
          <ul key={i} className={linkList}>
            {group.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={footerLink}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </nav>
      <Flex
        flexDir={{ base: 'column-reverse', md: 'row' }}
        w='full'
        gap='56'
        alignItems={{ base: 'center', md: 'end' }}
        justifyContent='space-between'
      >
        <NewsletterForm />
        <Flex flexDir='column' alignItems='center'>
          <ThemeSwitcher />
          <Logo variant='mkbd-sm-bird' width='40' color='bg.neutral.bold' />
        </Flex>
      </Flex>
      {/* <Flex position='fixed' right='20' bottom='20'>
        <BreakpointIndicator />
      </Flex> */}
    </SiteWrapper>
  );
}
