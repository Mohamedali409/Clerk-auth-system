
import { getAuth } from "@clerk/express";
import User from "../../modules/users/user.model.js";

const checkUserStatus = async (req, res, next) => {
  // 1. Check Clerk authentication
  const { isAuthenticated, userId } = getAuth(req);

  if (!isAuthenticated) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  // 2. Find user in MongoDB
  const user = await User.findOne({ clerkId: userId });

  if (!user) {
    return res.status(403).json({
      success: false,
      message: "User profile not found",
    });
  }

  // 3. Check account status
  if (user.isDeleted) {
    return res.status(403).json({
      success: false,
      message: "Your account has been deleted",
    });
  }

  // 4. Attach database user to request
  req.dbUser = user;

  next();
};

export default checkUserStatus;
