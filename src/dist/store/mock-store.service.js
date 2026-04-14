"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockStoreService = void 0;
const common_1 = require("@nestjs/common");
const mock_data_1 = require("./mock-data");
let MockStoreService = class MockStoreService {
    demoAccounts = mock_data_1.demoAccountSeeds.map((item) => ({ ...item }));
    reservations = mock_data_1.reservationSeeds.map((item) => ({ ...item }));
    customers = mock_data_1.customerSeeds.map((item) => ({ ...item }));
    services = mock_data_1.serviceSeeds.map((item) => ({ ...item }));
    locations = mock_data_1.locationSeeds.map((item) => ({ ...item }));
    getDemoAccounts() {
        return this.demoAccounts.map((account) => ({ ...account }));
    }
    login(body) {
        const email = this.readRequiredString(body.email, 'email');
        const password = this.readRequiredString(body.password, 'password');
        const match = this.demoAccounts.find((account) => account.email.toLowerCase() === email.trim().toLowerCase() &&
            account.password === password);
        if (!match) {
            throw new common_1.UnauthorizedException('Credenciales invalidas para el entorno mock.');
        }
        return {
            mode: 'mock',
            token: `mock-${match.id.toLowerCase()}`,
            user: {
                id: match.id,
                name: match.name,
                role: match.role,
                email: match.email,
            },
        };
    }
    getDashboard() {
        const completed = this.reservations.filter((item) => item.status === 'completada').length;
        const active = this.reservations.filter((item) => item.status === 'en proceso').length;
        const pendingPayments = this.reservations.filter((item) => item.payment === 'Pendiente').length;
        const pendingCollection = this.reservations.reduce((sum, item) => {
            return item.payment === 'Pendiente' || item.payment === 'Facturar' ? sum + item.ticket : sum;
        }, 0);
        const revenueToday = this.reservations.reduce((sum, item) => {
            return item.status === 'no show' ? sum : sum + item.ticket;
        }, 0);
        const noShows = this.reservations.filter((item) => item.status === 'no show').length;
        return {
            summary: {
                reservationsToday: this.reservations.length,
                activeNow: active,
                completedToday: completed,
                pendingPayments,
                pendingCollection,
                revenueToday,
                avgTicket: Math.round(revenueToday / Math.max(this.reservations.length - noShows, 1)),
                noShowRate: `${Math.round((noShows / Math.max(this.reservations.length, 1)) * 100)}%`,
            },
            sidebarStats: [
                { label: 'Reservas', value: String(this.reservations.length) },
                { label: 'Cobros', value: String(pendingPayments) },
                { label: 'Sedes', value: String(this.locations.length) },
                { label: 'Clientes', value: String(this.customers.length) },
            ],
            alerts: [...mock_data_1.financeAlerts],
            charts: {
                dashboardTrend: mock_data_1.dashboardTrendSeeds.map((item) => ({ ...item })),
                weeklyCashTrend: mock_data_1.weeklyCashTrendSeeds.map((item) => ({ ...item })),
                channelMix: mock_data_1.channelMixSeeds.map((item) => ({ ...item })),
                statusMix: mock_data_1.statusMixSeeds.map((item) => ({ ...item })),
                paymentMix: mock_data_1.paymentMixSeeds.map((item) => ({ ...item })),
            },
        };
    }
    getReservationFilters() {
        return {
            statusOptions: ['todas', ...new Set(this.reservations.map((item) => item.status))],
            locationOptions: ['todas', ...new Set(this.reservations.map((item) => item.location))],
        };
    }
    getReservations(filters) {
        const normalizedSearch = filters.search?.trim().toLowerCase() ?? '';
        const status = this.normalizeFilter(filters.status);
        const location = this.normalizeFilter(filters.location);
        const data = this.reservations
            .filter((item) => {
            const matchesStatus = !status || item.status === status;
            const matchesLocation = !location || item.location === location;
            const haystack = `${item.customer} ${item.vehicle} ${item.plate} ${item.id}`.toLowerCase();
            const matchesSearch = normalizedSearch === '' || haystack.includes(normalizedSearch);
            return matchesStatus && matchesLocation && matchesSearch;
        })
            .map((item) => ({ ...item }));
        return {
            data,
            total: data.length,
            filters: this.getReservationFilters(),
        };
    }
    getReservationById(id) {
        return this.cloneItem(this.findById(this.reservations, id, 'Reserva'));
    }
    createReservation(body) {
        const reservation = {
            id: this.nextIdentifier('RES', this.reservations.map((item) => item.id), 2401),
            customer: this.readRequiredString(body.customer, 'customer'),
            vehicle: this.readRequiredString(body.vehicle, 'vehicle'),
            plate: this.readRequiredString(body.plate, 'plate').toUpperCase(),
            location: this.readRequiredString(body.location, 'location'),
            channel: this.readOptionalString(body.channel, 'Web admin'),
            status: this.readOptionalString(body.status, 'pendiente'),
            time: this.readOptionalString(body.time, '08:00'),
            duration: this.readOptionalString(body.duration, '45 min'),
            ticket: this.readNumber(body.ticket, 'ticket'),
            payment: this.readOptionalString(body.payment, 'Pendiente'),
            staff: this.readOptionalString(body.staff, 'Por asignar'),
            service: this.readRequiredString(body.service, 'service'),
        };
        this.reservations.unshift(reservation);
        return this.cloneItem(reservation);
    }
    updateReservation(id, body) {
        const reservation = this.findById(this.reservations, id, 'Reserva');
        reservation.customer = this.readOptionalString(body.customer, reservation.customer);
        reservation.vehicle = this.readOptionalString(body.vehicle, reservation.vehicle);
        reservation.plate = this.readOptionalString(body.plate, reservation.plate).toUpperCase();
        reservation.location = this.readOptionalString(body.location, reservation.location);
        reservation.channel = this.readOptionalString(body.channel, reservation.channel);
        reservation.status = this.readOptionalString(body.status, reservation.status);
        reservation.time = this.readOptionalString(body.time, reservation.time);
        reservation.duration = this.readOptionalString(body.duration, reservation.duration);
        reservation.ticket = this.readOptionalNumber(body.ticket, reservation.ticket);
        reservation.payment = this.readOptionalString(body.payment, reservation.payment);
        reservation.staff = this.readOptionalString(body.staff, reservation.staff);
        reservation.service = this.readOptionalString(body.service, reservation.service);
        return this.cloneItem(reservation);
    }
    deleteReservation(id) {
        return this.removeById(this.reservations, id, 'Reserva');
    }
    getCustomers() {
        return this.customers.map((item) => ({ ...item }));
    }
    getCustomerById(id) {
        return this.cloneItem(this.findById(this.customers, id, 'Cliente'));
    }
    createCustomer(body) {
        const customer = {
            id: this.nextIdentifier('CLI', this.customers.map((item) => item.id), 1, 3),
            name: this.readRequiredString(body.name, 'name'),
            segment: this.readOptionalString(body.segment, 'Recurrente'),
            lifetimeValue: this.readNumber(body.lifetimeValue, 'lifetimeValue'),
            nextReservation: this.readOptionalString(body.nextReservation, 'Sin agendar'),
            status: this.readOptionalString(body.status, 'activa'),
            notes: this.readOptionalString(body.notes, ''),
        };
        this.customers.unshift(customer);
        return this.cloneItem(customer);
    }
    updateCustomer(id, body) {
        const customer = this.findById(this.customers, id, 'Cliente');
        customer.name = this.readOptionalString(body.name, customer.name);
        customer.segment = this.readOptionalString(body.segment, customer.segment);
        customer.lifetimeValue = this.readOptionalNumber(body.lifetimeValue, customer.lifetimeValue);
        customer.nextReservation = this.readOptionalString(body.nextReservation, customer.nextReservation);
        customer.status = this.readOptionalString(body.status, customer.status);
        customer.notes = this.readOptionalString(body.notes, customer.notes);
        return this.cloneItem(customer);
    }
    deleteCustomer(id) {
        return this.removeById(this.customers, id, 'Cliente');
    }
    getServices() {
        return this.services.map((item) => ({ ...item }));
    }
    getServiceById(id) {
        return this.cloneItem(this.findById(this.services, id, 'Servicio'));
    }
    createService(body) {
        const service = {
            id: this.nextIdentifier('SER', this.services.map((item) => item.id), 1, 3),
            name: this.readRequiredString(body.name, 'name'),
            price: this.readNumber(body.price, 'price'),
            margin: this.readOptionalString(body.margin, '0%'),
            duration: this.readOptionalString(body.duration, '30 min'),
        };
        this.services.unshift(service);
        return this.cloneItem(service);
    }
    updateService(id, body) {
        const service = this.findById(this.services, id, 'Servicio');
        service.name = this.readOptionalString(body.name, service.name);
        service.price = this.readOptionalNumber(body.price, service.price);
        service.margin = this.readOptionalString(body.margin, service.margin);
        service.duration = this.readOptionalString(body.duration, service.duration);
        return this.cloneItem(service);
    }
    deleteService(id) {
        return this.removeById(this.services, id, 'Servicio');
    }
    getLocations() {
        return this.locations.map((item) => ({ ...item }));
    }
    getLocationById(id) {
        return this.cloneItem(this.findById(this.locations, id, 'Sede'));
    }
    createLocation(body) {
        const location = {
            id: this.nextIdentifier('SED', this.locations.map((item) => item.id), 1, 3),
            name: this.readRequiredString(body.name, 'name'),
            occupancy: this.readOptionalString(body.occupancy, '0%'),
            capacity: this.readOptionalString(body.capacity, '0 de 0 bahias'),
            note: this.readOptionalString(body.note, ''),
        };
        this.locations.unshift(location);
        return this.cloneItem(location);
    }
    updateLocation(id, body) {
        const location = this.findById(this.locations, id, 'Sede');
        location.name = this.readOptionalString(body.name, location.name);
        location.occupancy = this.readOptionalString(body.occupancy, location.occupancy);
        location.capacity = this.readOptionalString(body.capacity, location.capacity);
        location.note = this.readOptionalString(body.note, location.note);
        return this.cloneItem(location);
    }
    deleteLocation(id) {
        return this.removeById(this.locations, id, 'Sede');
    }
    normalizeFilter(value) {
        if (!value || value === 'todas') {
            return '';
        }
        return value;
    }
    cloneItem(item) {
        return { ...item };
    }
    findById(collection, id, label) {
        const item = collection.find((entry) => entry.id === id);
        if (!item) {
            throw new common_1.NotFoundException(`${label} ${id} no existe.`);
        }
        return item;
    }
    removeById(collection, id, label) {
        const index = collection.findIndex((item) => item.id === id);
        if (index === -1) {
            throw new common_1.NotFoundException(`${label} ${id} no existe.`);
        }
        const [removed] = collection.splice(index, 1);
        return {
            deleted: true,
            data: { ...removed },
        };
    }
    readRequiredString(value, field) {
        if (typeof value !== 'string' || value.trim() === '') {
            throw new common_1.BadRequestException(`El campo ${field} es obligatorio.`);
        }
        return value.trim();
    }
    readOptionalString(value, fallback) {
        if (value === undefined || value === null) {
            return fallback;
        }
        if (typeof value !== 'string') {
            throw new common_1.BadRequestException('Se esperaba un valor de texto.');
        }
        const trimmed = value.trim();
        return trimmed === '' ? fallback : trimmed;
    }
    readNumber(value, field) {
        if (typeof value !== 'number' || Number.isNaN(value)) {
            throw new common_1.BadRequestException(`El campo ${field} debe ser numerico.`);
        }
        return value;
    }
    readOptionalNumber(value, fallback) {
        if (value === undefined || value === null) {
            return fallback;
        }
        if (typeof value !== 'number' || Number.isNaN(value)) {
            throw new common_1.BadRequestException('Se esperaba un valor numerico.');
        }
        return value;
    }
    nextIdentifier(prefix, identifiers, startAt, digits = 4) {
        const max = identifiers.reduce((currentMax, identifier) => {
            const [, rawNumber = '0'] = identifier.split('-');
            const parsed = Number(rawNumber);
            return Number.isNaN(parsed) ? currentMax : Math.max(currentMax, parsed);
        }, startAt - 1);
        const nextValue = String(max + 1).padStart(digits, '0');
        return `${prefix}-${nextValue}`;
    }
};
exports.MockStoreService = MockStoreService;
exports.MockStoreService = MockStoreService = __decorate([
    (0, common_1.Injectable)()
], MockStoreService);
//# sourceMappingURL=mock-store.service.js.map