const jwt = require("jsonwebtoken");
const SECRET_KEY = "supersecret";

const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send("server on 🚀");
});

app.listen(3000, () => {
  console.log("server runs in port 3000");
});
