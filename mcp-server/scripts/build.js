import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.join(root, "dist")

fs.mkdirSync(dist, { recursive: true })
fs.copyFileSync(path.join(root, "src/server-runtime.js"), path.join(dist, "server.js"))
fs.copyFileSync(path.join(root, "src/premium-lub-data.js"), path.join(dist, "premium-lub-data.js"))

console.log("Built dist/server.js")
