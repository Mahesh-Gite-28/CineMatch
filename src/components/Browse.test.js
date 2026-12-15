import { fireEvent, render, screen, within } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { signInWithPopup } from "firebase/auth";
import movies from "../utils/moviesSlice";
import Browse from "./Browse";
import Login from "./Login";

jest.mock("../utils/firebase", () => ({ auth: { currentUser: { getIdToken: async () => "test-id-token" } } }));
jest.mock("firebase/auth", () => ({ GoogleAuthProvider: jest.fn(), signInWithPopup: jest.fn(), signOut: jest.fn() }));

test("a closed Google popup allows another attempt", async () => {
  signInWithPopup.mockRejectedValueOnce({ code: "auth/popup-closed-by-user" });
  render(<Login />);
  expect(screen.queryByRole("textbox")).toBeNull();
  const button = screen.getByRole("button", { name: "Continue with Google" });
  fireEvent.click(button);
  expect(await screen.findByRole("alert")).toHaveTextContent("You can try again");
  expect(button).toBeEnabled();
});

test("trending movies recover after a TMDB failure and TV uses its own collection", async () => {
  const originalFetch = global.fetch;
  const success = results => ({ ok: true, json: async () => ({ results }) });
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ status: 401, ok: false })
    .mockResolvedValueOnce(success([{ id: 1, title: "Example movie" }]))
    .mockResolvedValueOnce(success([]));
  try {
    render(<Provider store={configureStore({ reducer: { movies } })}><Browse /></Provider>);
    const alert = await screen.findByRole("alert");
    fireEvent.click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Example movie" })).toBeVisible();
    expect(global.fetch.mock.calls[0][0].searchParams.get("path")).toBe("trending/movie/week");
    fireEvent.click(screen.getByRole("button", { name: "Television" }));
    expect(await screen.findByText("No titles in this collection today.")).toBeVisible();
    expect(global.fetch.mock.calls[2][0].searchParams.get("path")).toBe("tv/popular");
  } finally {
    global.fetch = originalFetch;
  }
});

test("search result details open in place and closing preserves the search", async () => {
  const originalFetch = global.fetch;
  // jsdom lacks the native dialog methods used by browsers.
  const dialog = Object.getPrototypeOf(document.createElement("dialog"));
  const showModal = jest.fn(function () { this.setAttribute("open", ""); });
  Object.defineProperties(dialog, {
    showModal: { configurable: true, value: showModal },
    close: { configurable: true, value() { this.removeAttribute("open"); } }
  });
  const movie = { id: 21, name: "Example series", media_type: "tv", overview: "A mystery unfolds." };
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ names: ["Example series"] }) })
    .mockResolvedValue({ ok: true, json: async () => ({ results: [movie] }) });
  try {
    const store = configureStore({ reducer: { movies }, preloadedState: { movies: { "trending/movie/week": [] } } });
    render(<Provider store={store}><Browse /></Provider>);
    fireEvent.click(screen.getByRole("button", { name: "GPT Search" }));
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Example" } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    const loading = screen.getByRole("status", { name: "Searching for movies and TV shows" });
    expect(loading).toBeVisible();
    const card = await screen.findByRole("button", { name: "View details for Example series" });
    expect(loading).not.toBeInTheDocument();
    fireEvent.click(card);
    const details = screen.getByRole("dialog", { name: "Example series" });
    expect(within(details).getByText(movie.overview)).toBeVisible();
    fireEvent.click(within(details).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(card).toBeVisible();
    expect(input).toHaveValue("Example");
  } finally {
    delete dialog.showModal;
    delete dialog.close;
    global.fetch = originalFetch;
  }
});
