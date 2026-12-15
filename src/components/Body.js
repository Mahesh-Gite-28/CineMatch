import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../utils/firebase";
import { addUser, removeUser } from "../utils/userSlice";
import Login from "./Login";
import Browse from "./Browse";

export default function Body() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.user);
  const [ready, setReady] = useState(false);

  useEffect(() => onAuthStateChanged(auth, account => {
    if (account) {
      const { uid, email, displayName, photoURL } = account;
      dispatch(addUser({ uid, email, displayName, photoURL }));
    } else {
      dispatch(removeUser());
    }
    setReady(true);
  }), [dispatch]);

  if (!ready) return <main className="status" role="status">Opening Netflix GPT…</main>;
  return <BrowserRouter><Routes>
    <Route path="/" element={user ? <Navigate replace to="/browse" /> : <Login />} />
    <Route path="/browse" element={user ? <Browse /> : <Navigate replace to="/" />} />
    <Route path="*" element={<Navigate replace to="/" />} />
  </Routes></BrowserRouter>;
}
