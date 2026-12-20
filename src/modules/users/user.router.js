
import { Router } from "express";
import checkUserStatus from "../../shared/middlewares/checkUserStatus.js";

const router = Router();

router.get("/me", checkUserStatus, (req, res) => {
  const user = req.dbUser;

  return res.status(200).json({
    success: true,
    message: "Authentication successful",
    user: {
      clerkId: user.clerkId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      imageUrl: user.imageUrl,
      role: user.role,
    },
  });
});

export default router;
