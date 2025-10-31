import { Router } from "express";
import { login, logout, profile, register, forgotPassword, resetPassword } from "../controllers/userController.js";
import { 
    validateUserLogin, 
    validateUserRegistration, 
    validateForgotPassword,
    validateResetPassword
} from "../middlewares/validation/userValidation.js";
import { handleValidationErrors } from "../middlewares/validation/validationHandler.js";
import { authenticateUser } from "../middlewares/authMiddleware.js";

const router = Router();

// PUBLIC AUTH ROUTES
router.post("/register", validateUserRegistration, handleValidationErrors, register);
router.post("/login", validateUserLogin, handleValidationErrors, login);
router.post("/logout", logout);

// --- NEW: PASSWORD RESET ROUTES ---
// Sends email with reset link
router.post("/forgotPassword", validateForgotPassword, handleValidationErrors, forgotPassword); 

// Resets password using the token in the URL parameter
router.patch("/resetPassword/:token", validateResetPassword, handleValidationErrors, resetPassword); 

// PROTECTED ROUTES
router.get("/profile", authenticateUser, profile);

export default router;
