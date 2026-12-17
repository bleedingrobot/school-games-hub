/** The credit line Kickoff's licences ask for (full list: public/boostball/CREDITS.md). */
export function CreditsLine() {
  return (
    <p className="bb-credits">
      Boost Ball is built on <a href="https://patch.gg/games/blendi/kickoff/source" target="_blank" rel="noreferrer">KICKOFF</a> by
      blendi (MIT licence, © 2026 Patch). Cars by Nirvana Studio, pr1me_3d and Pontene (CC BY 4.0). Music “Elevate” by Fupi (CC0).{' '}
      <a href={`${import.meta.env.BASE_URL}boostball/CREDITS.md`} target="_blank" rel="noreferrer">All credits</a>
    </p>
  );
}
