/**
 * Khan Academy's credit, in the words they ask for (docs/plans/khan-lessons/PLAN.md). Their rules need it shown before anyone
 * signs in, so it is on the sign-in page as well as the teacher's Videos page. Kept in its own small file, away from the video list, so the sign-in
 * page doesn't download the maths ladder.
 */
export function KhanNote({ className }: { className?: string }) {
  return (
    <p className={className}>
      Some maths lessons here are videos by Khan Academy, who don’t run or endorse this site. Note: All Khan Academy content is available for free at{' '}
      <a href="https://www.khanacademy.org" target="_blank" rel="noopener noreferrer">
        www.khanacademy.org
      </a>
      .
    </p>
  );
}
