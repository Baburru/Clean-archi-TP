const { Money } = require('./money');

class PricingRules {
  static #FREE_MINUTES = 15;
  static #RATE_STANDARD = 2.5;
  static #RATE_VIP = 1.5;
  static #RATE_ELECTRIC = 1.8;

  calculate(durationMinutes, vehicleType) {
    if (durationMinutes <= PricingRules.#FREE_MINUTES) {
      return Money.ZERO;
    }

    const billableMinutes = durationMinutes - PricingRules.#FREE_MINUTES;
    const type = (vehicleType || '').toUpperCase();
    let rate;

    if (type === 'VIP') {
      rate = PricingRules.#RATE_VIP;
    } else if (type === 'ELECTRIC') {
      rate = PricingRules.#RATE_ELECTRIC;
    } else {
      rate = PricingRules.#RATE_STANDARD;
    }

    const amount = (billableMinutes / 60) * rate;
    return new Money(amount);
  }
}

module.exports = { PricingRules };
