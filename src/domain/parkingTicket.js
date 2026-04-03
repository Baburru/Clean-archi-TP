class ParkingTicket {
  #id;
  #licensePlate;
  #vehicleType;
  #entryTime;
  #exitTime;

  constructor(id, licensePlate, vehicleType, entryTime, exitTime = null) {
    this.#id = id;
    this.#licensePlate = licensePlate;
    this.#vehicleType = vehicleType;
    this.#entryTime = entryTime;
    this.#exitTime = exitTime;
    Object.freeze(this);
  }

  get id() { return this.#id; }
  get licensePlate() { return this.#licensePlate; }
  get vehicleType() { return this.#vehicleType; }
  get entryTime() { return this.#entryTime; }
  get exitTime() { return this.#exitTime; }

  isActive() {
    return this.#exitTime === null;
  }

  close(exitTime) {
    return new ParkingTicket(
      this.#id,
      this.#licensePlate,
      this.#vehicleType,
      this.#entryTime,
      exitTime
    );
  }

  durationMinutes(reference) {
    return Math.floor((reference - this.#entryTime) / 60000);
  }
}

module.exports = { ParkingTicket };
