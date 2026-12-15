import { useState } from "react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../utils/firebase";
import { Brand } from "./Head";

const messages = {
  "auth/popup-blocked": "Allow pop-ups for this site, then try again.",
  "auth/popup-closed-by-user": "Google sign-in closed. You can try again.",
  "auth/unauthorized-domain": "This domain needs to be authorized in Firebase Authentication.",
  "auth/operation-not-allowed": "Google sign-in needs to be enabled in Firebase Authentication."
};

export default function Login({ checkingSession = false }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signIn() {
    setPending(true);
    setError("");
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      setError(messages[err.code] || "Couldn’t connect to Google. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return <main className="landing">
    <img className="landing-wall" src="/assets/movie-wall.jpg" alt="" fetchPriority="high" />
    <header className="mast"><Brand /></header>
    <section className="landing-content">
      <h1>Find your next<br />favorite film.</h1>
      <p>Explore movies and TV shows, or find a pick for your mood.</p>
      <button className="google" onClick={signIn} disabled={pending || checkingSession}>
        {checkingSession ? "Checking sign-in…" : pending ? "Connecting…" : "Continue with Google"}<span aria-hidden="true">›</span>
      </button>
      {error && <p className="login-error" role="alert">{error}</p>}
    </section>
  </main>;
}
