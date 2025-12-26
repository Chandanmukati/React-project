/**
 * Child Controller
 * Handles CRUD operations for children profiles
 */

const Child = require('../models/Child');
const User = require('../models/User');
const { validationResult } = require('express-validator');

/**
 * Get all children (with role-based filtering)
 * GET /api/children
 */
const getAllChildren = async (req, res, next) => {
    try {
        let query = {};

        // Role-based filtering
        if (req.session.role === 'parent') {
            query.parentId = req.session.userId;
        } else if (req.session.role === 'teacher') {
            query.teacherId = req.session.userId;
        } else if (req.session.role === 'counselor') {
            query.counselorId = req.session.userId;
        }
        // Admin can see all children

        const children = await Child.find(query)
            .populate('parentId', 'fullName email')
            .populate('teacherId', 'fullName email')
            .populate('counselorId', 'fullName email specialization')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: children.length,
            children
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single child by ID
 * GET /api/children/:id
 */
const getChildById = async (req, res, next) => {
    try {
        const child = await Child.findById(req.params.id)
            .populate('parentId', 'fullName email phone')
            .populate('teacherId', 'fullName email')
            .populate('counselorId', 'fullName email specialization');

        if (!child) {
            return res.status(404).json({
                success: false,
                message: 'Child not found'
            });
        }

        // Check permissions
        if (req.session.role === 'parent' && child.parentId._id.toString() !== req.session.userId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        res.json({
            success: true,
            child
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create new child profile
 * POST /api/children
 */
const createChild = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const childData = {
            ...req.body,
            parentId: req.session.role === 'parent' ? req.session.userId : req.body.parentId
        };

        const child = new Child(childData);
        await child.save();

        // Update parent's children array
        if (child.parentId) {
            await User.findByIdAndUpdate(child.parentId, {
                $addToSet: { children: child._id }
            });
        }

        res.status(201).json({
            success: true,
            message: 'Child profile created successfully',
            child
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update child profile
 * PUT /api/children/:id
 */
const updateChild = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const child = await Child.findById(req.params.id);
        if (!child) {
            return res.status(404).json({
                success: false,
                message: 'Child not found'
            });
        }

        // Check permissions
        if (req.session.role === 'parent' && child.parentId.toString() !== req.session.userId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Update child
        Object.assign(child, req.body);
        await child.save();

        res.json({
            success: true,
            message: 'Child profile updated successfully',
            child
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete child profile
 * DELETE /api/children/:id
 */
const deleteChild = async (req, res, next) => {
    try {
        const child = await Child.findById(req.params.id);
        if (!child) {
            return res.status(404).json({
                success: false,
                message: 'Child not found'
            });
        }

        // Only admin and parent can delete
        if (req.session.role !== 'admin' && 
            (req.session.role !== 'parent' || child.parentId.toString() !== req.session.userId)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Remove child from parent's children array
        if (child.parentId) {
            await User.findByIdAndUpdate(child.parentId, {
                $pull: { children: child._id }
            });
        }

        await Child.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Child profile deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllChildren,
    getChildById,
    createChild,
    updateChild,
    deleteChild
};

