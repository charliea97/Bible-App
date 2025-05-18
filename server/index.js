const app = require("./app");
const PORT = process.env.PORT || 10000;

const init = async () => {
    try {
        app.listen(PORT, () => console.log(`Listening on PORT${PORT}`));
    } catch (error) {
        console.log(error);
    }
}

init();