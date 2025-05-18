const Sequelize = require("sequelize");
const pkg = require("../../package.json");
require("dotenv").config();

const db_name = pkg.name;

const config = {
    logging: false
};

if (process.env.LOGGING === "true") {
    delete config.logging;
}

const db = new Sequelize(
    process.env.DB_URL || `postgres://localhost:5432/${db_name}`, config
)

module.exports = db;