/**
 * Assessment Model (MongoDB/Mongoose)
 * Stores mental health assessments and survey responses
 */

const mongoose = require('mongoose');

const assessmentSchema = new mongoose.Schema({
    childId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Child',
        required: true
    },
    // Assessment type (e.g., 'PHQ-9', 'GAD-7', 'custom')
    assessmentType: {
        type: String,
        required: true,
        trim: true
    },
    // Assessment form data stored as JSON
    formData: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    // Calculated score
    score: {
        type: Number,
        default: 0
    },
    // Assessment result/interpretation
    result: {
        type: String,
        enum: ['normal', 'mild', 'moderate', 'severe'],
        default: 'normal'
    },
    // Notes from assessor
    notes: {
        type: String,
        trim: true
    },
    // Who created this assessment
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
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
assessmentSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Assessment', assessmentSchema);

