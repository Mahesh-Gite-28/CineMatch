import { useState } from "react";
import useCollection from "../hooks/useCollection";
import TitleDetails from "./TitleDetails";
import Trailer from "./Trailer";
import Head from "./Head";
import MovieList from "./MovieList";
import GptSearch from "./GptSearch";

const collections = {
  Movies: {
    Trending: "trending/movie/week", "Now playing": "movie/now_playing",
    Popular: "movie/popular", "Top rated": "movie/top_rated", Upcoming: "movie/upcoming"
  },
  Television: {
    Popular: "tv/popular", "Top rated": "tv/top_rated", "Airing today": "tv/airing_today", "On the air": "tv/on_the_air"
  }
};

function Collection({ path, label, onSelect }) {
  const { titles, error, retry } = useCollection(path);
  if (error) return <section className="status" role="alert"><p>{error}</p><button onClick={retry}>Try again</button></section>;
  if (!titles) return <p className="status" role="status">Loading titles…</p>;
  if (!titles.length) return <p className="status">No titles in this collection today.</p>;
  const feature = titles.find(item => item.backdrop_path) || titles[0];
  return <>
    <section className="feature" style={feature.backdrop_path ? { backgroundImage: `linear-gradient(0deg, #101010, transparent 38%), linear-gradient(90deg, #080808e8, #08080845 72%), url(https://image.tmdb.org/t/p/w1280${feature.backdrop_path})` } : undefined}>
      <div><small>{label} spotlight</small><h1>{feature.title || feature.name}</h1><p>{feature.overview}</p>
      <button className="feature-link" onClick={() => onSelect(feature)}>View details</button>
      <Trailer title={feature.title || feature.name} path={`${feature.title ? "movie" : "tv"}/${feature.id}`} /></div>
    </section>
    <MovieList title={label} movies={titles} onSelect={onSelect} />
  </>;
}

export default function Browse() {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState(false);
  const [type, setType] = useState("Movies");
  const [label, setLabel] = useState("Trending");
  function changeType(next) {
    setType(next);
    setLabel(Object.keys(collections[next])[0]);
  }
  return <><Head search={search} setSearch={setSearch} />
    {search ? <GptSearch onSelect={setSelected} /> : <main className="catalog browse">
      <div className="filters"><div>{Object.keys(collections).map(name =>
        <button key={name} aria-pressed={type === name} onClick={() => changeType(name)}>{name}</button>)}</div>
        <select aria-label="Collection" value={label} onChange={event => setLabel(event.target.value)}>
          {Object.keys(collections[type]).map(name => <option key={name}>{name}</option>)}
        </select>
      </div>
      <Collection key={collections[type][label]} path={collections[type][label]} label={label} onSelect={setSelected} />
    </main>}
    {selected && <TitleDetails movie={selected} onClose={() => setSelected(null)} />}
  </>;
}
