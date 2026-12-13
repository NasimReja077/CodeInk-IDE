import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    title: {
        type: String,
        default: "Untitled Project"
    },
    sandboxId: { type: String },
    lastOpenedAt: { type: Date },
},{ timestamps: true });

// The dashboard lists a user's projects, most recently changed first.
projectSchema.index({ user: 1, updatedAt: -1 });

const Project = mongoose.model('project', projectSchema);

export default Project;