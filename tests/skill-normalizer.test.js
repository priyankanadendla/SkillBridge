const { test } = require("node:test");
const assert = require("node:assert/strict");
const { parseSkills, compareSkills, groupSkills } = require("../src/services/skillNormalizer");
test("deduplicates and canonicalizes aliases", () => assert.deepEqual(parseSkills("JS, javascript, NodeJS"), ["javascript","node.js"]));
test("returns an integer match percentage", () => assert.deepEqual(compareSkills("Java, SQL","Java"), { matched:["java"], missing:["sql"], score:50 }));
test("accepts arrays and pipe delimiters", () => assert.deepEqual(parseSkills(["Java|SQL","Python"]), ["java","python","sql"]));
test("groups common technology categories", () => assert.ok(groupSkills(["Java","React"]).frontend.includes("react")));
