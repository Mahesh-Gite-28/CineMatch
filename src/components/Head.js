import { signOut } from "firebase/auth";
import { useState } from "react";
import { auth } from "../utils/firebase";

export function Brand() {
  return <span className="brand">NETFLIX<span>GPT</span></span>;
}

export default function Head({ search, setSearch }) {
  const [error, setError] = useState("");
  return <header className="mast">
    <Brand />
    <nav aria-label="Main navigation">
      <button aria-pressed={!search} onClick={() => setSearch(false)}>Browse</button>
      <button aria-pressed={search} onClick={() => setSearch(true)}>GPT Search</button>
      <button className="logout" onClick={() => signOut(auth).catch(() => setError("Sign-out failed. Please retry."))}>Sign out</button>
    </nav>
    {error && <span role="alert">{error}</span>}
  </header>;
}
