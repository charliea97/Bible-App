const router = require("express").Router();
const axios = require("axios");
module.exports = router;

// GET a single verse
router.get('/', async (req, res) => {
    try {
        const url = `https://bible-api.com/data/web/random`;
        const response = await axios.get(url);
        res.send(response.data);
    } catch (error) {
        console.log("Server Error");
    }
});