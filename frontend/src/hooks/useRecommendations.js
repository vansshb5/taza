import { useEffect, useState } from "react";
import { getRecommendations } from "../api/recommendations";
import { getApiErrorMessage } from "../api/client";

export function useRecommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getRecommendations()
      .then((data) => active && setRecommendations(data))
      .catch((err) => active && setError(getApiErrorMessage(err, "Could not load recommendations.")))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return { recommendations, loading, error };
}
