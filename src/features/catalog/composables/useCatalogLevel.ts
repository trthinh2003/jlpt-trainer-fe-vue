import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { JlptLevel } from '@/shared/types/api'

const levels = [JlptLevel.N5, JlptLevel.N4, JlptLevel.N3, JlptLevel.N2, JlptLevel.N1]

export function useCatalogLevel() {
  const route = useRoute()
  const readLevel = () => levels.find(level => String(level) === route.query.level) ?? ''
  const level = ref<JlptLevel | ''>(readLevel())
  watch(() => route.query.level, () => { level.value = readLevel() })
  return { levels, level }
}
