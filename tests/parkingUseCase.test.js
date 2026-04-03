const { ParkingUseCase } = require('../src/application/parkingUseCase');
const { TicketRepository } = require('../src/domain/ticketRepository');
const { ParkingNotifier } = require('../src/domain/parkingNotifier');
const { ParkingTicket } = require('../src/domain/parkingTicket');

class FakeNotifier extends ParkingNotifier {
  constructor() {
    super();
    this.entryCalled = false;
    this.exitCalled  = false;
    this.fullCalled = false;
  }
  onEntry(ticket)         { this.entryCalled = true; }
  onExit(ticket, amount)  { this.exitCalled  = true; }
  onParkingFull(plate)    { this.fullCalled = true; }
}

class FakeRepository extends TicketRepository {
  constructor() {
    super();
    this.store = new Map();
  }
  
  save(ticket) {
    this.store.set(ticket.id, ticket);
  }

  findById(ticketId) {
    return this.store.get(ticketId) || null;
  }

  countActive() {
    let count = 0;
    for (const ticket of this.store.values()) {
      if (ticket.isActive()) count++;
    }
    return count;
  }
}

describe('ParkingUseCase', () => {
  let repository;
  let notifier;
  let useCase;

  beforeEach(() => {
    repository = new FakeRepository();
    notifier = new FakeNotifier();
    useCase = new ParkingUseCase(repository, notifier);
  });

  // 1 Entrée normale → ticket retourné
  test('enter() sur parking non plein retourne un ticket', () => {
    const ticketId = useCase.enter('AB-123-CD', 'STANDARD');
    
    expect(ticketId).toBeTruthy();
    expect(notifier.entryCalled).toBe(true);
    expect(repository.countActive()).toBe(1);
  });

  // 2 Parking plein → null retourné
  test('enter() quand 50 véhicules présents retourne null', () => {
    for (let i = 0; i < 50; i++) {
      repository.save(new ParkingTicket(`T${i}`, `PL-${i}`, 'STANDARD', new Date()));
    }
    expect(repository.countActive()).toBe(50);

    const ticketId = useCase.enter('FULL-123', 'STANDARD');
    
    expect(ticketId).toBeNull();
    expect(notifier.fullCalled).toBe(true);
  });

  // 3 Plaque vide → exception
  test('Validation des entrées : Plaque vide lève une erreur', () => {
    expect(() => useCase.enter('', 'STANDARD')).toThrow("La plaque d'immatriculation est obligatoire");
    expect(() => useCase.enter('   ', 'STANDARD')).toThrow("La plaque d'immatriculation est obligatoire");
    expect(() => useCase.enter(null, 'STANDARD')).toThrow("La plaque d'immatriculation est obligatoire");
  });

  // 4 30 min standard → montant correct
  test('exit() avec calcul PricingRules pour 30 min (Standard)', () => {
    const fakeEntry = new Date('2025-01-01T10:00:00');
    const ticket = new ParkingTicket('TICKET-1', 'AB-123', 'STANDARD', fakeEntry);
    repository.save(ticket);
    
    jest.useFakeTimers().setSystemTime(new Date('2025-01-01T10:30:00'));
    
    const amount = useCase.exit('TICKET-1');
    jest.useRealTimers();
    
    expect(amount).toBe(0.63);
    expect(notifier.exitCalled).toBe(true);
    expect(repository.countActive()).toBe(0);
  });

  // 5 < 15 min → 0€ (franchise)
  test('exit() dans la franchise (< 15 min) retourne 0€', () => {
    const fakeEntry = new Date('2025-01-01T10:00:00');
    const ticket = new ParkingTicket('TICKET-FRANCHISE', 'AB-124', 'VIP', fakeEntry);
    repository.save(ticket);
    
    jest.useFakeTimers().setSystemTime(new Date('2025-01-01T10:14:00'));
    
    const amount = useCase.exit('TICKET-FRANCHISE');
    jest.useRealTimers();
    
    expect(amount).toBe(0);
  });

  // 6 Ticket inconnu → exception
  test('exit() avec ID invalide lève une erreur', () => {
    expect(() => useCase.exit('INCONNU')).toThrow('Ticket inconnu : INCONNU');
  });
});
