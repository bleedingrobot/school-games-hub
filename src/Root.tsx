/**
 * The top of the site. Only the pages nobody is signed in for (sign-in, a QR badge, a jail station iPad) are here; the rest
 * (App.tsx, with the whole game list) is downloaded separately, so those three open quickly on a slow school device.
 */
import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router';
import { AuthProvider } from './auth/AuthContext';
import { PageLoading, RequireAuth } from './auth/RequireAuth';
import { CrashScreen } from './components/CrashScreen';
import { SignIn } from './pages/SignIn';
import { SoundProvider } from './sound';

// The site's own stylesheet, as it was when the page opened (a built site only; the dev server has none).
const baseStyles = typeof document === 'undefined' ? [] : [...document.querySelectorAll<HTMLLinkElement>('head link[rel="stylesheet"]')];

/**
 * The signed-in part's stylesheets arrive after the site's own, which would let them win where they should lose. So the
 * site's own is put after them again (from the browser's cache), as in one single download.
 */
async function loadSignedIn() {
  const app = await import('./App');
  await Promise.all(
    baseStyles.map(
      (link) =>
        new Promise<void>((done) => {
          const again = link.cloneNode() as HTMLLinkElement;
          again.onload = again.onerror = () => done();
          document.head.appendChild(again);
        }),
    ),
  );
  return { default: app.SignedIn };
}

let signedIn: ReturnType<typeof loadSignedIn> | undefined;
const load = () => (signedIn ??= loadSignedIn());

// Someone already signed in (or coming back from Google) will need it straight away: fetch it while sign-in is checked.
if (typeof window !== 'undefined' && !/^#\/(sign-in|badge|station)/.test(window.location.hash)) {
  let stored = /[?&]code=/.test(window.location.search);
  try {
    stored ||= Object.keys(window.localStorage).some((key) => /^sb-.*-auth-token$/.test(key));
  } catch {
    // No storage: it loads once sign-in is checked.
  }
  if (stored) void load().catch(() => undefined);
}

const SignedIn = lazy(load);
const BadgeSignIn = lazy(() => import('./pages/BadgeSignIn').then((m) => ({ default: m.BadgeSignIn })));
const StationPage = lazy(() => import('./games/classlive/StationPage').then((m) => ({ default: m.StationPage })));

export function RootRoutes() {
  return (
    <CrashScreen>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/badge/:code" element={<BadgeSignIn />} />
          {/* A Real-life Four Corners jail station iPad: nobody signs in, it types the code on the big screen. */}
          <Route path="/station" element={<StationPage />} />
          <Route path="/station/:code" element={<StationPage />} />
          <Route element={<RequireAuth />}>
            <Route path="*" element={<SignedIn />} />
          </Route>
        </Routes>
      </Suspense>
    </CrashScreen>
  );
}

export function App() {
  return (
    <SoundProvider>
      <AuthProvider>
        <HashRouter>
          <RootRoutes />
        </HashRouter>
      </AuthProvider>
    </SoundProvider>
  );
}
