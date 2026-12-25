/** Khỉ leo cây replays a battle as a climb, so the server keeps one set of rules. */
export const topRung = 10
export const hearts = 5

/** Every 10 damage dealt is one branch. A three-answer combo deals 20, which is a two-branch leap. */
export const rungOf = (health: readonly number[]) => Math.round((100 - health[1]) / 10)

/** Every wrong answer costs 20 health, which is one heart. */
export const heartsOf = (health: readonly number[]) => Math.ceil(health[0] / 20)
