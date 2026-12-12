export function guildRole(role) {
  const value = role?.trim().toLowerCase()
  return ['fundador', 'líder de gremio', 'lider de gremio'].includes(value) ? 'Fundador' : 'Miembro'
}
