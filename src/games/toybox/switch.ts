/**
 * Is Toybox Crew in the hub at all? On for pupils since it merged (22 Dec 2026 NZ). `VITE_BITE_ON=true` in .env.local
 * shows it on your own computer. Even when on, the card hides until the teacher's switch is on for the class (it starts on).
 */
const BITE_ON = true;

export const toyboxOn = (): boolean => BITE_ON || import.meta.env.VITE_BITE_ON === 'true';
