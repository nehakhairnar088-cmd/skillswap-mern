import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET;

function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid Authorization header" });
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.currentUserId = decoded.sub;
    req.decoded = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token invalid or expired" });
  }
}

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    offeredSkills: [String],
    wantedSkills: [String],
  },
  { timestamps: true }
);

const messageSchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    senderName: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const swapRequestSchema = new mongoose.Schema(
  {
    fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    toUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    skillOffered: String,
    skillRequested: String,
    status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
    sessionTime: { type: String, default: "Weekend 10:00 AM" },
    messages: [messageSchema],
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
const SwapRequest = mongoose.model("SwapRequest", swapRequestSchema);

app.get("/api/health", (req, res) => {
  res.json({ ok: true, dbConnected: mongoose.connection.readyState === 1 });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, password });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  res.json(user);
});

app.get("/api/users/:id/matches", async (req, res) => {
  const me = await User.findById(req.params.id);
  if (!me) return res.status(404).json({ error: "User not found" });

  const others = await User.find({ _id: { $ne: me._id } });
  const norm = (arr = []) => arr.map((s) => s.trim().toLowerCase());
  const myOffered = norm(me.offeredSkills);
  const myWanted = norm(me.wantedSkills);

  const matches = others.filter((u) => {
    const theirOffered = norm(u.offeredSkills);
    const theirWanted = norm(u.wantedSkills);
    return (
      theirOffered.some((s) => myWanted.includes(s)) ||
      theirWanted.some((s) => myOffered.includes(s))
    );
  });
  res.json(matches);
});

app.put("/api/users/:id/skills", async (req, res) => {
  const { offeredSkills, wantedSkills } = req.body;
  const updated = await User.findByIdAndUpdate(
    req.params.id,
    { offeredSkills, wantedSkills },
    { new: true }
  );
  res.json(updated);
});

app.get("/api/requests", async (req, res) => {
  const requests = await SwapRequest.find()
    .sort({ createdAt: -1 })
    .populate("fromUser", "name email")
    .populate("toUser", "name email");
  res.json(requests);
});

app.post("/api/requests", async (req, res) => {
  const created = await SwapRequest.create(req.body);
  const populated = await SwapRequest.findById(created._id)
    .populate("fromUser", "name email")
    .populate("toUser", "name email");
  res.status(201).json(populated);
});

app.patch("/api/requests/:id", async (req, res) => {
  const updated = await SwapRequest.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .populate("fromUser", "name email")
    .populate("toUser", "name email");
  res.json(updated);
});

app.post("/api/requests/:id/messages", async (req, res) => {
  const { senderId, senderName, text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: "Message cannot be empty" });

  const updated = await SwapRequest.findByIdAndUpdate(
    req.params.id,
    { $push: { messages: { senderId, senderName, text: text.trim() } } },
    { new: true }
  )
    .populate("fromUser", "name email")
    .populate("toUser", "name email");

  if (!updated) return res.status(404).json({ error: "Request not found" });
  res.json(updated);
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`API running on :${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });