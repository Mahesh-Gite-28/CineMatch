// The development server uses the same handlers as Vercel.
const express = require("express");
const tmdb = require("../api/tmdb");
const recommendations = require("../api/recommendations");

module.exports = function setupProxy(app) {
  app.get("/api/tmdb", tmdb);
  app.post("/api/recommendations", express.json({ limit: "8kb" }), recommendations);
};
