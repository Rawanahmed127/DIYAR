import { useCallback, useEffect, useState } from "react";
import { get } from "./api";

// بيجيب بيانات GET ويرجّع { data, loading, error, reload }
// الـ params لازم تكون object ثابت أو تتحوّل لـ useMemo عشان ما يعيدش الطلب كل render
export function useApi(path, params, { skip = false } = {}) {
  const key = JSON.stringify([path, params]);
  const [state, setState] = useState({ data: null, loading: !skip, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (skip || !path) return;
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    get(path, params)
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((error) => alive && setState({ data: null, loading: false, error }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, skip, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
