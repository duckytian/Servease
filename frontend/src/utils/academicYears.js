export function getAcademicYears() {
  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()
  const startYear = month >= 8 ? year : year - 1

  const years = []
  for (let i = 0; i <= 5; i++) {
    const y = startYear - i
    years.push(`${y} - ${y + 1}`)
  }
  return years
}

export function getCurrentAcademicYear() {
  return getAcademicYears()[0]
}