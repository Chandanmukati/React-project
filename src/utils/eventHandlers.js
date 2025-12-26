const { query } = require('../config/pg');
const eventBus = require('./eventBus');

const initEventHandlers = () => {
    eventBus.on('assessmentSubmitted', async (data) => {
        console.log(`[EVENT] Assessment submitted for ${data.studentName}`);

        try {
            const description = `Assessment completed for student ${data.studentName} by ${data.conductedBy}. Score: ${data.score}`;
            const text = 'INSERT INTO system_logs(event_type, description, user_id) VALUES($1, $2, $3)';
            await query(text, ['ASSESSMENT_SUBMITTED', description, 'SYSTEM']);
        } catch (err) {
            console.error('Failed to log event to PG:', err);
        }
    });

    console.log('✅ Event Handlers Initialized');
};

module.exports = initEventHandlers;
