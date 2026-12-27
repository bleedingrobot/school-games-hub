import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { RequireAuth } from './auth/RequireAuth';
import { Layout } from './components/Layout';
import { CLAN_QUEST_ON, DRAGON_MATHS_ON, GAMES, POWER_CLASH_ON } from './games/registry';
import { showdownOn } from './games/showdown/switch';
import { classliveOn } from './games/classlive/switch';
import { bonkersOn } from './games/bonkers/switch';
import { BonkersTeacherGate } from './games/bonkers/TeacherGate';
import { Dashboard } from './pages/Dashboard';
import { GamePage } from './pages/GamePage';
import { NotFound } from './pages/NotFound';
import { SignIn } from './pages/SignIn';
import { powerClash } from './games/power-clash';
import { dragonMaths } from './games/lord';
import { clanQuest } from './games/clans/game';
import { useSkipRuleSync } from './data/questionSkips';
import { useQuestionFeedbackSync } from './data/questionFeedback';
import { useLadderWatchSync } from './data/ladderWatchSync';
import { LadderCheer } from './maths/LadderCheer';
import { activitiesOn } from './activities/switch';
import { trainingOn } from './training/switch';
import { centuryOn } from './century/switch';
import { SubjectHome } from './literacy/SubjectHome';
import { literacyRoutes } from './literacy/WordGamePage';
import { GameGate } from './training/TrainFirst';
import { NonMathsGate } from './components/NonMathsGate';

