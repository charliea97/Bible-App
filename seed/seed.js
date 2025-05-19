"use strict";

const {
    db,
    models: { User }
} = require(".../server/database");

async function seed() {
    await db.sync({ force: true });
    console.log("Database Synced");

    // create initial user
    const users = await Promise.all([
        await User.create({
            name: "Admin",
            password: "123",
        }),
    ]);

    // logs
    console.log(`Seeded the Database with ${users.length} users`);

    return {
        users: {
            admin: users[0]
        }
    };
}

async function run_seed() {
    console.log("Seeding the database");

    try {
        await seed();
    } catch (error) {
        console.log(error);
        process.exitCode = 1;
    } finally {
        console.log("Closing DB connection");
        await db.close();
        console.log("Database connection closed");
    }
}

if (module === require.main) {
    run_seed();
}

module.exports = seed;