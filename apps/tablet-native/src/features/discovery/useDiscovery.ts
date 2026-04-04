import { useCallback, useEffect, useState } from "react";
import { discoverAgents, type DiscoveredAgent } from "../../lib/api";

export function useDiscovery() {
  const [agents, setAgents] = useState<DiscoveredAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setAgents(await discoverAgents());
    } catch (error) {
      setError(error instanceof Error ? error.message : "发现设备失败");
      setAgents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    agents,
    loading,
    error,
    refresh
  };
}
