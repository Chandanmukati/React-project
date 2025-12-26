/**
 * Assessment Controller
 * Handles CRUD operations for mental health assessments
 */

const Assessment = require('../models/Assessment');
const Child = require('../models/Child');
const { validationResult } = require('express-validator');
const fs = require('fs').promises;
const path = require('path');

/**
 * Get all assessments (with filtering)
 * GET /api/assessments
 */
const getAllAssessments = async (req, res, next) => {
    try {
        let query = {};

        // Filter by child ID if provided
        if (req.query.childId) {
            query.childId = req.query.childId;
        }

        // Role-based filtering
        if (req.session.role === 'parent') {
            // Get children of this parent first
            const children = await Child.find({ parentId: req.session.userId }).select('_id');
            const childIds = children.map(c => c._id);
            query.childId = { $in: childIds };
        }

        const assessments = await Assessment.find(query)
            .populate('childId', 'firstName lastName')
            .populate('createdBy', 'fullName role')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: assessments.length,
            assessments
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single assessment by ID
 * GET /api/assessments/:id
 */
const getAssessmentById = async (req, res, next) => {
    try {
        const assessment = await Assessment.findById(req.params.id)
            .populate('childId')
            .populate('createdBy', 'fullName role email');

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: 'Assessment not found'
            });
        }

        res.json({
            success: true,
            assessment
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Create new assessment
 * POST /api/assessments
 */
const createAssessment = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { childId, assessmentType, formData, notes } = req.body;

        // Verify child exists
        const child = await Child.findById(childId);
        if (!child) {
            return res.status(404).json({
                success: false,
                message: 'Child not found'
            });
        }

        // Calculate score based on formData (simplified example)
        let score = 0;
        if (formData && typeof formData === 'object') {
            // Sum all numeric values in formData
            Object.values(formData).forEach(value => {
                if (typeof value === 'number') {
                    score += value;
                }
            });
        }

        // Determine result based on score (example logic)
        let result = 'normal';
        if (score >= 20) result = 'severe';
        else if (score >= 15) result = 'moderate';
        else if (score >= 10) result = 'mild';

        // Update child risk level if needed
        if (result === 'severe' || result === 'moderate') {
            await Child.findByIdAndUpdate(childId, {
                riskLevel: result === 'severe' ? 'high' : 'medium'
            });
        }

        const assessment = new Assessment({
            childId,
            assessmentType,
            formData,
            score,
            result,
            notes,
            createdBy: req.session.userId
        });

        await assessment.save();

        // Populate before sending response
        await assessment.populate('childId', 'firstName lastName');
        await assessment.populate('createdBy', 'fullName role');

        res.status(201).json({
            success: true,
            message: 'Assessment created successfully',
            assessment
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Update assessment
 * PUT /api/assessments/:id
 */
const updateAssessment = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const assessment = await Assessment.findById(req.params.id);
        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: 'Assessment not found'
            });
        }

        // Update assessment
        if (req.body.formData) {
            assessment.formData = req.body.formData;
            // Recalculate score
            let score = 0;
            Object.values(req.body.formData).forEach(value => {
                if (typeof value === 'number') {
                    score += value;
                }
            });
            assessment.score = score;
            
            // Update result
            if (score >= 20) assessment.result = 'severe';
            else if (score >= 15) assessment.result = 'moderate';
            else if (score >= 10) assessment.result = 'mild';
            else assessment.result = 'normal';
        }

        if (req.body.notes !== undefined) {
            assessment.notes = req.body.notes;
        }

        await assessment.save();

        res.json({
            success: true,
            message: 'Assessment updated successfully',
            assessment
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete assessment
 * DELETE /api/assessments/:id
 */
const deleteAssessment = async (req, res, next) => {
    try {
        const assessment = await Assessment.findById(req.params.id);
        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: 'Assessment not found'
            });
        }

        // Only creator or admin can delete
        if (req.session.role !== 'admin' && 
            assessment.createdBy.toString() !== req.session.userId) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        await Assessment.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Assessment deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get assessment templates (stored as JSON files)
 * GET /api/assessments/templates
 */
const getAssessmentTemplates = async (req, res, next) => {
    try {
        const templatesDir = path.join(__dirname, '../data/assessment-templates');
        
        try {
            const files = await fs.readdir(templatesDir);
            const templates = [];

            for (const file of files) {
                if (file.endsWith('.json')) {
                    const filePath = path.join(templatesDir, file);
                    const content = await fs.readFile(filePath, 'utf8');
                    templates.push(JSON.parse(content));
                }
            }

            res.json({
                success: true,
                templates
            });
        } catch (error) {
            // If directory doesn't exist, return empty array
            res.json({
                success: true,
                templates: []
            });
        }
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllAssessments,
    getAssessmentById,
    createAssessment,
    updateAssessment,
    deleteAssessment,
    getAssessmentTemplates
};

