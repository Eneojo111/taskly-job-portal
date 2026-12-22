const formatLog = (level, message, metadata = {}) => {
  const timestamp = new Date().toISOString();

  if (process.env.NODE_ENV === "production") {
    return JSON.stringify({
      timestamp,
      level,
      message,
      ...metadata,
    });
  }

  const details =
    Object.keys(metadata).length > 0
      ? ` ${JSON.stringify(metadata)}`
      : "";

  return `[${timestamp}] ${level.toUpperCase()}: ${message}${details}`;
};

const writeLog = (level, message, metadata = {}) => {
  const output = formatLog(level, message, metadata);

  if (level === "error") {
    console.error(output);
    return;
  }

  if (level === "warn") {
    console.warn(output);
    return;
  }

  console.log(output);
};

const logger = {
  info(message, metadata = {}) {
    writeLog("info", message, metadata);
  },

  warn(message, metadata = {}) {
    writeLog("warn", message, metadata);
  },

  error(message, metadata = {}) {
    writeLog("error", message, metadata);
  },

  http(message, metadata = {}) {
    writeLog("http", message, metadata);
  },
};

export default logger;