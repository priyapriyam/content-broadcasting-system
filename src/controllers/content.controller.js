const { Content } = require('../models');

const uploadContent = async (req, res) => {
    try {
        const { title, subject, description, start_time, end_time, rotation_duration } = req.body;
        const file = req.file;
        const errors = [];
        // 1. Validation
        if (!title) errors.push("Title is required");
        if (!subject) errors.push("Subject is required");
        if (!file) errors.push("File is required");

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                errors
            });
        }
        // 2. Create Content Entry
        const content = await Content.create({
            title,
            subject,
            description,
            file_url: file.path,
            file_type: file.mimetype,
            file_size: file.size,
            uploaded_by: req.user.id,
            status: 'pending', // Always pending until principal approves
            start_time: start_time ? new Date(start_time) : null,
            end_time: end_time ? new Date(end_time) : null,
            rotation_duration: rotation_duration ? parseInt(rotation_duration) : null
        });

        return res.status(201).json({
            success: true,
            message: "Content uploaded successfully and is pending approval.",
            data: content
        });

    } catch (error) {
        console.error("Error in uploadContent:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

const getTeacherContentStatus = async (req, res) => {
    try {
        const contents = await Content.findAll({
            where: { uploaded_by: req.user.id },
            order: [['created_at', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            data: contents
        });

    } catch (error) {
        console.error("Error in getTeacherContentStatus:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

module.exports = {
    uploadContent,
    getTeacherContentStatus
};
