class ParkingNotifier {
  onEntry(ticket) {
    throw new Error('Not implemented');
  }

  onExit(ticket, amount) {
    throw new Error('Not implemented');
  }

  onParkingFull(plate) {
    throw new Error('Not implemented');
  }
}

module.exports = { ParkingNotifier };
