const mongoose = require('mongoose');

const REQUEST_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Furniture',
  'Classroom Equipment',
  'Sanitation',
  'HVAC',
];

const REQUEST_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const REQUEST_STATUSES = [
  'Pending',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
];

const commentSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    authorRole: {
      type: String,
      enum: ['user', 'staff'],
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const activityEntrySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      required: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorName: {
      type: String,
      required: true,
      trim: true,
    },
    actorRole: {
      type: String,
      enum: ['user', 'staff'],
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const maintenanceRequestSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: REQUEST_CATEGORIES,
        message: 'Invalid maintenance category',
      },
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: {
        values: REQUEST_PRIORITIES,
        message: 'Invalid priority level',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: REQUEST_STATUSES,
        message: 'Invalid request status',
      },
      default: 'Pending',
    },
    location: {
      type: String,
      trim: true,
      default: 'Main Campus',
      maxlength: [200, 'Location cannot exceed 200 characters'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    resolutionNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Resolution notes cannot exceed 2000 characters'],
    },
    comments: [commentSchema],
    activityHistory: [activityEntrySchema],
  },
  {
    timestamps: true,
  }
);

maintenanceRequestSchema.pre('save', function ensureTicketId() {
  if (!this.ticketId) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const timePart = String(Date.now()).slice(-3);
    this.ticketId = `FX-${timePart}${suffix}`;
  }
});

const MaintenanceRequest = mongoose.model('MaintenanceRequest', maintenanceRequestSchema);

module.exports = {
  MaintenanceRequest,
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
  REQUEST_STATUSES,
};
