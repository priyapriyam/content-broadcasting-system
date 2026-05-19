const { User } = require('./src/models');
const bcrypt = require('bcryptjs');

const resetPassword = async () => {
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);
        
        const [updated] = await User.update(
            { password_hash: hashedPassword },
            { where: { email: 'principal@school.com' } }
        );

        if (updated) {
            console.log('Successfully reset password for principal@school.com to: password123');
        } else {
            console.log('User not found!');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
};

resetPassword();
