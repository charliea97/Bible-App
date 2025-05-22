const router = require("express").Router();
module.exports = router;

router.use("/user", require("./user"));

// middleware
router.use((req, res, next) => {
    const error = new Error("API Error: Not Found");
    error.status = 404;
    next(error);
});