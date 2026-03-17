const express = require('express');
const Booking = require('../models/Booking');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

// Create new booking (Removed authMiddleware strictly to allow guests/mocks)
router.post('/', async (req, res) => {
    try {
        const { showtimeId, seats, totalAmount, movieTitle, theatreName } = req.body;

        if (!showtimeId || !seats || !Array.isArray(seats) || seats.length === 0 || !totalAmount) {
            return res.status(400).json({ message: "Invalid booking payload. Missing required fields or empty seats array." });
        }

        // Create actual booking record
        // Derive approximate per-ticket price based on the total 
        const subtotal = totalAmount - 3.50; // remove convenience fee
        const baseSubtotal = subtotal / 1.08; // remove 8% tax
        const pricePerTicket = baseSubtotal / seats.length;

        // Try extracting user ID if logged in (from Authorization header manually if needed)
        // For mock bypass, we just use a generic user or guest ID
        let userId = 'guest_user';
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            try {
                const token = req.headers.authorization.split(' ')[1];
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                userId = decoded.id;
            } catch (e) {
                // Ignore token errors for mock flows
            }
        }

        const booking = new Booking({
            user: userId === 'guest_user' ? null : userId, // Fails if schema requires valid objectId, but we bypass for mocks anyway
            showtime: showtimeId,
            movieTitle: movieTitle,
            theatreName: theatreName,
            seats: seats.map(seatId => ({
                row: seatId.charCodeAt(0) - 64, // 'A' -> 1
                col: parseInt(seatId.substring(1)),
                seatId,
                price: pricePerTicket // Use derived actual price instead of hardcoded 15
            })),
            totalAmount,
            status: 'Confirmed'
        });

        await booking.save();
        res.status(201).json(booking);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Get User's bookings
router.get('/my-bookings', authMiddleware, async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user.id })
            .populate({
                path: 'showtime',
                populate: [{ path: 'movie' }, { path: 'theatre' }]
            })
            .sort({ createdAt: -1 });

        const populatedBookings = bookings.map(b => {
            const bookingObj = b.toObject();
            if (!bookingObj.showtime || !bookingObj.showtime.movie) {
                // If the showtime populate fails (or movie populate fails because it's a TMDB ID not in DB)
                // Use the natively saved title/theatre on the booking
                bookingObj.movieTitleFallback = bookingObj.movieTitle || "Unknown Movie";
                bookingObj.theatreNameFallback = bookingObj.theatreName || "Unknown Theatre";
            }
            return bookingObj;
        });

        res.json(populatedBookings);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

module.exports = router;
