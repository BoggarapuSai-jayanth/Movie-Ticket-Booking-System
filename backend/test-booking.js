require('dotenv').config();
const mongoose = require('mongoose');
const Booking = require('./models/Booking');

async function run() {
    await mongoose.connect(process.env.MONGO_URI);
    try {
        const booking = new Booking({
            user: null, // Simulate guest_user
            showtime: "60d5ecb54d6e9b1f2c7a5001",
            movieTitle: "Mock Movie",
            theatreName: "Mock Theatre",
            seats: [{ row: 1, col: 1, seatId: 'A1', price: 15 }],
            totalAmount: 15
        });
        await booking.save();
        console.log("Success!");
    } catch (e) {
        console.log("Error:", e.message);
    }
    process.exit(0);
}
run();
