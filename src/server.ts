// server.ts entry point
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import userRoutes from "./modules/user/http/user.routes";
import { errorHandler } from "./middleware/errorHandler";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Global Middleware ----
app.use(cors());
app.use(express.json());

// ---- Health Check ----
app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        message: "SmartBiz Backend is running 🚀",
    });
});

// ---- Module Routes ----
app.use("/api/users", userRoutes);
// app.use("/api/auth", authRoutes);       // Future
// app.use("/api/tenants", tenantRoutes);   // Future
// app.use("/api/invoices", invoiceRoutes); // Future

// ---- Global Error Handler (MUST be last) ----
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`SmartBiz Backend is running on port ${PORT}`);
});