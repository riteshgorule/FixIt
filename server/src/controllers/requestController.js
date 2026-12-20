const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const {
  MaintenanceRequest,
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
  REQUEST_STATUSES,
} = require('../models/MaintenanceRequest');
const { User } = require('../models/User');

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
    return true;
  }
  return false;
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function canAccessRequest(requestDoc, user) {
  if (user.role === 'staff') return true;
  const ownerId = requestDoc.createdBy?._id
    ? requestDoc.createdBy._id.toString()
    : requestDoc.createdBy?.toString();
  return ownerId === user._id.toString();
}

async function createRequest(req, res, next) {
  try {
    if (handleValidation(req, res)) return;

    const {
      title,
      description,
      category,
      priority = 'Medium',
      location = 'Main Campus',
    } = req.body;

    const requestDoc = await MaintenanceRequest.create({
      title,
      description,
      category,
      priority,
      status: 'Pending',
      location: location.trim() || 'Main Campus',
      createdBy: req.user._id,
      activityHistory: [
        {
          action: 'Request created',
          status: 'Pending',
          actor: req.user._id,
          actorName: req.user.name,
          actorRole: req.user.role,
          note: `Submitted with ${priority} priority in ${category}.`,
          timestamp: new Date(),
        },
      ],
    });

    const populated = await MaintenanceRequest.findById(requestDoc._id)
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department');

    return res.status(201).json({ request: populated || requestDoc });
  } catch (err) {
    return next(err);
  }
}

async function getRequests(req, res, next) {
  try {
    const { status, category, priority, search } = req.query;
    const filter = {};

    if (req.user.role !== 'staff') {
      filter.createdBy = req.user._id;
    }

    if (status && status !== 'All') {
      if (!REQUEST_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid status filter' });
      }
      filter.status = status;
    }

    if (category && category !== 'All') {
      if (!REQUEST_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: 'Invalid category filter' });
      }
      filter.category = category;
    }

    if (priority && priority !== 'All') {
      if (!REQUEST_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: 'Invalid priority filter' });
      }
      filter.priority = priority;
    }

    if (search && search.trim()) {
      const term = search.trim();
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      const orClauses = [{ title: regex }, { ticketId: regex }];
      if (isValidObjectId(term)) {
        orClauses.push({ _id: term });
      }
      filter.$or = orClauses;
    }

    const requests = await MaintenanceRequest.find(filter)
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department')
      .sort({ updatedAt: -1 });

    return res.status(200).json({ requests });
  } catch (err) {
    return next(err);
  }
}

async function getRequestById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const requestDoc = await MaintenanceRequest.findById(id)
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department');

    if (!requestDoc) {
      return res.status(404).json({ message: 'Maintenance request not found' });
    }

    if (!canAccessRequest(requestDoc, req.user)) {
      return res.status(403).json({ message: 'Forbidden: you can only view your own requests' });
    }

    return res.status(200).json({ request: requestDoc });
  } catch (err) {
    return next(err);
  }
}

async function assignRequest(req, res, next) {
  try {
    if (handleValidation(req, res)) return;

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const requestDoc = await MaintenanceRequest.findById(id);
    if (!requestDoc) {
      return res.status(404).json({ message: 'Maintenance request not found' });
    }

    const { staffId } = req.body;
    let assignee = null;

    if (staffId) {
      if (!isValidObjectId(staffId)) {
        return res.status(400).json({ message: 'Invalid staff user ID' });
      }
      assignee = await User.findById(staffId);
      if (!assignee || assignee.role !== 'staff') {
        return res.status(400).json({ message: 'Assigned user must be a valid staff member' });
      }
    }

    requestDoc.assignedTo = assignee ? assignee._id : null;
    if (assignee && requestDoc.status === 'Pending') {
      requestDoc.status = 'Assigned';
    }

    requestDoc.activityHistory.push({
      action: assignee ? 'Staff assigned' : 'Assignment cleared',
      status: requestDoc.status,
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      note: assignee
        ? `Assigned to ${assignee.name}${assignee.department ? ` (${assignee.department})` : ''}.`
        : 'Staff assignment removed.',
      timestamp: new Date(),
    });

    await requestDoc.save();

    const populated = await MaintenanceRequest.findById(requestDoc._id)
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department');

    return res.status(200).json({ request: populated || requestDoc });
  } catch (err) {
    return next(err);
  }
}