// Every page but the home page, the games and sign-in loads when it is opened, so the home page downloads less (dashboard
// plan D7). Layout and the teacher area wait for them with a Loading line under their own header.
const WeekSnapshot = lazy(() => import('./teacher/week/WeekSnapshot'));
const ParentReport = lazy(() => import('./teacher/ParentReport'));
const FriendGamePage = lazy(() => import('./pages/FriendGamePage').then((m) => ({ default: m.FriendGamePage })));
const Activities = lazy(() => import('./activities/ActivitiesPage').then((m) => ({ default: m.Activities })));
const HowPoints = lazy(() => import('./pages/HowPoints').then((m) => ({ default: m.HowPoints })));
const Leaderboard = lazy(() => import('./pages/Leaderboard').then((m) => ({ default: m.Leaderboard })));
const Lobby = lazy(() => import('./pages/Lobby').then((m) => ({ default: m.Lobby })));
const AchievementHall = lazy(() => import('./achievements/AchievementHall').then((m) => ({ default: m.AchievementHall })));
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));
const StationPage = lazy(() => import('./games/classlive/StationPage').then((m) => ({ default: m.StationPage })));
const BadgeSignIn = lazy(() => import('./pages/BadgeSignIn').then((m) => ({ default: m.BadgeSignIn })));
const SpaceGamePage = lazy(() => import('./pages/SpaceGamePage').then((m) => ({ default: m.SpaceGamePage })));
const CardGamePage = lazy(() => import('./pages/CardGamePage').then((m) => ({ default: m.CardGamePage })));
const PowerGamePage = lazy(() => import('./pages/PowerGamePage').then((m) => ({ default: m.PowerGamePage })));
const ClassWarp = lazy(() => import('./pages/ClassWarp').then((m) => ({ default: m.ClassWarp })));
const ClassSetup = lazy(() => import('./pages/MyClasses').then((m) => ({ default: m.ClassSetup })));
const TeacherStudents = lazy(() => import('./teacher/Students').then((m) => ({ default: m.TeacherStudents })));
const StudentPage = lazy(() => import('./teacher/StudentPage').then((m) => ({ default: m.StudentPage })));
const BadgeSheet = lazy(() => import('./teacher/BadgeSheet').then((m) => ({ default: m.BadgeSheet })));
const AddPupils = lazy(() => import('./teacher/AddPupils').then((m) => ({ default: m.AddPupils })));
const HardestQuestions = lazy(() => import('./teacher/Hardest').then((m) => ({ default: m.HardestQuestions })));
const TeacherShowdown = lazy(() => import('./pages/TeacherShowdown').then((m) => ({ default: m.TeacherShowdown })));
const TeacherClassLive = lazy(() => import('./pages/TeacherClassLive').then((m) => ({ default: m.TeacherClassLive })));
const TeacherQuests = lazy(() => import('./quests/TeacherQuests').then((m) => ({ default: m.TeacherQuests })));
const LessonVideos = lazy(() => import('./teacher/LessonVideos'));
const TeacherSpelling = lazy(() => import('./teacher/spelling/Spelling'));
const SpellingPage = lazy(() => import('./spelling/SpellingPage'));
const Year78Taught = lazy(() => import('./teacher/Year78').then((m) => ({ default: m.Year78Taught })));
const ProgressMarkers = lazy(() => import('./markers/Markers').then((m) => ({ default: m.ProgressMarkers })));
const AssessmentPreview = lazy(() => import('./assessments/AssessmentPreview').then((m) => ({ default: m.AssessmentPreview })));
const AssessmentCodeBox = lazy(() => import('./assessments/CodeBox').then((m) => ({ default: m.AssessmentCodeBox })));
const PupilSitting = lazy(() => import('./assessments/PupilSitting').then((m) => ({ default: m.PupilSitting })));
const TeacherGames = lazy(() => import('./teacher/Games').then((m) => ({ default: m.TeacherGames })));
const AdminLadderTiming = lazy(() => import('./teacher/AdminLadderTiming').then((m) => ({ default: m.AdminLadderTiming })));
const AdminHealth = lazy(() => import('./teacher/AdminHealth').then((m) => ({ default: m.AdminHealth })));
const AdminFeedback = lazy(() => import('./teacher/AdminFeedback').then((m) => ({ default: m.AdminFeedback })));
const FactsCheckPage = lazy(() => import('./factscheck/FactsCheckPage').then((m) => ({ default: m.FactsCheckPage })));
const AdminTerms = lazy(() => import('./factscheck/AdminTerms').then((m) => ({ default: m.AdminTerms })));
const AdminLeavers = lazy(() => import('./teacher/AdminLeavers').then((m) => ({ default: m.AdminLeavers })));
const AdminYear = lazy(() => import('./teacher/AdminYear').then((m) => ({ default: m.AdminYear })));
const TeacherPulse = lazy(() => import('./teacher/pulse/Pulse').then((m) => ({ default: m.TeacherPulse })));
const Today = lazy(() => import('./teacher/Today').then((m) => ({ default: m.Today })));
const AdminClasses = lazy(() => import('./teacher/Admin').then((m) => ({ default: m.AdminClasses })));
const AdminXmas = lazy(() => import('./xmas/AdminXmas').then((m) => ({ default: m.AdminXmas })));
const AdminHolidays = lazy(() => import('./holidays/AdminHolidays').then((m) => ({ default: m.AdminHolidays })));
const AdminClassLive = lazy(() => import('./teacher/AdminClassLive').then((m) => ({ default: m.AdminClassLive })));
const AdminReleases = lazy(() => import('./releases/AdminReleases').then((m) => ({ default: m.AdminReleases })));
const AdminDefaults = lazy(() => import('./teacher/Admin').then((m) => ({ default: m.AdminDefaults })));
const AdminOverview = lazy(() => import('./teacher/Admin').then((m) => ({ default: m.AdminOverview })));
const AdminStudents = lazy(() => import('./teacher/Admin').then((m) => ({ default: m.AdminStudents })));
const AdminTeachers = lazy(() => import('./teacher/Admin').then((m) => ({ default: m.AdminTeachers })));
const TeacherAdmin = lazy(() => import('./teacher/TeacherShell').then((m) => ({ default: m.TeacherAdmin })));
const TeacherEntry = lazy(() => import('./teacher/TeacherShell').then((m) => ({ default: m.TeacherEntry })));
const TeacherMaths = lazy(() => import('./teacher/TeacherShell').then((m) => ({ default: m.TeacherMaths })));
const TeacherShell = lazy(() => import('./teacher/TeacherShell').then((m) => ({ default: m.TeacherShell })));
// Training has its own screens and styles, so it loads only when someone opens it.
const TrainingPage = lazy(() => import('./pages/TrainingPage'));
// Century Club (docs/plans/ladder-100/PLAN.md) loads only when someone opens it.
const CenturyPage = lazy(() => import('./century/Century'));
// The maths focus screen brings the whole maths ladder with it, so it loads only when a teacher opens it.
const SetFocus = lazy(() => import('./pages/SetFocus'));
// The skill map does too (it colours cells with the same maths the games use).
const SkillMap = lazy(() => import('./pages/SkillMap'));
const Progress = lazy(() => import('./teacher/progress/Progress'));
const FoundationalSkills = lazy(() => import('./teacher/foundational/FoundationalSkills'));
// So does the warm-up that finds a student's starting place.
const Placement = lazy(() => import('./pages/Placement'));
// The skipped-questions tables, on the teacher's Maths tab.
const QuestionSkipsPanel = lazy(() => import('./pages/TeacherQuestionSkips').then((m) => ({ default: m.QuestionSkipsPanel })));

const loading = <div className="loading" role="status">Loading…</div>;

/**
 * The teacher area (src/teacher/TeacherShell.tsx): the class is in the address, and every page shares one header. The old
 * addresses (/teacher, /classes, /focus?class=, /skills?class=) still work: they open the remembered class on the right tab.
 */
