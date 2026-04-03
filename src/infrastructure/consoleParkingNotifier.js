const { ParkingNotifier } = require('../domain/parkingNotifier');

class ConsoleParkingNotifier extends ParkingNotifier {
  onEntry(ticket) {
    console.log(`[NOTIF] Bienvenue ! Ticket n°${ticket.id} - plaque ${ticket.licensePlate}`);
  }

  onExit(ticket, amount) {
    const minutes = ticket.durationMinutes(ticket.exitTime);
    console.log(`[NOTIF] Au revoir ! Ticket ${ticket.id} - montant : ${amount}€ - durée : ${minutes} min`);
  }

  onParkingFull(plate) {
    // Le code original ne faisait pas de log console pour ce cas.
  }
}

module.exports = { ConsoleParkingNotifier };
