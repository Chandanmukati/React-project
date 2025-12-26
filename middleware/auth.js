/**
 * Authentication Middleware
 * Protects routes by checking if user is authenticated
 */

// Check if user is authenticated
const requireAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        // User is authenticated
        return next();
    } else {
        // User is not authenticated
        return res.status(401).json({ 
            success: false, 
            message: 'Authentication required. Please login.' 
        });
    }
};

// Check if user has specific role(s)
const requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.session || !req.session.userId) {
            return res.status(401).json({ 
                success: false, 
                message: 'Authentication required.' 
            });
        }

        if (!req.session.role) {
            return res.status(403).json({ 
                success: false, 
                message: 'Role information not found.' 
            });
        }

        if (roles.includes(req.session.role)) {
            return next();
        } else {
            return res.status(403).json({ 
                success: false, 
                message: 'Insufficient permissions. Required role: ' + roles.join(' or ') 
            });
        }
    };
};

// Middleware to attach user info to request (if authenticated)
const attachUser = (req, res, next) => {
    if (req.session && req.session.userId) {
        req.userId = req.session.userId;
        req.userRole = req.session.role;
        req.username = req.session.username;
    }
    next();
};

module.exports = {
    requireAuth,
    requireRole,
    attachUser
};

