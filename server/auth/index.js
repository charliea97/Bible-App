const router = require("express").Router();
const {
    models: { User }
} = require("../database");
module.exports = router;

//login
router.post("/login", async (req, res, next) => {
    try {
        res.send({ token: await User.authenticate(req.body) });
    } catch (error) {
        next(error);
    }
});

// signup
router.post("/signup", async (req, res, next) => {
    try {
        const user = await User.create(req.body);
        res.send({ token: await user.generate_token() });
    } catch (error) {
        if (error.name === "Sequelize Unique Constraint Error") {
            res.status(401).send("User already exists");
        } else {
            next(error);
        }
    }
});

// GET current user
router.get("/me", async (req, res, next) => {
    try {
        res.send(await User.find_by_token(req.headers.authorization));
    } catch (error) {
        next(error);
    }
})