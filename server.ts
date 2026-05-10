import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes for Dashboard
  app.get("/api/contacts", (req, res) => {
    const data = fs.readFileSync(path.join(process.cwd(), "data/contacts.csv"), "utf-8");
    const lines = data.split("\n").filter(l => l.trim());
    const headers = lines[0].split(",");
    const json = lines.slice(1).map(line => {
      const values = line.split(",");
      return headers.reduce((obj, header, i) => {
        obj[header] = values[i];
        return obj;
      }, {});
    });
    res.json(json);
  });

  app.get("/api/reminders", (req, res) => {
    const data = fs.readFileSync(path.join(process.cwd(), "data/reminders.csv"), "utf-8");
    const lines = data.split("\n").filter(l => l.trim());
    const headers = lines[0].split(",");
    const json = lines.slice(1).map(line => {
      const values = line.split(",");
      return headers.reduce((obj, header, i) => {
        obj[header] = values[i];
        return obj;
      }, {});
    });
    res.json(json);
  });

  app.post("/api/reminders", (req, res) => {
    const { contact_id, template_name, scheduled_time } = req.body;
    const filePath = path.join(process.cwd(), "data/reminders.csv");
    const data = fs.readFileSync(filePath, "utf-8");
    const lines = data.split("\n").filter(l => l.trim());
    const nextId = lines.length;
    const newLine = `${nextId},${contact_id},${template_name},${scheduled_time},scheduled`;
    fs.appendFileSync(filePath, "\n" + newLine);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
