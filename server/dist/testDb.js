"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = require("dotenv");
const mongoose_1 = __importDefault(require("mongoose"));
const Code_1 = require("./models/Code");
const User_1 = require("./models/User");
(0, dotenv_1.config)();
const DB_NAME = "wd-compiler";
async function testDatabase() {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error("FAIL: MONGO_URI is not set in server/.env");
        process.exit(1);
    }
    console.log("1. Connecting to MongoDB...");
    const start = Date.now();
    try {
        await mongoose_1.default.connect(uri, {
            dbName: DB_NAME,
            serverSelectionTimeoutMS: 5000,
        });
        console.log(`   OK: Connected to "${DB_NAME}" in ${Date.now() - start}ms`);
        const db = mongoose_1.default.connection.db;
        if (!db) {
            throw new Error("Database handle is unavailable after connect.");
        }
        console.log("2. Checking collections and document counts...");
        const collections = await db.listCollections().toArray();
        const collectionNames = collections.map((c) => c.name);
        console.log(`   OK: Collections found: ${collectionNames.length ? collectionNames.join(", ") : "(none yet)"}`);
        const [userCount, codeCount] = await Promise.all([
            User_1.User.countDocuments(),
            Code_1.Code.countDocuments(),
        ]);
        console.log(`   OK: Users = ${userCount}, Codes = ${codeCount}`);
        console.log("3. Testing CRUD on Code model...");
        const created = await Code_1.Code.create({
            title: "__db_test_snippet__",
            fullCode: {
                html: "<h1>DB Test</h1>",
                css: "h1 { color: green; }",
                javascript: "console.log('ok');",
            },
            ownerName: "db-test",
        });
        console.log(`   OK: Created Code document (${created._id})`);
        const found = await Code_1.Code.findById(created._id);
        if (!found || found.title !== "__db_test_snippet__") {
            throw new Error("Read verification failed.");
        }
        console.log("   OK: Read back document");
        const updated = await Code_1.Code.findByIdAndUpdate(created._id, { title: "__db_test_snippet_updated__" }, { new: true });
        if (!updated || updated.title !== "__db_test_snippet_updated__") {
            throw new Error("Update verification failed.");
        }
        console.log("   OK: Updated document");
        const deleted = await Code_1.Code.findByIdAndDelete(created._id);
        if (!deleted) {
            throw new Error("Delete verification failed.");
        }
        console.log("   OK: Deleted test document (DB left clean)");
        console.log("\nAll database checks PASSED.");
    }
    catch (error) {
        console.error("\nFAIL: Database test failed:");
        console.error(error instanceof Error ? error.message : error);
        process.exitCode = 1;
    }
    finally {
        await mongoose_1.default.disconnect();
        console.log("Disconnected.");
    }
}
testDatabase();
