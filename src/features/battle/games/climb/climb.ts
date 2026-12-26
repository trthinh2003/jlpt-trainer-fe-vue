export const hearts = 5

/** Every wrong answer costs 20 health, which is one heart. */
export const heartsOf = (health: readonly number[]) => Math.ceil(health[0] / 20)
