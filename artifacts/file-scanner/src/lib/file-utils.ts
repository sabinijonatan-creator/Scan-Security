const ANALYSIS_CHUNK_SIZE = 5 * 1024 * 1024; // 5MB max chunk sent for analysis

/**
 * Reads a File object (or a 5MB leading chunk for large files) and converts
 * its content to a Base64 encoded string. Strips the "data:...;base64," prefix.
 */
export async function fileToBase64(file: File): Promise<string> {
  const blob = file.size > ANALYSIS_CHUNK_SIZE ? file.slice(0, ANALYSIS_CHUNK_SIZE) : file;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error("Failed to read file as base64"));
      }
    };
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Formats bytes into a human-readable string.
 */
export function formatBytes(bytes: number, decimals = 2): string {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}
