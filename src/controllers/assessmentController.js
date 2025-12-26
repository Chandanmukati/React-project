const Assessment = require('../models/Assessment');
const Student = require('../models/Student');
const eventBus = require('../utils/eventBus');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

exports.submitAssessment = async (req, res) => {
    try {
        const { studentId, answers, totalScore, remarks } = req.body;

        const assessment = new Assessment({
            studentId,
            conductedBy: req.session.user.id,
            answers,
            totalScore,
            remarks
        });

        await assessment.save();

        // Update Student Score (Simple Avg logic for demo)
        const student = await Student.findById(studentId);
        student.mentalHealthScore = totalScore; // simplified
        student.riskLevel = totalScore > 80 ? 'High' : (totalScore > 50 ? 'Moderate' : 'Low');
        await student.save();

        // Emit Event for System Log
        eventBus.emit('assessmentSubmitted', {
            studentName: student.name,
            score: totalScore,
            conductedBy: req.session.user.name
        });

        res.status(201).json(assessment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getStudentHistory = async (req, res) => {
    try {
        const assessments = await Assessment.find({ studentId: req.params.studentId }).sort({ date: -1 });
        res.json(assessments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Syllabus Feature: fs, streams, zlib
exports.exportReport = async (req, res) => {
    try {
        const studentId = req.params.studentId;
        const assessments = await Assessment.find({ studentId }).populate('studentId');

        if (!assessments.length) {
            return res.status(404).json({ error: 'No data to export' });
        }

        const filename = `report-${studentId}-${Date.now()}.json`;
        const filePath = path.join(__dirname, '../../public', filename); // Temp location

        // Write JSON to file
        fs.writeFileSync(filePath, JSON.stringify(assessments, null, 2));

        // Prepare streams
        const readStream = fs.createReadStream(filePath);
        const gzip = zlib.createGzip();

        res.setHeader('Content-Disposition', `attachment; filename=${filename}.gz`);
        res.setHeader('Content-Type', 'application/gzip');

        // Pipe: Read -> Compress -> Response
        readStream.pipe(gzip).pipe(res);

        // Cleanup after finish
        res.on('finish', () => {
            fs.unlink(filePath, (err) => {
                if (err) console.error('Error deleting temp file:', err);
            });
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Export failed' });
    }
};
