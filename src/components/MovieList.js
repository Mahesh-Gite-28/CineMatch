export default function MovieList({ title, movies, onSelect }) {
  return <section className="shelf"><h2>{title}</h2><div className="grid">
    {movies.map(movie => {
      const name = movie.title || movie.name;
      const type = movie.media_type || (movie.title ? "movie" : "tv");
      return <button className="poster-card" key={type + movie.id} onClick={() => onSelect(movie)} aria-label={`View details for ${name}`}>
        {movie.poster_path ? <img loading="lazy" src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`} alt="" /> : <div className="missing">Poster unavailable</div>}
        <strong>{name}</strong><small>{(movie.release_date || movie.first_air_date || "").slice(0, 4)}</small>
      </button>;
    })}
  </div></section>;
}