export function teacherRoutes() {
  return (
    <>
      <Route path="teacher" element={<TeacherEntry />} />
      <Route path="classes" element={<TeacherEntry section="setup" />} />
      <Route path="focus" element={<TeacherEntry section="maths" />} />
      <Route path="skills" element={<TeacherEntry section="maths/skills" />} />
      <Route path="teacher/spelling" element={<TeacherEntry section="spelling" />} />
      {showdownOn() && <Route path="teacher/showdown" element={<TeacherEntry section="showdown" />} />}
      {classliveOn() && <Route path="teacher/classlive" element={<TeacherEntry section="classlive" />} />}
      <Route path="teacher/admin" element={<TeacherShell />}>
        <Route element={<TeacherAdmin />}>
          <Route index element={<AdminOverview />} />
          <Route path="classes" element={<AdminClasses />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="teachers" element={<AdminTeachers />} />
          {/* Pulse is about the whole school, so a school admin finds it here (UI review); other teachers keep the class tab. */}
          <Route path="pulse" element={<Suspense fallback={loading}><TeacherPulse /></Suspense>} />
          <Route path="defaults" element={<AdminDefaults />} />
          {classliveOn() && <Route path="classlive" element={<AdminClassLive />} />}
          <Route path="quests" element={<><AdminXmas /><AdminHolidays /></>} />
          <Route path="releases" element={<AdminReleases />} />
          <Route path="terms" element={<AdminTerms />} />
          <Route path="year" element={<AdminYear />} />
          <Route path="leavers" element={<AdminLeavers />} />
          <Route path="feedback" element={<AdminFeedback />} />
          <Route path="timing" element={<AdminLadderTiming />} />
          <Route path="health" element={<AdminHealth />} />
        </Route>
      </Route>
      <Route path="teacher/:classId" element={<TeacherShell />}>
        <Route index element={<Today />} />
        <Route path="progress" element={<Suspense fallback={loading}><Progress /></Suspense>} />
        <Route path="week" element={<Suspense fallback={loading}><WeekSnapshot /></Suspense>} />
        <Route path="students" element={<TeacherStudents />} />
        <Route path="students/:studentId" element={<StudentPage />} />
        <Route path="report" element={<Suspense fallback={loading}><ParentReport /></Suspense>} />
        <Route path="report/:studentId" element={<Suspense fallback={loading}><ParentReport /></Suspense>} />
        <Route path="badges" element={<BadgeSheet />} />
        <Route path="add-pupils" element={<AddPupils />} />
        <Route path="maths" element={<TeacherMaths />}>
          <Route index element={<Suspense fallback={loading}><SetFocus /></Suspense>} />
          <Route path="skills" element={<Suspense fallback={loading}><SkillMap /></Suspense>} />
          <Route path="videos" element={<Suspense fallback={loading}><LessonVideos /></Suspense>} />
          <Route path="skips" element={<Suspense fallback={loading}><QuestionSkipsPanel /></Suspense>} />
          <Route path="hardest" element={<HardestQuestions />} />
          <Route path="foundational" element={<Suspense fallback={loading}><FoundationalSkills /></Suspense>} />
          <Route path="year78" element={<Suspense fallback={loading}><Year78Taught /></Suspense>} />
          <Route path="markers" element={<Suspense fallback={loading}><ProgressMarkers /></Suspense>} />
          <Route path="assessments" element={<Suspense fallback={loading}><AssessmentPreview /></Suspense>} />
          <Route path="facts-check" element={<Suspense fallback={loading}><FactsCheckPage /></Suspense>} />
        </Route>
        <Route path="spelling" element={<Suspense fallback={loading}><TeacherSpelling /></Suspense>} />
        <Route path="games" element={<TeacherGames />}>
          {/* A game's settings: a drawer over the table on a wide screen, its own page on a narrow one. */}
          <Route path=":gameId" element={null} />
        </Route>
        <Route path="quests" element={<TeacherQuests />} />
        <Route path="pulse" element={<Suspense fallback={loading}><TeacherPulse /></Suspense>} />
        {/* Class Showdown lives on the Class Live page (James, 24 Nov 2026: one page for both). */}
        {showdownOn() && <Route path="showdown" element={classliveOn() ? <Navigate to="../classlive?game=showdown" relative="path" replace /> : <Suspense fallback={loading}><TeacherShowdown /></Suspense>} />}
        {classliveOn() && <Route path="classlive" element={<Suspense fallback={loading}><TeacherClassLive /></Suspense>} />}
        <Route path="setup" element={<ClassSetup />} />
        <Route path="*" element={<Navigate to=".." relative="path" replace />} />
      </Route>
    </>
  );
}

/** All the pages. Links look like /#/chess so GitHub Pages needs no extra setup. */
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/badge/:code" element={<BadgeSignIn />} />
      {/* A Real-life Four Corners jail station iPad: nobody signs in, it types the code on the big screen. */}
      <Route path="/station" element={<Suspense fallback={null}><StationPage /></Suspense>} />
      <Route path="/station/:code" element={<Suspense fallback={null}><StationPage /></Suspense>} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<SubjectHome><Dashboard /></SubjectHome>} />
          {/* The word games (src/literacy/subject.ts says who sees them), and the old /literacy addresses. */}
          {literacyRoutes()}
          {/* Weekly spelling (docs/plans/spelling-tests/PLAN.md): the database only gives a student words once their class is open. */}
          <Route path="spelling" element={<Suspense fallback={loading}><SpellingPage /></Suspense>} />
          {GAMES.map((game) => (
            <Route key={game.id} path={game.id} element={<GamePage game={game} />} />
          ))}
          {/* Power Clash always has its address; its dashboard card is behind POWER_CLASH_ON (games/registry.ts). */}
          {!POWER_CLASH_ON && <Route path="power-clash" element={<GamePage game={powerClash} />} />}
          {!DRAGON_MATHS_ON && <Route path="dragon-maths" element={<GamePage game={dragonMaths} />} />}
          {!CLAN_QUEST_ON && <Route path="clan-quest" element={<GamePage game={clanQuest} />} />}
          {/* Smash Quest: teachers only until its code switch is on (docs/BONKERS-PLAN.md, stage B.5). */}
          {!bonkersOn() && <Route path="bonkers" element={<BonkersTeacherGate />} />}
          {/* Starting or joining a classmate game waits for Training too (Training before games); games already going don't. */}
          <Route
            path="lobby"
            element={
              // Wormholes asks literacy too and the board games ask nothing, so a literacy student needn't do the maths warm-up first.
              <GameGate bothSubjects whileClosed={<Suspense fallback={null}><AssessmentCodeBox /></Suspense>}>
                <Lobby />
              </GameGate>
            }
          />
          {/* Chess and checkers, 101 and Power Clash with classmates are non-maths games: closed while the class has them off. */}
          <Route path="play/:id" element={<NonMathsGate><FriendGamePage /></NonMathsGate>} />
          <Route path="space-game/:id" element={<SpaceGamePage />} />
          <Route path="card-game/:id" element={<NonMathsGate><CardGamePage /></NonMathsGate>} />
          <Route path="power-game/:id" element={<NonMathsGate><PowerGamePage /></NonMathsGate>} />
          {/* A maths assessment, joined with its code in the Lobby (docs/ASSESSMENTS-PLAN.md). Never behind Training first. */}
          <Route path="assessment/:sitting" element={<Suspense fallback={<div className="loading" role="status">Loading…</div>}><PupilSitting /></Suspense>} />
          <Route path="leaderboard" element={<Leaderboard />} />
          {activitiesOn() && <Route path="activities" element={<Activities />} />}
          {/* Basic facts training: no address at all until it is switched on (training/switch.ts). */}
          {trainingOn() && (
            <Route
              path="training"
              element={
                <Suspense fallback={<div className="loading" role="status">Loading…</div>}>
                  <TrainingPage />
                </Suspense>
              }
            />
          )}
          {/* Century Club: 100 ladder questions a day. No address until its code switch is on (century/switch.ts). */}
          {centuryOn() && (
            <Route
              path="century"
              element={
                <Suspense fallback={<div className="loading" role="status">Loading…</div>}>
                  <CenturyPage />
                </Suspense>
              }
            />
          )}
          <Route path="points" element={<HowPoints />} />
          {teacherRoutes()}
          <Route path="warp" element={<ClassWarp />} />
          <Route
            path="placement"
            element={
              <Suspense fallback={<div className="loading" role="status">Loading…</div>}>
                <Placement />
              </Suspense>
            }
          />
          <Route path="profile" element={<Profile />} />
          <Route path="achievements" element={<AchievementHall />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}

/** Hands the class's "Skip button" switch to the question box (src/data/questionSkips.ts), and the pupil's ladder to the ladder pop-ups. */
function SkipRuleSync() {
  useSkipRuleSync();
  useQuestionFeedbackSync();
  useLadderWatchSync();
  return <LadderCheer />;
}

/** Everything past sign-in. src/Root.tsx loads this file (and so the whole game list) only when it is needed. */
export function SignedIn() {
  return (
    <>
      <SkipRuleSync />
      <AppRoutes />
    </>
  );
}
