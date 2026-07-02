const { body } = require('express-validator');

const subjectValidation = [
  body('name').trim().notEmpty().withMessage('Subject name is required'),
  body('subjectType').optional().isIn(['Theory', 'Laboratory', 'Project', 'Workshop', 'Seminar']).withMessage('Invalid subject type'),
];

const attendanceValidation = [
  body('attendedClasses')
    .exists().withMessage('attendedClasses is required')
    .isFloat({ min: 0 })
    .withMessage('attendedClasses must be a non-negative number'),
];

module.exports = { subjectValidation, attendanceValidation };
