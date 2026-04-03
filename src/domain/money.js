class Money {
  #amount;

  static ZERO = new Money(0);

  constructor(amount) {
    if (amount < 0) throw new Error(`Un montant ne peut pas être négatif : ${amount}`);
    this.#amount = amount;
    Object.freeze(this);
  }

  get amount() {
    return Math.round(this.#amount * 100) / 100;
  }

  add(other) {
    return new Money(this.#amount + other.#amount);
  }

  toString() {
    return `${this.amount.toFixed(2)}€`;
  }
}

module.exports = { Money };
