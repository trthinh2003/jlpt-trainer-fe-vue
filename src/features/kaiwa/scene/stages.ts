import type { Scene } from 'three'
import type { PlaceId } from '../places'
import { festivalPlan } from './festivalPlan'
import type { Plan, Stage } from './plan'
import { platformPlan } from './platformPlan'
import { stationPlan } from './stationPlan'
import { templePlan } from './templePlan'

export const stages: Record<PlaceId, { plan: Plan; load: () => Promise<(scene: Scene) => Stage> }> = {
  station: { plan: stationPlan, load: async () => (await import('./street')).createStreet },
  festival: { plan: festivalPlan, load: async () => (await import('./festival')).createFestival },
  platform: { plan: platformPlan, load: async () => (await import('./platform')).createPlatform },
  temple: { plan: templePlan, load: async () => (await import('./temple')).createTemple },
}
