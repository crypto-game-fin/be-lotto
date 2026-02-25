export default () => ({
  defaultBaseRate: {
    usd: process.env.DEFAULT_BASE_RATE_USD || '1',
    vnd: process.env.DEFAULT_BASE_RATE_VND || '25400',
  },

  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: process.env.CORS_METHODS || 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: process.env.CORS_PREFLIGHT_CONTINUE || false,
    optionsSuccessStatus: process.env.CORS_OPTIONS_SUCCESS_STATUS || 204,
  },

  port: parseInt(process.env.APP_PORT, 10) || 3005,

  database: {
    name: process.env.DB_NAME || 'lotto',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    user: process.env.DB_USER || 'lotto-service',
    pass: process.env.DB_PASS || 'word-pass-for-service-lotto',
  },

  httpTimeout: process.env.HTTP_TIMEOUT || 5000,
  httpMaxRedirects: process.env.HTTP_MAX_REDIRECTS || 5,

  redis: {
    keyNameBase: process.env.REDIS_KEY_NAME_BASE || 'lotto-service',
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || 'myrediswordpass',
  },

  rmq: {
    maintainPeriodInMin: parseInt(process.env.RMQ_MAINTAIN_PERIOD) || 10,
    expiration: process.env.RMQ_MESSAGE_EXPIRATION || 10,
    host: process.env.RMQ_HOST || 'localhost',
    port: parseInt(process.env.RMQ_PORT, 10) || 5672,
    user: process.env.RMQ_USER || 'myrmqseru',
    password: process.env.RMQ_PASSWORD || 'myrmqwordpass',
  },

  lottoResultsApi: {
    northVn: 'https://xskt.com.vn/rss-feed/mien-bac-xsmb.rss',
    middleVn: 'https://xskt.com.vn/rss-feed/mien-trung-xsmt.rss',
    southVn: 'https://xskt.com.vn/rss-feed/mien-nam-xsmn.rss',
  },

  timeToCreateNewSession: {
    minute: process.env.MINUTE_TO_CREATE_NEW_SESSION || '0',
    hour: process.env.HOUR_TO_CREATE_NEW_SESSION || '19',
  },

  timeToCloseNorthVn: {
    minute: process.env.MINUTE_TO_CLOSE_NORTH_VN || '0',
    hour: process.env.HOUR_TO_CLOSE_NORTH_VN || '18',
  },

  timeToCloseMiddleVn: {
    minute: process.env.MINUTE_TO_CLOSE_MIDDLE_VN || '0',
    hour: process.env.HOUR_TO_CLOSE_MIDDLE_VN || '17',
  },

  timeToCloseSouthVn: {
    minute: process.env.MINUTE_TO_CLOSE_SOUTH_VN || '0',
    hour: process.env.HOUR_TO_CLOSE_SOUTH_VN || '16',
  },

  updateResultsIntervalMinutes:
    parseFloat(process.env.UPDATE_RESULTS_INTERVAL_MINUTES) || 10,

  timeToUpdateNorthResults: {
    minute: process.env.MINUTE_TO_UPDATE_NORTH_RESULTS || '35',
    hour: process.env.HOUR_TO_UPDATE_NORTH_RESULTS || '18',
  },

  timeToUpdateMiddleResults: {
    minute: process.env.MINUTE_TO_UPDATE_MIDDLE_RESULTS || '35',
    hour: process.env.HOUR_TO_UPDATE_MIDDLE_RESULTS || '17',
  },

  timeToUpdateSouthResults: {
    minute: process.env.MINUTE_TO_UPDATE_SOUTH_RESULTS || '35',
    hour: process.env.HOUR_TO_UPDATE_SOUTH_RESULTS || '16',
  },

  dependencies: {
    credits: {
      hostname:
        process.env.CREDITS_HOSTNAME || process.env.DOMAIN || 'localhost',
      path: process.env.CREDITS_PATH || 'credit-service',
      port: parseInt(process.env.CREDITS_APP_PORT) || 3004,
    },
  },
});
