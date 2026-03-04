// server.ts entry point
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import prisma from "./utils/prisma";
//import { PrismaClient } from "@prisma/client";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());

//const prisma = new PrismaClient();

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        message: "SmartBiz Backend is running"
    })

});


app.get("/prisma", async (req, res) => {
    try {
        await prisma.$connect();

        res.status(200).json({
            status: "OK",
            database: "Connected ✅",
            message: "SmartBiz backend is running 🚀",
        });
    } catch (error) {
        res.status(500).json({
            status: "ERROR",
            database: "Not connected ❌",
        });
    }
});

app.listen(PORT, () => {
    console.log(`smartBiz Backend is running on port ${PORT}`);
});