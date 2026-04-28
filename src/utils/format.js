export const formatTime = value => {
  if (!value) {
    return '';
  }

  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
};

export const formatDayTime = value => {
  if (!value) {
    return '';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
};

export const formatDateDivider = value => {
  if (!value) {
    return '';
  }

  const parts = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).formatToParts(new Date(value));

  const get = type => parts.find(part => part.type === type)?.value || '';

  return `${get('weekday')}, ${get('day')} ${get('month')} ${get('year')}`;
};

export const formatCalendarDate = value => {
  if (!value) {
    return '';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
};

export const getMediaType = mediaUrl => {
  if (!mediaUrl) {
    return null;
  }

  const normalized = mediaUrl.toLowerCase();
  if (/\.(mp4|mov|m4v|avi|webm)$/.test(normalized)) {
    return 'video';
  }

  return 'image';
};
