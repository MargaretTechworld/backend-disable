const { User } = require('../models');
const { sequelize } = require('../models');

// Logger utility for consistent logging
const logger = {
  info: (message, data = {}) => {
    console.info('Script Info:', {
      script: 'getUserPassword',
      message,
      ...data,
      timestamp: new Date().toISOString()
    });
  },
  debug: (message, data = {}) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug('Script Debug:', {
        script: 'getUserPassword',
        message,
        ...data,
        timestamp: new Date().toISOString()
      });
    }
  },
  error: (message, error, data = {}) => {
    console.error('Script Error:', {
      script: 'getUserPassword',
      message,
      error: error?.message || error,
      stack: error?.stack,
      ...data,
      timestamp: new Date().toISOString()
    });
  },
  table: (data, columns) => {
    if (process.env.NODE_ENV === 'development') {
      console.table(data, columns);
    } else {
      logger.info('Tabular data', { data, columns });
    }
  },
  warn: (message, data = {}) => {
    console.warn('Script Warning:', {
      script: 'getUserPassword',
      message,
      ...data,
      timestamp: new Date().toISOString()
    });
  }
};

async function getUserPassword(email) {
  try {
    logger.info('Starting to get user password hash', {
      operation: 'get-user-password',
      targetEmail: email
    });
    
    await sequelize.authenticate();
    logger.info('Database connection established');
    
    const user = await User.scope('withPassword').findOne({
      where: { email },
      raw: true
    });
    
    logger.info(`Looking up user`, { email });
    
    if (!user) {
      logger.warn('User not found', { email });
      return;
    }
    
    logger.info('Found user password hash', {
      userId: user.id,
      email: user.email,
      passwordHash: user.password ? `${user.password.substring(0, 10)}...` : 'null',
      passwordLength: user.password ? user.password.length : 0
    });
    
    logger.table([{
      id: user.id,
      email: user.email,
      hasPassword: !!user.password,
      passwordHash: user.password ? '***' : 'none',
      role: user.role,
      isActive: user.isActive,
      lastLogin: user.lastLogin
    }], ['id', 'email', 'hasPassword', 'passwordHash', 'role', 'isActive', 'lastLogin']);
    
  } catch (error) {
    logger.error('Failed to get user password', error, {
      step: 'get-user-password',
      email
    });
  } finally {
    await sequelize.close();
    logger.info('Get user password operation completed', {
      status: 'completed',
      timestamp: new Date().toISOString()
    });
  }
}

// Get email from command line argument or use default
const email = process.argv[2] || 'margarettechwld@gmail.com';
getUserPassword(email);
