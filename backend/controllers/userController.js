import userModel from "../models/userModel.js";
import validator from 'validator';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const createToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET)
}
// Route for user login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success:false, message: "User doesn't exists"})
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({ success:false, message: "Invalid password" });
        }
        else{
            const token = createToken(user._id);
            res.json({ success: true, token: token });
        }
        
    }
    catch (err) {
        console.error(err);
        res.json({ success: false, message: error.message });
    }
}

// Route for user register
const registerUser = async (req, res) => {
    try {
    const { name, email, password } = req.body;

    // 1. Basic Input Validations First (Fail Fast)
    if (!validator.isEmail(email)) {
        return res.json({ success: false, message: "Please enter a valid email" });
    }
    if (password.length < 8) {
        return res.json({ success: false, message: "Please enter a strong password" });
    }

    // 2. Check if User Already Exists
    const exists = await userModel.findOne({ email });
    if (exists) {
        return res.json({ success: false, message: "User already exists" });
    }

    // 3. Check if OTP is Verified
    const otpRecord = await Otp.findOne({ email });
    if (!otpRecord || !otpRecord.verified) {
        return res.json({ success: false, message: "Please verify your email via OTP first." });
    }

    // 4. Hash Password and Create User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
        name,
        email,
        password: hashedPassword
    });

    const user = await newUser.save();

    // 5. Issue Token
    const token = createToken(user._id);
      await Otp.deleteOne({ email });

    res.json({ success: true, token });
} catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
}
}

// Route for admin login
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if(email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD){
            const token = jwt.sign(email + password, process.env.JWT_SECRET);
            res.json({ success: true, token });
        }
        else {
            res.json({ success: false, message: "Invalid email or password" });
        }
    }
    catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

export { loginUser, registerUser, adminLogin };