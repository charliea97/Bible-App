const Sequelize = require("sequelize");
const db = require("../db");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
require("dotenv").config();

const salt_rounds = 5;

const User = db.define("user", {
    name: {
        type: Sequelize.STRING,
        unique: true,
        allowNull: false
    },
    password: {
        type: Sequelize.STRING,
        allowNull: false
    },
    photo: {
        type: Sequelize.STRING,
        defaultValue: "https://static.vecteezy.com/system/resources/thumbnails/030/784/939/small/jesus-christ-opening-the-sky-with-a-blessing-from-god-ai-generative-photo.jpg",
    },
    favorites: {
        type: Sequelize.ARRAY(Sequelize.STRING),
        defaultValue: []
    }
});
module.exports = User;

// instance methods
User.prototype.correct_password = function(pw) {
    //compare plain pw to encrypted pw
    return bcrypt.compare(pw, this.password);
};
User.prototype.generate_token = function() {
    return jwt.sign({ id: this.id }, process.env.JWT);
}

// class methods
User.authenticate = async function({ name, password }) {
    const user = await this.findOne({ where: { name }});
    if (!user || !(await user.correct_password(password))) {
        const error = new Error("Authentication Error: Incorrect Name/Password");
        error.status = 401;
        throw error;
    }
    return user.generate_token();
};
User.find_by_token = async function(token) {
    try {
        const { id } = await jwt.verify(token, process.env.JWT);
        const user = await User.findByPk(id);
        if (!user) throw "User not found";
        return user;
    } catch (error) {
        const err = Error("bad token");
        err.status = 401;
        throw err;
    }
};

// hooks
const hash_password = async (user) => {
    // if the password is changed, hash it
    if (user.changed("password")) {
        user.password = await bcrypt.hash(user.password, salt_rounds);
    }
};

// before the user instance is created or changed
User.beforeCreate(hash_password);
User.beforeUpdate(hash_password);
User.beforeBulkCreate(users => Promise.all(users.map(hash_password)));