// src/utils/earning-calculator.utils.ts
// Generates a random earning amount when steCheck > 0

export class EarningCalculator {
  private readonly MIN_AMOUNT = 0.001; // temp: 0.001
  private readonly MAX_AMOUNT = 0.10; // temp: 0.10

  /**
   * Calculates the earning amount:
   * - If steCheck <= 0 ? returns 0
   * - If steCheck > 0 ? returns a random number in [MIN_AMOUNT, MAX_AMOUNT]
   */
  public calculate(steCheck: number): number {
    if (steCheck <= 0) {
      console.log(`[EarningCalculator] steCheck = ${steCheck} ? amount = 0`);
      return 0;
    }

    const amount = this.MIN_AMOUNT + Math.random() * (this.MAX_AMOUNT - this.MIN_AMOUNT);
    const finalAmount = parseFloat(amount.toFixed(8));
    console.log(`[EarningCalculator] steCheck = ${steCheck} ? amount = ${finalAmount}`);
    return finalAmount;
  }
}

export default new EarningCalculator();
