import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../services/api.js";

// Loads data when a page opens and tracks loading and error states.
// It runs again whenever a value in `deps` changes.
// Usage: const { data, loading, error, reload } = useApi(() => listingsApi.mine(), []);
export function useApi(fetcher, deps) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await fetcher());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}
