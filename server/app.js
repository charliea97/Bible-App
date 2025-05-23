const path = require("path");
const cors = require("cors");
const express = require("express");
const app = express();
module.exports = app;

// middleware
app.use(express.json());
app.use(cors());

// api
app.use("/auth", require("./auth"));
app.use("/bible", require("./bible"));
app.use("/user", require("./user"));

app.use(express.static(path.join(__dirname, "public"), {
    setHeaders: (res, filePath) => {
        if (filePath.endsWith(".css")) {
            res.set("Content-Type", "text/css");
        }
    }
}));

app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/", async (req, res) => res.sendFile(path.join(__dirname, "..", "public/index.html")));