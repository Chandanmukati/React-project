const Student = require('../models/Student');

exports.createStudent = async (req, res) => {
    try {
        const student = new Student({
            ...req.body,
            parentId: req.session.user.id
        });
        await student.save();
        res.status(201).json(student);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getMyChildren = async (req, res) => {
    try {
        const students = await Student.find({ parentId: req.session.user.id });
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getAllStudents = async (req, res) => {
    // For Counsellors/Teachers
    try {
        const students = await Student.find().populate('parentId', 'fullName');
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
