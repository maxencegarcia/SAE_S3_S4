function isValidDate(date) {
    return typeof date === 'string' && !Number.isNaN(new Date(date).getTime());
}

function pad(value) {
    return String(value).padStart(2, '0');
}

export function formatDay(date) {
    if (!isValidDate(date))
        return null;

    return pad(new Date(date).getDate());
}

export function formatMonth(date) {
    if (!isValidDate(date))
        return null;

    return pad(new Date(date).getMonth() + 1);
}

export function formatYear(date) {
    if (!isValidDate(date))
        return null;

    return String(new Date(date).getFullYear());
}

export function formatDate(date) {
    if (!isValidDate(date))
        return null;

    return `${formatDay(date)}/${formatMonth(date)}/${formatYear(date)}`;
}

export function formatTime(date) {
    if (!isValidDate(date))
        return null;

    const d = new Date(date);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDateTime(date) {
    if (!isValidDate(date))
        return null;

    return `${formatDate(date)} ${formatTime(date)}`;
}

export function isIsoDate(value) {
    const date = new Date(value);
    return !Number.isNaN(date.getTime()) && date.toISOString() === value;
}

export function toDateTimeInput(date) {
    const d = new Date(date);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}