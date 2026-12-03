import { describe, expect, it } from 'vitest';
import { readSignInError } from './signInErrors';

const BASE = 'https://bleedingrobot.github.io/school-games-hub/';

describe('readSignInError', () => {
  it('ignores normal addresses, and explains a non-school account or a leaver’s request still waiting', () => {
    expect(readSignInError(`${BASE}#/lobby`)).toBeNull();
    expect(readSignInError(`${BASE}?code=abc#/`)).toBeNull();

    const result = readSignInError(
      `${BASE}?error=access_denied&error_code=hook_error&error_description=Please+sign+in+with+your+school+Google+account.#/`,
    );
    expect(result?.message).toMatch(/isn't a Douglas Park school account/);
    expect(result?.cleanHref).toBe(`${BASE}#/sign-in`);

    const waiting = `${BASE}?error=access_denied&error_description=Your+request+to+keep+your+account+is+still+waiting+for+the+school+to+approve+it.`;
    expect(readSignInError(waiting)?.message).toBe('Your request to keep your account is still waiting for the school to approve it.');
  });
});
