import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";

// Fetches a Google-Sheets-backed entity list and exposes create/update/remove
// that optimistically refresh the list after each write.
export function useEntity(entity) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await api.list(entity));
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [entity]);

  useEffect(() => {
    reload();
  }, [reload]);

  const create = useCallback(async (data) => { await api.create(entity, data); await reload(); }, [entity, reload]);
  const update = useCallback(async (id, data) => { await api.update(entity, id, data); await reload(); }, [entity, reload]);
  const remove = useCallback(async (id) => { await api.remove(entity, id); await reload(); }, [entity, reload]);

  return { rows, loading, error, reload, create, update, remove };
}
