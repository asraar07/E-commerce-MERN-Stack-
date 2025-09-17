import Otp from '../models/otp.js';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOTP = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

  await Otp.findOneAndUpdate(
    { email },
    { otp, expiresAt, verified: false },
    { upsert: true, new: true }
  );

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your OTP Code',
    text: `Your OTP is: ${otp}`
  });

  res.json({ message: 'OTP sent successfully' });
};

const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;

  const record = await Otp.findOne({ email });

  if (!record || record.otp !== otp) {
    return res.status(400).json({ error: 'Invalid OTP' });
  }

  if (new Date() > record.expiresAt) {
    return res.status(400).json({ error: 'OTP expired' });
  }

  if (record.verified) {
    return res.status(400).json({ error: 'Email already verified' });
  }

  record.verified = true;
  await record.save();

  res.json({ message: 'OTP verified successfully. You may now register.' });
};

export { sendOTP, verifyOTP };
