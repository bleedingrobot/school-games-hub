/**
 * Is Century Club on in the hub (docs/plans/ladder-100/PLAN.md)? While it is false there is no Century Club link, banner or
 * page. To try it on your own computer without changing this file, put VITE_CENTURY_ON=true in .env.local.
 */
const CENTURY_ON = false;

export const centuryOn = (): boolean => CENTURY_ON || import.meta.env.VITE_CENTURY_ON === 'true';
