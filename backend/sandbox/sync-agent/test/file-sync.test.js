const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const {
    ignored,
    relativeFile,
} = require("../src/services/file-sync.service.js");

test("ignores generated and secret files", () => {
    assert.equal(ignored("node_modules/pkg/index.js"), true);
    assert.equal(ignored(".env"), true);
    assert.equal(ignored(".env.local"), true);
    assert.equal(ignored("src/App.jsx"), false);
});

test("returns project-relative paths and rejects outside files", () => {
    const root = path.resolve("/workspace");
    assert.equal(relativeFile(root, path.join(root, "src", "App.jsx")), "src/App.jsx");
    assert.equal(relativeFile(root, path.resolve("/tmp/App.jsx")), null);
});
