// Public price visibility for training.
//
// Course fees stay in lib/pricing.ts because checkout, payments and admin use
// them. Public pages show fees and the Mobile Money checkout CTAs only when
// SHOW_TRAINING_PRICES=true (server-only, read at request/revalidate time).
// The default is off: training is PECB training, priced by quote.

export function showTrainingPrices(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.SHOW_TRAINING_PRICES?.trim().toLowerCase() === "true";
}
