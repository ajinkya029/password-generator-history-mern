import { Router } from "express";
import mongoose from "mongoose";
import History from "../models/History.js";
const router = Router();
const validVault = (id) =>
  typeof id === "string" && /^[a-f0-9-]{20,80}$/i.test(id);

router.get("/", async (req, res, next) => {
  try {
    if (!validVault(req.query.vaultId))
      return res.status(400).json({ message: "Valid vaultId required." });
    const items = await History.find({ vaultId: req.query.vaultId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json(items);
  } catch (e) {
    next(e);
  }
});
router.post("/", async (req, res, next) => {
  try {
    const { vaultId, encryptedPassword, iv, length, options = {} } = req.body;
    if (!validVault(vaultId))
      return res.status(400).json({ message: "Valid vaultId required." });
    if (
      typeof encryptedPassword !== "string" ||
      encryptedPassword.length > 2000 ||
      typeof iv !== "string" ||
      iv.length > 100
    )
      return res.status(400).json({ message: "Invalid encrypted payload." });
    if (!Number.isInteger(length) || length < 4 || length > 64)
      return res.status(400).json({ message: "Length must be 4–64." });
    const item = await History.create({
      vaultId,
      encryptedPassword,
      iv,
      length,
      options: {
        uppercase: !!options.uppercase,
        lowercase: !!options.lowercase,
        numbers: !!options.numbers,
        symbols: !!options.symbols,
      },
    });
    res.status(201).json(item);
  } catch (e) {
    next(e);
  }
});
router.delete("/:id?", async (req, res, next) => {
  try {
    const { vaultId } = req.query;
    if (!validVault(vaultId))
      return res.status(400).json({ message: "Valid vaultId required." });
    if (req.params.id) {
      if (!mongoose.isValidObjectId(req.params.id))
        return res.status(400).json({ message: "Invalid ID." });
      await History.deleteOne({ _id: req.params.id, vaultId });
    } else await History.deleteMany({ vaultId });
    res.json({ message: "History updated." });
  } catch (e) {
    next(e);
  }
});
export default router;
