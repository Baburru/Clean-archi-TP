const { TicketRepository } = require('../domain/ticketRepository');

class InMemoryTicketRepository extends TicketRepository {
  #store = new Map();

  save(ticket) {
    this.#store.set(ticket.id, ticket);
  }

  findById(ticketId) {
    return this.#store.get(ticketId) || null;
  }

  countActive() {
    let count = 0;
    for (const ticket of this.#store.values()) {
      if (ticket.isActive()) {
        count++;
      }
    }
    return count;
  }
}

module.exports = { InMemoryTicketRepository };
