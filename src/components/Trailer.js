import { useEffect, useState } from "react";
import { getResults } from "../utils/tmdb";

export default function Trailer({ path, title }) {
  const [open, setOpen] = useState(false);
  const [video, setVideo] = useState(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    getResults(path + "/videos", { signal: controller.signal }).then(results => {
      if (controller.signal.aborted) return;
      const trailer = results.find(item => item.site === "YouTube" && item.type === "Trailer");
      if (trailer) setVideo(trailer.key);
      else setMessage("No trailer available.");
    }).catch(err => {
      if (!controller.signal.aborted) setMessage(err.message);
    });
    return () => controller.abort();
  }, [open, path]);

  return <>
    <button className="feature-link" aria-expanded={open} onClick={() => { setOpen(!open); setMessage(""); }}>{open ? "Close trailer" : "Watch trailer"}</button>
    {open && (video ? <iframe className="trailer" title={title + " trailer"} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video)}`} allowFullScreen /> : <p role="status">{message || "Loading trailer…"}</p>)}
  </>;
}
