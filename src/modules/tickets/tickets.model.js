import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    placeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place',
      required: true,
    },
    ticketNumber: {
      type: String,
      required: true,
      unique: true,
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    visitDate: {
      type: Date,
      required: true,
    },
    numberOfPersons: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['valid', 'used', 'expired'],
      default: 'valid',
    },
    usedAt: {
      type: Date,
    },
    validatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    qrCodeData: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Ticket = mongoose.model('Ticket', ticketSchema);

