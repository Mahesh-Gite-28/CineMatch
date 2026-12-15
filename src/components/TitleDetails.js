import { useEffect, useRef } from "react";
import Trailer from "./Trailer";

export default function TitleDetails({ movie, onClose }) {
  const dialogRef = useRef(null);
  const name = movie.title || movie.name;
  const type = movie.media_type || (movie.title ? "movie" : "tv");
  const year = (movie.release_date || movie.first_air_date || "").slice(0, 4);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return <dialog ref={dialogRef} className="title-details" aria-labelledby="details-title"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <header>
      <small>{type === "movie" ? "Movie" : "TV show"}{year && " · " + year}</small>
      <button autoFocus onClick={onClose}>Close</button>
    </header>
    <h2 id="details-title">{name}</h2>
    <p>{movie.overview || "A synopsis is unavailable for this title."}</p>
    <Trailer title={name} path={type + "/" + movie.id} />
  </dialog>;
}
