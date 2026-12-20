
import { Router } from "express";
import { verifyWebhook } from "@clerk/express/webhooks";
import User from "./user.model.js";

const router = Router();

router.post("/clerk", async (req, res) => {
  let event;

  // Step 1: Verify Clerk signature
  try {
    event = await verifyWebhook(req);
  } catch (error) {
    console.error("Webhook verification failed:", error.message);

    return res.status(400).json({
      success: false,
      message: "Invalid webhook signature",
    });
  }

  // Step 2: Handle the event
  try {
    const userData = event.data;

    switch (event.type) {
      case "user.created":
      case "user.updated": {
        const {
          id,
          first_name,
          last_name,
          email_addresses,
          primary_email_address_id,
          image_url,
        } = userData;

        const primaryEmail = email_addresses.find(
          (email) => email.id === primary_email_address_id
        );

        // A new user must have a primary email
        if (event.type === "user.created" && !primaryEmail) {
          return res.status(400).json({
            success: false,
            message: "Primary email not found",
          });
        }

        const updateData = {
          firstName: first_name || "",
          lastName: last_name || "",
          imageUrl: image_url || "",
        };

        // Don't overwrite an existing email if no primary email exists
        if (primaryEmail) {
          updateData.email = primaryEmail.email_address;
        }

        await User.findOneAndUpdate(
          { clerkId: id },
          {
            $set: updateData,
            $setOnInsert: {
              role: "user",
            },
          },
          {
            upsert: true,
            new: true,
            runValidators: true,
          }
        );

        console.log(`User synchronized: ${id}`);
        break;
      }

      case "user.deleted": {
        const { id } = userData;

        if (!id) {
          return res.status(400).json({
            success: false,
            message: "User ID is missing",
          });
        }

        await User.findOneAndUpdate(
  { clerkId: id },
  {
    $set: {
      isDeleted: true,
      deletedAt: new Date(),
    },
  }
);

        console.log(`User deleted: ${id}`);
        break;
      }

      default:
        console.log(`Unhandled Clerk event: ${event.type}`);
    }

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error) {
    console.error("Webhook processing error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to process webhook",
    });
  }
});

export default router;
