import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT) || 5173;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

app.listen(port, () => {
    console.log(`SIGMAGPT frontend running at http://localhost:${port}`);
});
