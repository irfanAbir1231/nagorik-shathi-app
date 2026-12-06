import { cache } from 'react';
import { getFullSession } from './session';

/**
 * `getFullSession` for website pages and layouts: the same function, but run once
 * per request. A single page load asks for the session from the root layout, the
 * section layout and the page itself; uncached, that is three rounds of three
 * database queries each. API routes keep using `getFullSession` directly.
 */
export const getFullSessionOnce = cache(getFullSession);
