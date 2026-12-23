import { Suspense } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { AvatarImage } from '../avatar/AvatarImage';
import { themeOf } from '../avatar/avatarParts';
import { useNewLooksTag } from '../avatar/newLooks';
import { WaitingCount, WaitingToJoinProvider } from '../teacher/WaitingToJoin';
import { pageTheme, ThemeTrialProvider, useThemeTrial } from '../theme/hubTheme';
import { activitiesOn } from '../activities/switch';
import { trainingOn } from '../training/switch';
import { NewTrophyMoment } from '../trophies/NewTrophyMoment';
import { NewAchievementMoment } from '../achievements/NewAchievementMoment';
import { YearGate } from '../year/YearQuestion';
import { CrashScreen } from './CrashScreen';
import { HubChallengeBanner } from './ChallengeBanner';
import { FullScreenButton } from './FullScreenButton';
import { MuteButton } from './MuteButton';
import { MusicButton } from '../games/GameMusic';
import banner from '../assets/dps-banner.png';

const NAV = [
  { to: '/', label: 'Home', emoji: '🏠' },
  { to: '/lobby', label: 'Lobby', emoji: '🤝' },
  { to: '/leaderboard', label: 'Leaderboard', emoji: '🏅' },
  { to: '/achievements', label: 'Achievements', emoji: '🏆' },
];

export function Layout() {
  const { profile } = useAuth();
  return (
    <ThemeTrialProvider>
      <WaitingToJoinProvider teacher={profile?.role === 'teacher'}>
        <ThemedLayout />
      </WaitingToJoinProvider>
    </ThemeTrialProvider>
  );
}

function ThemedLayout() {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const { trial } = useThemeTrial();
  const newLooks = useNewLooksTag();
  const theme = pageTheme(pathname, trial ?? themeOf(profile?.avatar));
  return (
    <div className="hub-page" data-hub-theme={theme}>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="topbar">
        <NavLink to="/" className="brand">
          <img className="brand__banner" src={banner} alt="Douglas Park School" width={412} height={77} />
          <span className="brand__name">Games Hub</span>
        </NavLink>
        <nav aria-label="Main" className="topnav">
          {[
            ...NAV,
            ...(trainingOn() ? [{ to: '/training', label: 'Training', emoji: '🧮' }] : []),
            ...(activitiesOn() ? [{ to: '/activities', label: 'Activities', emoji: '📝' }] : []),
            ...(profile?.role === 'teacher' ? [{ to: '/teacher', label: 'Teacher', emoji: '🧑‍🏫' }] : []),
            ...(profile?.role === 'teacher' && profile.school_admin === true ? [{ to: '/teacher/admin', label: 'Admin', emoji: '🏫' }] : []),
          ].map((item) => (
            // The Teacher link stays lit on every teacher page (/teacher/:classId/…) except School admin, which has its own link.
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to !== '/teacher' && item.to !== '/teacher/admin'}
              className={({ isActive }) =>
                `topnav__link${item.to === '/teacher/admin' ? ' topnav__link--admin' : item.to === '/teacher' ? ' topnav__link--teacher' : ''}${isActive && !(item.to === '/teacher' && pathname.startsWith('/teacher/admin')) ? ' active' : ''}`
              }
            >
              <span aria-hidden="true">{item.emoji}</span> {item.label}
              {item.to === '/teacher' && <WaitingCount />}
            </NavLink>
          ))}
        </nav>
        <div className="topbar__right">
          <FullScreenButton />
          <MusicButton className="icon-button" />
          <MuteButton />
          <NavLink to="/profile" className="topbar__profile" aria-label="My profile">
            <AvatarImage avatar={profile?.avatar} size={44} />
            {newLooks && <span className="topbar__profile-new" aria-hidden="true">New</span>}
          </NavLink>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {/* A pupil with no year saved is asked it first, once (checked once per visit, not per page). */}
        <YearGate>
          {/* A new page starts with a clean slate, so one broken page doesn't stay broken after you leave it. */}
          <CrashScreen key={pathname}>
            <Suspense fallback={<div className="loading" role="status" data-page-loading>Loading…</div>}>
              <Outlet />
            </Suspense>
          </CrashScreen>
        </YearGate>
      </main>
      {/* A friend's challenge from any game, wherever the pupil is in the hub (and the hub's own "I'm here"). */}
      <HubChallengeBanner />
      <NewTrophyMoment />
      {/* After any trophy, never at the same time. */}
      <NewAchievementMoment />
    </div>
  );
}
