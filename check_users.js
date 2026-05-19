const { User } = require('./src/models');

const checkUsers = async () => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'name', 'email', 'role']
        });
        console.log('--- Current Users in DB ---');
        console.table(users.map(u => u.toJSON()));
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

checkUsers();
