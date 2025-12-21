// Utility to check if a session cookie exists (for login status)

export function hasSessionCookie(cookieName: string = 'auth-session'): boolean {
  console.log('Checking for cookie: ', cookieName);
  if (typeof document === 'undefined') return false;
  console.log('Cookies ', document.cookie);
  return document.cookie.split(';').some((cookie) => cookie.trim().startsWith(cookieName + '='));
}

// Optionally, you could check with a backend endpoint for session validation
export async function checkSessionApi(): Promise<boolean> {
  try {
    const res = await fetch('http://localhost:8080/api/session', { credentials: 'include' });
    if (!res.ok) return false;
    const data = await res.json();
    return !!data.loggedIn;
  } catch {
    return false;
  }
}
