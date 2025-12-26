const mongoose = require('mongoose');

const AssessmentSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    conductedBy: {
        type: mongoose.Schema.Types.ObjectId, // Could be parent or teacher
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    answers: {
        type: Object, // Storing JSON answers as requested
        required: true
    },
    totalScore: {
        type: Number,
        required: true
    },
    remarks: {
        type: String
    }
});

module.exports = mongoose.model('Assessment', AssessmentSchema);
