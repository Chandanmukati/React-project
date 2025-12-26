const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.user) {
        return next();
    }
    // API vs View response logic
    if (req.xhr || req.headers.accept.indexOf('json') > -1) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    res.redirect('/login.html');
};

const hasRole = (...roles) => {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.redirect('/login.html');
        }
        if (!roles.includes(req.session.user.role)) {
            if (req.xhr || req.headers.accept.indexOf('json') > -1) {
                return res.status(403).json({ error: 'Forbidden' });
            }
            return res.status(403).send('Access Denied: You do not have permission to view this resource.');
        }
        next();
    };
};

module.exports = { isAuthenticated, hasRole };