async function updateRequestStatus(req, res, next) {
  try {
    if (handleValidation(req, res)) return;

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const requestDoc = await MaintenanceRequest.findById(id);
    if (!requestDoc) {
      return res.status(404).json({ message: 'Maintenance request not found' });
    }

    const { status, note = '' } = req.body;
    const previousStatus = requestDoc.status;
    requestDoc.status = status;

    if ((status === 'Resolved' || status === 'Rejected') && note.trim()) {
      requestDoc.resolutionNotes = note.trim();
    }

    requestDoc.activityHistory.push({
      action: 'Status updated',
      status,
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      note: note.trim() || `Status changed from ${previousStatus} to ${status}.`,
      timestamp: new Date(),
    });

    await requestDoc.save();

    const populated = await MaintenanceRequest.findById(requestDoc._id)
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department');

    return res.status(200).json({ request: populated || requestDoc });
  } catch (err) {
    return next(err);
  }
}

async function saveResolutionNotes(req, res, next) {
  try {
    if (handleValidation(req, res)) return;

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const requestDoc = await MaintenanceRequest.findById(id);
    if (!requestDoc) {
      return res.status(404).json({ message: 'Maintenance request not found' });
    }

    const { resolutionNotes } = req.body;
    requestDoc.resolutionNotes = resolutionNotes.trim();
    requestDoc.activityHistory.push({
      action: 'Resolution notes updated',
      status: requestDoc.status,
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      note: resolutionNotes.trim(),
      timestamp: new Date(),
    });

    await requestDoc.save();

    const populated = await MaintenanceRequest.findById(requestDoc._id)
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department');

    return res.status(200).json({ request: populated || requestDoc });
  } catch (err) {
    return next(err);
  }
}

async function addComment(req, res, next) {
  try {
    if (handleValidation(req, res)) return;

    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const requestDoc = await MaintenanceRequest.findById(id);
    if (!requestDoc) {
      return res.status(404).json({ message: 'Maintenance request not found' });
    }

    const { text } = req.body;
    const trimmed = text.trim();

    requestDoc.comments.push({
      text: trimmed,
      author: req.user._id,
      authorName: req.user.name,
      authorRole: req.user.role,
    });

    requestDoc.activityHistory.push({
      action: 'Comment added',
      status: requestDoc.status,
      actor: req.user._id,
      actorName: req.user.name,
      actorRole: req.user.role,
      note: trimmed,
      timestamp: new Date(),
    });

    await requestDoc.save();

    const populated = await MaintenanceRequest.findById(requestDoc._id)
      .populate('createdBy', 'name email role department')
      .populate('assignedTo', 'name email role department');

    return res.status(201).json({ request: populated || requestDoc });
  } catch (err) {
    return next(err);
  }
}

async function getCommentsAndHistory(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const requestDoc = await MaintenanceRequest.findById(id).select(
      'createdBy comments activityHistory'
    );
    if (!requestDoc) {
      return res.status(404).json({ message: 'Maintenance request not found' });
    }

    if (!canAccessRequest(requestDoc, req.user)) {
      return res
        .status(403)
        .json({ message: 'Forbidden: you can only view comments on your own requests' });
    }

    return res.status(200).json({
      comments: requestDoc.comments,
      activityHistory: requestDoc.activityHistory,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createRequest,
  getRequests,
  getRequestById,
  assignRequest,
  updateRequestStatus,
  saveResolutionNotes,
  addComment,
  getCommentsAndHistory,
};
