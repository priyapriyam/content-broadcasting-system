const sequelize = require('../../config/database');
const User = require('./User');
const Content = require('./Content');
const ContentSlot = require('./ContentSlot');
const ContentSchedule = require('./ContentSchedule');

// Associations (Relationships between tables)

// User → Content (one teacher has many content)
User.hasMany(Content, { foreignKey: 'uploaded_by' });
Content.belongsTo(User, { foreignKey: 'uploaded_by', as: 'teacher' });

// User → Content (principal approves content)
User.hasMany(Content, { foreignKey: 'approved_by' });
Content.belongsTo(User, { foreignKey: 'approved_by', as: 'principal' });

// User → ContentSlot (one teacher has many slots)
User.hasMany(ContentSlot, { foreignKey: 'teacher_id' });
ContentSlot.belongsTo(User, { foreignKey: 'teacher_id' });

// Content → ContentSchedule
Content.hasOne(ContentSchedule, { foreignKey: 'content_id' });
ContentSchedule.belongsTo(Content, { foreignKey: 'content_id' });

// ContentSlot → ContentSchedule
ContentSlot.hasMany(ContentSchedule, { foreignKey: 'slot_id' });
ContentSchedule.belongsTo(ContentSlot, { foreignKey: 'slot_id' });

// Sync all models
const syncDatabase = async () => {
  await sequelize.sync({ alter: true });
  console.log('All tables created/updated successfully!');
};

module.exports = { sequelize, User, Content, ContentSlot, ContentSchedule, syncDatabase };
