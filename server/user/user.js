const router = require("express").Router();
const {
    models: { User }
} = require("../database");
module.exports = router;

// GET single user by ID
router.get("/:id", async (req, res, next) => {
    try {
        const user = await User.findOne({
            where: {
                id: req.params.id
            },
            attributes: ["id", "name", "photo", "favorites"]
        });
        res.send(user);
    } catch(error) {
        next(error);
    }
});

// PUT(edit single user)
router.put("/:id", async (req, res, next) => {
    try {
        const user = await User.findOne({
            where: {
                id: req.params.id
            }
        });
        await user.update(req.body);
        res.send(user);
    } catch(error) {
        next(error);
    }
});

// ADD verse to your favorites list inside of the profile page
router.put("/:id/add", async (req, res, next) => {
    try {
        const { verse } = req.body;
        const formattedVerse = `${verse.random_verse.book} ${verse.random_verse.chapter}:${verse.random_verse.verse} - ${verse.random_verse.text}`;

        const user = await User.findOne({
            where: {
                id: req.params.id
            }
        });

        if (!user) {
            return res.status(404).send("User not found");
        }

        if (user.favorites.includes(formattedVerse)) {
            return res.status(409).send("Verse already in favorites list");
        }

        user.favorites = [...user.favorites, formattedVerse];
        console.log("favorites before save: ", user.favorites);
        await user.save();

        res.send(user);
    } catch (error) {
        next(error);
    }
})

// DELETE(remove) verse from users favorites
router.put("/:id/remove", async (req, res, next) => {
    try {
        const { verse } = req.body;
        const user = await User.findOne({
            where: {
                id: req.params.id
            }
        });

        if (!user || !user.favorites) {
            return res.status(404).send("User not found | No Favorites set");
        }

        const updatedFavorites = user.favorites.filter(item => item !== verse);

        user.favorites = updatedFavorites;
        await user.save();

        res.send(user);
    } catch(error) {
        next(error);
    }
});