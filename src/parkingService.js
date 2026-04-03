const { randomUUID } = require('crypto');

/**
 * Service de gestion d'un parking payant.
 * TODO : ce code a besoin d'un sérieux refactoring.
 */
class ParkingService {

  // ---- "base de données" en mémoire ----
  #tickets   = new Map();   // ticketId -> { licensePlate, vehicleType, entryTime, exitTime }
  #auditLog  = [];
  #usedSpots = 0;

  // ---- constantes ----
  static #MAX_SPOTS      = 50;
  static #FREE_MINUTES   = 15;
  static #RATE_STANDARD  = 2.5;
  static #RATE_VIP       = 1.5;
  static #RATE_ELECTRIC  = 1.8;

  /**
   * Fait entrer une voiture dans le parking.
   * Retourne l'identifiant du ticket ou null si le parking est plein.
   */
  enter(licensePlate, vehicleType = 'STANDARD') {
    if (!licensePlate || licensePlate.trim() === '') {
      throw new Error('La plaque d\\'immatriculation est obligatoire');
    }

    if (this.#usedSpots >= ParkingService.#MAX_SPOTS) {
      this.#auditLog.push(`${new Date().toISOString()} | FULL | ${licensePlate}`);
      return null;
    }

    const ticketId  = randomUUID().replace(/-/g, '').substring(0, 8).toUpperCase();
    const entryTime = new Date();
    this.#tickets.set(ticketId, { licensePlate, vehicleType, entryTime, exitTime: null });
    this.#usedSpots++;

    this.#auditLog.push(`${entryTime.toISOString()} | ENTRY | ${licensePlate} | ticket=${ticketId}`);
    console.log(`[NOTIF] Bienvenue ! Ticket n°${ticketId} - plaque ${licensePlate}`);

    return ticketId;
  }

  /**
   * Calcule le montant dû et fait sortir une voiture.
   * Retourne le montant arrondi à 2 décimales, ou -1 si le ticket est invalide.
   */
  exit(ticketId) {
    if (!ticketId || !this.#tickets.has(ticketId)) {
      console.error(`[ERREUR] Ticket inconnu : ${ticketId}`);
      return -1;
    }

    const ticket = this.#tickets.get(ticketId);
    if (ticket.exitTime !== null) {
      console.error(`[ERREUR] Ticket déjà soldé : ${ticketId}`);
      return -1;
    }

    const exitTime = new Date();
    const minutes  = Math.floor((exitTime - ticket.entryTime) / 60000);

    let amount = 0;
    if (minutes > ParkingService.#FREE_MINUTES) {
      const billableMinutes = minutes - ParkingService.#FREE_MINUTES;
      let rate;
      const type = (ticket.vehicleType || '').toUpperCase();
      if      (type === 'VIP')      rate = ParkingService.#RATE_VIP;
      else if (type === 'ELECTRIC') rate = ParkingService.#RATE_ELECTRIC;
      else                          rate = ParkingService.#RATE_STANDARD;
      amount = Math.round((billableMinutes / 60) * rate * 100) / 100;
    }

    ticket.exitTime = exitTime;
    this.#usedSpots--;

    console.log(`[NOTIF] Au revoir ! Ticket ${ticketId} - montant : ${amount}€ - durée : ${minutes} min`);
    this.#auditLog.push(`${exitTime.toISOString()} | EXIT | ${ticket.licensePlate} | ${amount}€`);

    return amount;
  }

  /**
   * Retourne le nombre de places disponibles.
   */
  availableSpots() {
    return ParkingService.#MAX_SPOTS - this.#usedSpots;
  }

  /**
   * Retourne une copie de l'audit log (pour les rapports).
   */
  getAuditLog() {
    return [...this.#auditLog];
  }
}

module.exports = { ParkingService };
