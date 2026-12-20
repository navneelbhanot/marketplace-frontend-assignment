// Session persistence. The brief asks for the JWT in localStorage; access is
// wrapped so a blocked or corrupted store degrades to "logged out", not a crash.
const TOKEN_KEY = 'token';
const USER_KEY = 'user';

const safe = (fn, fallback = null) => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const getToken = () => safe(() => localStorage.getItem(TOKEN_KEY));
export const getStoredUser = () => safe(() => JSON.parse(localStorage.getItem(USER_KEY)));

export const saveSession = (token, user) =>
  safe(() => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  });

export const saveUser = (user) => safe(() => localStorage.setItem(USER_KEY, JSON.stringify(user)));

export const clearSession = () =>
  safe(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  });
