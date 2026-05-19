const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/response');

const registerApi = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // 1. Basic validation
        if (!name || !email || !password || !role) {
            return sendError(res, "All fields are required", 400);
        }

        // 2. Role validation (RBAC check for registration)
        const validRoles = ['principal', 'teacher'];
        if (!validRoles.includes(role)) {
            return sendError(res, "Invalid role specified", 400);
        }

        // 3. Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return sendError(res, "User already exists with this email", 409);
        }

        // 4. Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 5. Create new user
        const newUser = await User.create({
            name,
            email,
            password_hash: hashedPassword,
            role
        });

        // 6. Generate JWT Token
        const token = jwt.sign(
            { 
                id: newUser.id, 
                role: newUser.role 
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // 7. Success response
        return sendSuccess(res, "User registered successfully", {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            token
        }, 201);

    } catch (error) {
        console.error("Error in register API:", error);
        return sendError(res, "Internal server error", 500, error);
    }
};

const loginApi = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Validation
        if (!email || !password) {
            return sendError(res, "Email and password are required", 400);
        }

        // 2. Find user by email
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return sendError(res, "Invalid credentials", 401);
        }

        // 3. Compare password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return sendError(res, "Invalid credentials", 401);
        }

        // 4. Generate JWT Token
        const token = jwt.sign(
            { 
                id: user.id, 
                role: user.role 
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // 5. Success response
        return sendSuccess(res, "Login successful", {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token
        });

    } catch (error) {
        console.error("Error in login API:", error);
        return sendError(res, "Internal server error", 500, error);
    }
};

module.exports = {
    registerApi,
    loginApi
};