// Persistent storage backed by libSQL / Turso (with a local SQLite file
// fallback for development). Replaces the old env-var / in-memory adapter,
// which could not persist writes on Vercel.
export { projectDB, type Project } from './database-turso.js';
