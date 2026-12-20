import "dotenv/config"
import express from "express"
import { clerkMiddleware } from '@clerk/express'
import usersWebhook from "./modules/users/users.webhook.js";

// import routers
import userRouter from "./modules/users/user.router.js"

const app = express()
const PORT = process.env.PORT || 4000

app.use(express.json())
app.use(clerkMiddleware(
    {
        publishableKey : process.env.CLERK_PUBLISHABLE_KEY,
        secretKey: process.env.CLERK_SECRET_KEY
    }
))

app.use(
  "/api/webhooks",
  express.raw({ type: "application/json" }),
  usersWebhook
);


app.get('/' , (req ,res) => {
    res.status(200).json({
        success : true,
        message: "Clerk Auth System API Is Running"
    })
})


app.use("/api/v1/users" , userRouter)

export default app