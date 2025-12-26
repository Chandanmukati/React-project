/**
 * Logging Middleware
 * Logs all HTTP requests with method, URL, timestamp, and user info
 */

const logger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.originalUrl || req.url;
    const userId = req.session?.userId || 'anonymous';
    const userRole = req.session?.role || 'guest';
    
    console.log(`[${timestamp}] ${method} ${url} - User: ${userId} (${userRole})`);
    
    // Log to activity logs in PostgreSQL if user is authenticated
    if (req.session && req.session.userId && req.pgPool) {
        // This will be handled in routes that need it
        // We'll log specific actions, not every request
    }
    
    next();
};

module.exports = logger;

