import {useCallback, useEffect, useState} from 'react';
import {Alert} from 'react-native';
import {getActivities} from '../services/api';

const normalizeResponse = response => ({
  items: response?.items || response?.activities || [],
  hasMore:
    response?.has_more ??
    response?.pagination?.has_more ??
    Boolean((response?.items || response?.activities || []).length),
});

export const usePaginatedActivities = kidId => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPage = useCallback(
    async ({nextPage = 1, append = false, silent = false} = {}) => {
      if (!kidId) {
        return;
      }

      if (!silent) {
        append ? setLoadingMore(true) : setLoading(true);
      }

      try {
        const response = await getActivities({kidId, page: nextPage});
        const normalized = normalizeResponse(response);
        setPage(nextPage);
        setHasMore(normalized.hasMore);
        setItems(current =>
          append ? [...current, ...normalized.items] : normalized.items,
        );
      } catch (error) {
        Alert.alert('Could not load activities', error.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [kidId],
  );

  useEffect(() => {
    setItems([]);
    setPage(1);
    setHasMore(true);
    setLoading(true);
    fetchPage({nextPage: 1});
  }, [fetchPage]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    fetchPage({nextPage: 1, silent: true});
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (!hasMore || loadingMore || loading) {
      return;
    }
    fetchPage({nextPage: page + 1, append: true});
  }, [fetchPage, hasMore, loading, loadingMore, page]);

  const prependItem = useCallback(item => {
    setItems(current => [item, ...current]);
  }, []);

  return {
    activities: items,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    refresh,
    loadMore,
    prependItem,
  };
};
