/** Developer tools (level editor, art sheet, inspector) are only reachable with ?dev in the URL. */
export const DEV = typeof location !== 'undefined' && new URLSearchParams(location.search).has('dev');
