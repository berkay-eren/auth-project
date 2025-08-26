const jwt = require("jsonwebtoken");
const SECRET_KEY = "benim_cok_gizli_anahtarim_12345";

const express = require("express");
const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("server on 🚀");
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if(!email || !password) {
      return res.status(400).json({message: "Email and password are required."});
  }

  const accessToken = jwt.sign({email}, SECRET_KEY, {expiresIn: "30min"});
  return res.json({accessToken});

});

app.get("/guarded", (req,res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if(!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if(err) return res.sendStatus(403);
    
    res.json({ message: `Welcome ${decoded.email}, you are authorized.` });
  });
});


app.listen(3000, () => {
  console.log("server runs in port 3000");
});
