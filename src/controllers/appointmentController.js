const { query } = require('../config/pg');

exports.bookAppointment = async (req, res) => {
    try {
        const { counselor_id, date, notes } = req.body;
        const parent_id = req.session.user.id;

        const text = 'INSERT INTO appointments(parent_id, counselor_id, appointment_date, notes) VALUES($1, $2, $3, $4) RETURNING *';
        const values = [parent_id, counselor_id, date, notes];

        const result = await query(text, values);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getAppointments = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const role = req.session.user.role; // 'Parent' or 'Counselor'

        let text;
        if (role === 'Counselor') {
            text = 'SELECT * FROM appointments WHERE counselor_id = $1 ORDER BY appointment_date DESC';
        } else {
            text = 'SELECT * FROM appointments WHERE parent_id = $1 ORDER BY appointment_date DESC';
        }

        const result = await query(text, [userId]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { id, status } = req.body;
        const text = 'UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *';
        const result = await query(text, [status, id]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
