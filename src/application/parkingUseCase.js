const { randomUUID }   = require('crypto');
const { PricingRules } = require('../domain/pricingRules');
const { ParkingTicket } = require('../domain/parkingTicket');

class ParkingUseCase {

  static #MAX_SPOTS = 50;

  #repository;
  #notifier;
  #pricingRules;

  constructor(repository, notifier) {
    this.#repository   = repository;
    this.#notifier     = notifier;
    this.#pricingRules = new PricingRules();
  }

  enter(licensePlate, vehicleType = 'STANDARD') {
    if (!licensePlate || licensePlate.trim() === '') {
      throw new Error("La plaque d'immatriculation est obligatoire");
    }

    if (this.#repository.countActive() >= ParkingUseCase.#MAX_SPOTS) {
      this.#notifier.onParkingFull(licensePlate);
      return null;
    }

    const ticketId  = randomUUID().replace(/-/g, '').substring(0, 8).toUpperCase();
    const entryTime = new Date();
    
    const ticket = new ParkingTicket(ticketId, licensePlate, vehicleType, entryTime);
    
    this.#repository.save(ticket);
    this.#notifier.onEntry(ticket);

    return ticketId;
  }

  exit(ticketId) {
    const ticket = this.#repository.findById(ticketId);
    if (!ticket) {
      throw new Error(`Ticket inconnu : ${ticketId}`);
    }

    if (!ticket.isActive()) {
      throw new Error(`Ticket déjà soldé : ${ticketId}`);
    }

    const exitTime = new Date();
    const durationMinutes = ticket.durationMinutes(exitTime);
    
    const moneyCount = this.#pricingRules.calculate(durationMinutes, ticket.vehicleType);
    
    const closedTicket = ticket.close(exitTime);
    
    this.#repository.save(closedTicket);
    this.#notifier.onExit(closedTicket, moneyCount.amount);

    return moneyCount.amount;
  }

  availableSpots() {
    return ParkingUseCase.#MAX_SPOTS - this.#repository.countActive();
  }
}

module.exports = { ParkingUseCase };
