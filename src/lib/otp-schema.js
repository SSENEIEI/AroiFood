import { query } from './db';

export async function ensureOtpEmailSchema() {
  try {
    await query('ALTER TABLE otp_verifications ADD COLUMN email VARCHAR(255) DEFAULT NULL AFTER id');
  } catch (error) {
    if (!error.message.includes('Duplicate column')) throw error;
  }

  try {
    await query('ALTER TABLE otp_verifications MODIFY phone VARCHAR(20) DEFAULT NULL');
  } catch (error) {
    if (!error.message.includes("Unknown column 'phone'")) throw error;
  }

  try {
    await query('ALTER TABLE otp_verifications ADD INDEX idx_email (email)');
  } catch (error) {
    if (!error.message.includes('Duplicate key name')) throw error;
  }
}

export function isLegacyOtpSchemaError(error) {
  return (
    error.message.includes("Unknown column 'email'") ||
    error.message.includes("Field 'phone' doesn't have a default value")
  );
}
