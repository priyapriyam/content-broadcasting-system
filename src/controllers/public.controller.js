const { Content, User } = require('../models');
const { Op } = require('sequelize');

const getBroadcastContent = async (req, res) => {
    try {
        const { subject } = req.query;
        const now = new Date();

        // 1. Build Query
        const whereClause = {
            status: 'approved',
            start_time: {
                [Op.lte]: now // start_time <= now
            },
            end_time: {
                [Op.gte]: now // end_time >= now
            }
        };

        if (subject) {
            whereClause.subject = subject;
        }

        // 2. Fetch all potentially active content
        // Note: Sequelize Op.lte/gte will naturally exclude NULL times, 
        // which respects the "Approved but not scheduled" edge case.
        const allActiveContent = await Content.findAll({
            where: whereClause,
            include: [{
                model: User,
                as: 'teacher',
                attributes: ['name']
            }],
            order: [['subject', 'ASC'], ['id', 'ASC']]
        });

        if (allActiveContent.length === 0) {
            return res.status(200).json({
                success: true,
                count: 0,
                data: []
            });
        }

        // 3. Group by subject and apply rotation logic
        const groupedBySubject = allActiveContent.reduce((acc, item) => {
            if (!acc[item.subject]) {
                acc[item.subject] = [];
            }
            acc[item.subject].push(item);
            return acc;
        }, {});

        const finalBroadcastList = [];
        const currentTimeSeconds = Math.floor(Date.now() / 1000);

        Object.keys(groupedBySubject).forEach(subj => {
            const items = groupedBySubject[subj];

            // Calculate total cycle duration for this subject
            // Safeguard: Default to 30s and ensure at least 1s to prevent division by zero
            const totalCycle = items.reduce((sum, item) => {
                const duration = Math.max(item.rotation_duration || 30, 1);
                return sum + duration;
            }, 0);

            // Determine active content based on current time
            let timeInCycle = currentTimeSeconds % totalCycle;
            let activeItem = items[0]; // Fallback

            let accumulatedTime = 0;
            for (const item of items) {
                const duration = Math.max(item.rotation_duration || 30, 1);
                if (timeInCycle >= accumulatedTime && timeInCycle < accumulatedTime + duration) {
                    activeItem = item;
                    break;
                }
                accumulatedTime += duration;
            }

            finalBroadcastList.push(activeItem);
        });

        return res.status(200).json({
            success: true,
            count: finalBroadcastList.length,
            data: finalBroadcastList
        });

    } catch (error) {
        console.error("Error in getBroadcastContent:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
};

module.exports = {
    getBroadcastContent
};
