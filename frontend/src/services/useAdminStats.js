import { useEffect } from 'react';
import { useApi } from './useApi';
import { ADMIN_CHANGED } from './listings';

export function useAdminStats() {
  const res = useApi('/admin/stats');
  useEffect(() => {
    window.addEventListener(ADMIN_CHANGED, res.reload);
    return () => window.removeEventListener(ADMIN_CHANGED, res.reload);
  }, [res.reload]);
  return res;
}
