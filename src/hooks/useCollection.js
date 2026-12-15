import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getResults } from "../utils/tmdb";
import { saveCollection } from "../utils/moviesSlice";

export default function useCollection(path) {
  const titles = useSelector(state => state.movies[path]);
  const dispatch = useDispatch();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (titles) return;
    const controller = new AbortController();
    setError("");
    getResults(path, { signal: controller.signal })
      .then(results => {
        if (!controller.signal.aborted) dispatch(saveCollection({ path, titles: results }));
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [path, titles, dispatch, attempt]);

  return { titles, error, retry: () => setAttempt(n => n + 1) };
}
