export const PERSON_NAME_PATTERN = /^[\p{L}]+(?:[\p{L}\s'-]*[\p{L}])?$/u

export function isValidPersonName(value) {
  return PERSON_NAME_PATTERN.test(value.trim())
}

export function sanitizePersonNameInput(value) {
  return value.replace(/[^\p{L}\s'-]/gu, '')
}
