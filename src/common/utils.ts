import crypto from 'crypto';
import winston from 'winston';

const ENCRYPTION_ALGORITHM = 'aes-256-cbc';

export const encryptToken = (tokenToEncrypt: string): string => {
  const encryptionKey = process.env.ENCRYPTION_KEY;
  if (!encryptionKey) throw new Error('ENCRYPTION_KEY is not defined');

  const derivedKey = crypto.scryptSync(encryptionKey, 'salt', 32);
  const initializationVector = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, derivedKey, initializationVector);

  return `${initializationVector.toString('hex')}:${cipher.update(tokenToEncrypt, 'utf8', 'hex') + cipher.final('hex')}`;
};

export const decryptToken = (encryptedToken: string): string => {
  const encryptionKey = process.env.ENCRYPTION_KEY;
  if (!encryptionKey) throw new Error('ENCRYPTION_KEY is not defined');

  const [ivHex, encryptedContent] = encryptedToken.split(':');
  if (!ivHex || !encryptedContent) return encryptedToken;

  const derivedKey = crypto.scryptSync(encryptionKey, 'salt', 32);
  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, derivedKey, Buffer.from(ivHex, 'hex'));

  return decipher.update(encryptedContent, 'hex', 'utf8') + decipher.final('utf8');
};

export const logger = winston.createLogger({
  level: 'debug',
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(
      ({ level, message, timestamp, durationMs }) =>
        `${timestamp}${durationMs ? ` (${durationMs}ms)` : ''} [${level}]: ${message}`
    )
  ),
  transports: [new winston.transports.Console()],
});
