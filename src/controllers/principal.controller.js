const { Content, User } = require('../models');

// Get all pending content for approval
const getPendingContent = async (req, res) => {
    try {
        const pendingContent = await Content.findAll({
            where: { status: 'pending' },
            include: [{
                model: User,
                as: 'teacher',
                attributes: ['name', 'email']
            }],
            order: [['created_at', 'ASC']]
        });

        return res.status(200).json({
            success: true,
            data: pendingContent
        });
    } catch (error) {
        console.error("Error in getPendingContent:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

// Approve content
const approveContent = async (req, res) => {
    try {
        const { id } = req.params;

        const content = await Content.findByPk(id);
        if (!content) {
            return res.status(404).json({
                success: false,
                message: "Content not found."
            });
        }

        content.status = 'approved';
        content.approved_by = req.user.id;
        content.approved_at = new Date();
        await content.save();

        return res.status(200).json({
            success: true,
            message: "Content approved successfully.",
            data: content
        });
    } catch (error) {
        console.error("Error in approveContent:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

// Reject content
const rejectContent = async (req, res) => {
    try {
        const { id } = req.params;
        const { rejection_reason } = req.body;

        if (!rejection_reason) {
            return res.status(400).json({
                success: false,
                message: "Rejection reason is required."
            });
        }

        const content = await Content.findByPk(id);
        if (!content) {
            return res.status(404).json({
                success: false,
                message: "Content not found."
            });
        }

        content.status = 'rejected';
        content.rejection_reason = rejection_reason;
        content.approved_by = req.user.id;
        await content.save();

        return res.status(200).json({
            success: true,
            message: "Content rejected successfully.",
            data: content
        });
    } catch (error) {
        console.error("Error in rejectContent:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

module.exports = {
    getPendingContent,
    approveContent,
    rejectContent
};
