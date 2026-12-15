import { useState } from "react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../utils/firebase";
import { BACKGROUND_IMG } from "../utils/constants";
import { Brand } from "./Head";

const messages = {
  "auth/popup-blocked": "Allow pop-ups for this site, then try again.",
  "auth/popup-closed-by-user": "Google sign-in closed. You can try again.",
  "auth/unauthorized-domain": "This domain needs to be authorized in Firebase Authentication.",
  "auth/operation-not-allowed": "Google sign-in needs to be enabled in Firebase Authentication."
};

export default function Login() {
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
    <header className="mast"><Brand /></header>
    <section className="ticket">
      <div className="ticket-art" style={{ backgroundImage: `linear-gradient(10deg, #100d11 2%, #160f1880 58%, #140c1938), url("${BACKGROUND_IMG}")` }}>
        <div className="film-edge" aria-hidden="true" />
        <h1>Find your<br />next <em>film.</em></h1>
      </div>
      <div className="ticket-stub">
        <div className="ticket-mark" aria-hidden="true">✦</div>
        <h2>Welcome in.</h2>
        <p>Sign in to explore movies, TV shows, and picks for your mood.</p>
        <button className="google" onClick={signIn} disabled={pending}><span aria-hidden="true">G</span>{pending ? "Connecting…" : "Continue with Google"}</button>
        {error && <p role="alert">{error}</p>}
        <div className="barcode" aria-hidden="true" />
      </div>
    </section>
  </main>;
}
