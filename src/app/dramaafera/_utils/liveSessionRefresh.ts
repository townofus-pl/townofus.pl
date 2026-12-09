const REFRESH_INTERVAL_MS = 15_000;
const warsawClock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Warsaw',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
});

export function isLiveSessionRefreshTime(now: Date) {
    const parts = warsawClock.formatToParts(now);
    const weekday = parts.find(part => part.type === 'weekday')?.value;
    const hour = Number(parts.find(part => part.type === 'hour')?.value);
    const minute = Number(parts.find(part => part.type === 'minute')?.value);
    const minutes = hour * 60 + minute;
    return weekday === 'Wed' && minutes >= 17 * 60 + 50 && minutes < 22 * 60 + 30;
}

export function startLiveSessionRefresh(refresh: () => Promise<void>) {
    let stopped = false;
    let inFlight = false;
    let timeout: ReturnType<typeof setTimeout>;

    const schedule = () => {
        if (!stopped && !document.hidden) timeout = setTimeout(check, REFRESH_INTERVAL_MS);
    };
    const check = async () => {
        clearTimeout(timeout);
        if (stopped || document.hidden || inFlight) return;
        inFlight = true;
        try {
            if (isLiveSessionRefreshTime(new Date())) await refresh();
        } finally {
            inFlight = false;
            schedule();
        }
    };
    const onVisibilityChange = () => {
        if (document.hidden) clearTimeout(timeout);
        else void check();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    schedule();
    return () => {
        stopped = true;
        clearTimeout(timeout);
        document.removeEventListener('visibilitychange', onVisibilityChange);
    };
}
