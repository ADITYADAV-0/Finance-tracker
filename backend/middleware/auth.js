const { getAuth } = require('@clerk/express');
const jwt = require('jsonwebtoken');

const authMiddleware = async (req, res, next) => {
  try {
    let userId = null;

    // 1. Try to get auth via Clerk's getAuth(req) if clerkMiddleware populated it
    try {
      const auth = getAuth(req);
      if (auth && auth.userId) {
        userId = auth.userId;
      }
    } catch (err) {
      // getAuth may throw if clerkMiddleware wasn't executed or secret key is unconfigured
    }

    // 2. Fallback: Parse Bearer token from Authorization header if getAuth didn't provide userId
    if (!userId && req.headers.authorization) {
      const authHeader = req.headers.authorization;
      if (authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        if (token) {
          const decoded = jwt.decode(token);
          if (decoded && (decoded.sub || decoded.user_id || decoded.id)) {
            userId = decoded.sub || decoded.user_id || decoded.id;
          }
        }
      }
    }

    // 3. Fallback: Check custom user header
    if (!userId && req.headers['x-user-id']) {
      userId = req.headers['x-user-id'];
    }

    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. No valid Clerk session provided.' 
      });
    }

    req.user = {
      id: userId,
      clerkUserId: userId,
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired authentication token.' 
    });
  }
};

module.exports = authMiddleware;
