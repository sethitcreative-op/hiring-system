/**
 * Centralized Applicant Authentication Utilities
 * Ensures applicant session is strictly validated and prevents desynced states.
 */

export function isValidApplicant(id, name) {
  if (!id || !name) return false;
  const strId = String(id).trim();
  const strName = String(name).trim();
  if (!strId || strId === 'undefined' || strId === 'null' || strId === '0') return false;
  if (!strName || strName === 'undefined' || strName === 'null') return false;
  return true;
}

export function getApplicantSession() {
  try {
    const id = localStorage.getItem('applicant_id');
    const name = localStorage.getItem('applicant_name');
    const position = localStorage.getItem('applicant_position');
    if (!isValidApplicant(id, name)) {
      // If one exists without the other, or is corrupted, clear corrupted items
      if (id !== null || name !== null || position !== null) {
        localStorage.removeItem('applicant_id');
        localStorage.removeItem('applicant_name');
        localStorage.removeItem('applicant_position');
      }
      return null;
    }
    return { 
      id: String(id).trim(), 
      name: String(name).trim(),
      position: position && String(position).trim() ? String(position).trim() : 'Agent'
    };
  } catch (err) {
    return null;
  }
}

export function clearApplicantSession() {
  try {
    localStorage.removeItem('applicant_id');
    localStorage.removeItem('applicant_name');
    localStorage.removeItem('applicant_position');
  } catch (err) {
    console.error('Error clearing session:', err);
  }
}
