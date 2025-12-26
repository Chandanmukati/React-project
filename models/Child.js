/**
 * Child Model (MongoDB/Mongoose)
 * Stores children's basic information and profiles
 */

const mongoose = require('mongoose');

const childSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    dateOfBirth: {
        type: Date,
        required: true
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other'],
        required: true
    },
    school: {
        type: String,
        trim: true
    },
    grade: {
        type: String,
        trim: true
    },
    // Parent reference
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // Teacher reference (optional)
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    // Counselor reference (optional)
    counselorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    // Medical/health notes
    medicalNotes: {
        type: String,
        trim: true
    },
    // Risk level assessment
    riskLevel: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'low'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update updatedAt before saving
childSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Child', childSchema);

