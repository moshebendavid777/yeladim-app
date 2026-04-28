export const getActivityImageUrls = activity => {
  const candidates = [
    activity?.file_urls,
    activity?.media_urls,
    activity?.image_urls,
    activity?.photos,
    activity?.images,
  ];

  const urls = candidates
    .flatMap(value => {
      if (!value) {
        return [];
      }
      if (Array.isArray(value)) {
        return value;
      }
      if (typeof value === 'string') {
        return value.split(',').map(item => item.trim());
      }
      return [];
    })
    .map(item => {
      if (typeof item === 'string') {
        return item;
      }
      return item?.url || item?.file_url || item?.media_url || item?.uri;
    })
    .filter(Boolean);

  const fallbackUrl = activity?.file_url || activity?.media_url;
  const fallbackType = activity?.media_type || '';
  if (
    fallbackUrl &&
    !urls.includes(fallbackUrl) &&
    (!fallbackType || fallbackType === 'image')
  ) {
    urls.unshift(fallbackUrl);
  }

  return urls;
};
