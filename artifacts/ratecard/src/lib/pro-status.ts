export function isProUser(): boolean {
  try {
    const raw = localStorage.getItem("rc_pro");
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data.active) return false;
    if (data.expiry && Date.now() > data.expiry) {
      localStorage.removeItem("rc_pro");
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function clearPro(): void {
  localStorage.removeItem("rc_pro");
}
