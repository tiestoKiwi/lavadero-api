"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockStoreService = void 0;
const common_1 = require("@nestjs/common");
const promise_1 = __importDefault(require("mysql2/promise"));
let MockStoreService = class MockStoreService {
    pool = promise_1.default.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'lavadero',
        password: process.env.DB_PASSWORD || process.env.DB_PASS || 'lavadero_strong_123',
        database: process.env.DB_NAME || 'lavadero',
        waitForConnections: true,
        connectionLimit: 10,
    });
    async getHealth() {
        const [rows] = await this.pool.query('SELECT 1 AS ok');
        return {
            ok: true,
            db: rows[0]?.ok === 1,
            service: 'lavadero-api',
            timestamp: new Date().toISOString(),
        };
    }
    async getDemoAccounts() {
        const [rows] = await this.pool.query(`
        SELECT
          su.id,
          su.full_name,
          su.email,
          su.role,
          su.password_hash,
          l.name AS location_name,
          c.name AS company_name
        FROM staff_users su
        LEFT JOIN locations l ON l.id = su.location_id
        LEFT JOIN companies c ON c.id = su.company_id
        WHERE su.is_active = 1
        ORDER BY su.id
      `);
        return rows.map((row) => ({
            id: this.formatIdentifier('USR', row.id, 3),
            name: String(row.full_name),
            role: this.formatStaffRole(String(row.role)),
            email: String(row.email),
            password: String(row.password_hash),
            location: row.location_name ? String(row.location_name) : null,
            company: row.company_name ? String(row.company_name) : null,
        }));
    }
    async login(body) {
        const email = this.readRequiredString(body.email, 'email');
        const password = this.readRequiredString(body.password, 'password');
        const [rows] = await this.pool.execute(`
        SELECT
          su.id,
          su.full_name,
          su.email,
          su.role,
          su.password_hash,
          l.name AS location_name,
          c.name AS company_name
        FROM staff_users su
        LEFT JOIN locations l ON l.id = su.location_id
        LEFT JOIN companies c ON c.id = su.company_id
        WHERE LOWER(su.email) = LOWER(?)
          AND su.is_active = 1
        LIMIT 1
      `, [email]);
        const user = rows[0];
        if (!user || String(user.password_hash) !== password) {
            throw new common_1.UnauthorizedException('Credenciales invalidas. En este entorno de desarrollo la clave corresponde al password_hash almacenado.');
        }
        return {
            mode: 'database',
            token: `staff-${user.id}`,
            authMode: 'dev-password-hash',
            user: {
                id: this.formatIdentifier('USR', user.id, 3),
                name: String(user.full_name),
                role: this.formatStaffRole(String(user.role)),
                email: String(user.email),
                location: user.location_name ? String(user.location_name) : null,
                company: user.company_name ? String(user.company_name) : null,
            },
        };
    }
    async getDashboard() {
        const [summaryRows] = await this.pool.query(`
        SELECT
          COUNT(*) AS reservations_today,
          SUM(CASE WHEN b.status = 'in_progress' THEN 1 ELSE 0 END) AS active_now,
          SUM(CASE WHEN b.status = 'completed' THEN 1 ELSE 0 END) AS completed_today,
          SUM(CASE WHEN COALESCE(pay.latest_status, 'pending') IN ('pending', 'authorized') THEN 1 ELSE 0 END) AS pending_payments,
          COALESCE(SUM(CASE WHEN COALESCE(pay.latest_status, 'pending') IN ('pending', 'authorized') THEN b.total_amount ELSE 0 END), 0) AS pending_collection,
          COALESCE(SUM(CASE WHEN b.status <> 'no_show' THEN b.total_amount ELSE 0 END), 0) AS revenue_today,
          SUM(CASE WHEN b.status = 'no_show' THEN 1 ELSE 0 END) AS no_shows
        FROM bookings b
        LEFT JOIN (
          SELECT
            p.booking_id,
            SUBSTRING_INDEX(
              GROUP_CONCAT(p.status ORDER BY COALESCE(p.paid_at, p.created_at) DESC, p.id DESC),
              ',',
              1
            ) AS latest_status
          FROM payments p
          GROUP BY p.booking_id
        ) pay ON pay.booking_id = b.id
        WHERE DATE(b.scheduled_start) = CURDATE()
      `);
        const summary = summaryRows[0];
        const reservationsToday = Number(summary?.reservations_today || 0);
        const activeNow = Number(summary?.active_now || 0);
        const completedToday = Number(summary?.completed_today || 0);
        const pendingPayments = Number(summary?.pending_payments || 0);
        const pendingCollection = Number(summary?.pending_collection || 0);
        const revenueToday = Number(summary?.revenue_today || 0);
        const noShows = Number(summary?.no_shows || 0);
        const completedOrActive = Math.max(reservationsToday - noShows, 1);
        const [hourRows] = await this.pool.query(`
        SELECT
          HOUR(b.scheduled_start) AS hour_slot,
          COALESCE(SUM(CASE WHEN b.status <> 'no_show' THEN b.total_amount ELSE 0 END), 0) AS total_amount
        FROM bookings b
        WHERE DATE(b.scheduled_start) = CURDATE()
        GROUP BY HOUR(b.scheduled_start)
        ORDER BY hour_slot
      `);
        let cumulativeTotal = 0;
        const dashboardTrend = hourRows.map((row) => {
            cumulativeTotal += Number(row.total_amount || 0);
            return {
                label: `${String(row.hour_slot).padStart(2, '0')}:00`,
                value: cumulativeTotal,
            };
        });
        const [weekRows] = await this.pool.query(`
        SELECT
          DATE(b.scheduled_start) AS day_key,
          COALESCE(SUM(CASE WHEN b.status <> 'no_show' THEN b.total_amount ELSE 0 END), 0) AS total_amount
        FROM bookings b
        WHERE DATE(b.scheduled_start) BETWEEN DATE_SUB(CURDATE(), INTERVAL 6 DAY) AND CURDATE()
        GROUP BY DATE(b.scheduled_start)
        ORDER BY day_key
      `);
        const [channelRows] = await this.pool.query(`
        SELECT b.source, COUNT(*) AS total
        FROM bookings b
        WHERE DATE(b.scheduled_start) = CURDATE()
        GROUP BY b.source
        ORDER BY total DESC, b.source ASC
      `);
        const [statusRows] = await this.pool.query(`
        SELECT b.status, COUNT(*) AS total
        FROM bookings b
        WHERE DATE(b.scheduled_start) = CURDATE()
        GROUP BY b.status
        ORDER BY total DESC, b.status ASC
      `);
        const [paymentRows] = await this.pool.query(`
        SELECT COALESCE(pay.latest_status, 'Sin pago') AS payment_status, COUNT(*) AS total
        FROM bookings b
        LEFT JOIN (
          SELECT
            p.booking_id,
            SUBSTRING_INDEX(
              GROUP_CONCAT(p.status ORDER BY COALESCE(p.paid_at, p.created_at) DESC, p.id DESC),
              ',',
              1
            ) AS latest_status
          FROM payments p
          GROUP BY p.booking_id
        ) pay ON pay.booking_id = b.id
        WHERE DATE(b.scheduled_start) = CURDATE()
        GROUP BY COALESCE(pay.latest_status, 'Sin pago')
        ORDER BY total DESC, payment_status ASC
      `);
        return {
            summary: {
                reservationsToday,
                activeNow,
                completedToday,
                pendingPayments,
                pendingCollection,
                revenueToday,
                avgTicket: Math.round(revenueToday / completedOrActive),
                noShowRate: `${Math.round((noShows / Math.max(reservationsToday, 1)) * 100)}%`,
            },
            sidebarStats: [
                { label: 'Reservas', value: String(reservationsToday) },
                { label: 'Cobros', value: String(pendingPayments) },
                { label: 'Sedes', value: String((await this.getLocations()).length) },
                { label: 'Clientes', value: String((await this.getCustomers()).length) },
            ],
            alerts: this.buildAlerts({ pendingPayments, activeNow, completedToday, noShows }),
            charts: {
                dashboardTrend,
                weeklyCashTrend: this.buildWeeklyTrend(weekRows),
                channelMix: channelRows.map((row) => ({
                    label: this.mapSource(String(row.source)),
                    value: Number(row.total || 0),
                    color: this.pickColor(this.mapSource(String(row.source))),
                })),
                statusMix: statusRows.map((row) => ({
                    label: this.toTitleCase(this.mapStatus(String(row.status))),
                    value: Number(row.total || 0),
                    color: this.pickColor(this.mapStatus(String(row.status))),
                })),
                paymentMix: paymentRows.map((row) => ({
                    label: this.mapPayment(String(row.payment_status)),
                    value: Number(row.total || 0),
                    color: this.pickColor(this.mapPayment(String(row.payment_status))),
                })),
            },
        };
    }
    async getReservationFilters() {
        const [statusRows] = await this.pool.query('SELECT DISTINCT status FROM bookings ORDER BY status');
        const [locationRows] = await this.pool.query('SELECT DISTINCT name FROM locations WHERE is_active = 1 ORDER BY name');
        return {
            statusOptions: ['todas', ...statusRows.map((row) => this.mapStatus(String(row.status)))],
            locationOptions: ['todas', ...locationRows.map((row) => String(row.name))],
        };
    }
    async getReservations(filters) {
        const params = [];
        const conditions = [];
        const normalizedStatus = this.normalizeStatusFilter(filters.status);
        if (normalizedStatus) {
            conditions.push('b.status = ?');
            params.push(normalizedStatus);
        }
        if (filters.location && filters.location !== 'todas') {
            conditions.push('l.name = ?');
            params.push(filters.location);
        }
        if (filters.search?.trim()) {
            conditions.push('(LOWER(c.full_name) LIKE ? OR LOWER(COALESCE(cv.plate_number, \'\')) LIKE ? OR CAST(b.id AS CHAR) LIKE ?)');
            const searchValue = `%${filters.search.trim().toLowerCase()}%`;
            params.push(searchValue, searchValue, `%${filters.search.trim()}%`);
        }
        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const [rows] = await this.pool.execute(`
        SELECT
          b.id,
          c.full_name AS customer_name,
          CONCAT_WS(' ', cv.brand, cv.model) AS vehicle_name,
          cv.plate_number,
          l.name AS location_name,
          b.source,
          b.status,
          b.scheduled_start,
          b.total_amount,
          pay.latest_status AS payment_status,
          staff.staff_names,
          items.service_names,
          COALESCE(
            TIMESTAMPDIFF(MINUTE, b.scheduled_start, b.scheduled_end),
            items.total_duration,
            0
          ) AS duration_minutes
        FROM bookings b
        INNER JOIN customers c ON c.id = b.customer_id
        INNER JOIN locations l ON l.id = b.location_id
        LEFT JOIN customer_vehicles cv ON cv.id = b.vehicle_id
        LEFT JOIN (
          SELECT
            bi.booking_id,
            GROUP_CONCAT(bi.name ORDER BY bi.id SEPARATOR ' + ') AS service_names,
            SUM(bi.duration_minutes * bi.quantity) AS total_duration
          FROM booking_items bi
          GROUP BY bi.booking_id
        ) items ON items.booking_id = b.id
        LEFT JOIN (
          SELECT
            p.booking_id,
            SUBSTRING_INDEX(
              GROUP_CONCAT(p.status ORDER BY COALESCE(p.paid_at, p.created_at) DESC, p.id DESC),
              ',',
              1
            ) AS latest_status
          FROM payments p
          GROUP BY p.booking_id
        ) pay ON pay.booking_id = b.id
        LEFT JOIN (
          SELECT
            bs.booking_id,
            GROUP_CONCAT(su.full_name ORDER BY bs.id SEPARATOR ', ') AS staff_names
          FROM booking_staff bs
          INNER JOIN staff_users su ON su.id = bs.staff_id
          GROUP BY bs.booking_id
        ) staff ON staff.booking_id = b.id
        ${whereClause}
        ORDER BY b.scheduled_start DESC, b.id DESC
      `, params);
        return {
            data: rows.map((row) => this.mapReservation(row)),
            total: rows.length,
            filters: await this.getReservationFilters(),
        };
    }
    async getReservationById(id) {
        const bookingId = this.parseExternalIdentifier(id);
        const [rows] = await this.pool.execute(`
        SELECT
          b.id,
          c.full_name AS customer_name,
          CONCAT_WS(' ', cv.brand, cv.model) AS vehicle_name,
          cv.plate_number,
          l.name AS location_name,
          b.source,
          b.status,
          b.scheduled_start,
          b.total_amount,
          pay.latest_status AS payment_status,
          staff.staff_names,
          items.service_names,
          COALESCE(
            TIMESTAMPDIFF(MINUTE, b.scheduled_start, b.scheduled_end),
            items.total_duration,
            0
          ) AS duration_minutes
        FROM bookings b
        INNER JOIN customers c ON c.id = b.customer_id
        INNER JOIN locations l ON l.id = b.location_id
        LEFT JOIN customer_vehicles cv ON cv.id = b.vehicle_id
        LEFT JOIN (
          SELECT
            bi.booking_id,
            GROUP_CONCAT(bi.name ORDER BY bi.id SEPARATOR ' + ') AS service_names,
            SUM(bi.duration_minutes * bi.quantity) AS total_duration
          FROM booking_items bi
          GROUP BY bi.booking_id
        ) items ON items.booking_id = b.id
        LEFT JOIN (
          SELECT
            p.booking_id,
            SUBSTRING_INDEX(
              GROUP_CONCAT(p.status ORDER BY COALESCE(p.paid_at, p.created_at) DESC, p.id DESC),
              ',',
              1
            ) AS latest_status
          FROM payments p
          GROUP BY p.booking_id
        ) pay ON pay.booking_id = b.id
        LEFT JOIN (
          SELECT
            bs.booking_id,
            GROUP_CONCAT(su.full_name ORDER BY bs.id SEPARATOR ', ') AS staff_names
          FROM booking_staff bs
          INNER JOIN staff_users su ON su.id = bs.staff_id
          GROUP BY bs.booking_id
        ) staff ON staff.booking_id = b.id
        WHERE b.id = ?
        LIMIT 1
      `, [bookingId]);
        const reservation = rows[0];
        if (!reservation) {
            throw new common_1.NotFoundException(`Reserva ${id} no existe.`);
        }
        return this.mapReservation(reservation);
    }
    async createReservation(body) {
        const customerId = await this.resolveCustomerId(body);
        const location = await this.resolveLocation(body);
        const service = await this.resolveService(body);
        const vehicleId = await this.resolveVehicleId(body, customerId);
        const scheduledStart = this.resolveScheduledStart(body);
        const durationMinutes = this.readOptionalNumber(body.durationMinutes, Number(service.duration_minutes || 45)) ||
            Number(service.duration_minutes || 45);
        const totalAmount = this.readOptionalNumber(body.ticket, Number(service.base_price || 0));
        const scheduledEnd = this.addMinutes(scheduledStart, durationMinutes);
        const status = this.normalizeStatusFilter(this.readOptionalString(body.status, 'pendiente'));
        const source = this.normalizeSource(this.readOptionalString(body.channel, 'Web admin'));
        const companyId = Number(location.company_id);
        const [result] = await this.pool.execute(`
        INSERT INTO bookings (
          company_id,
          location_id,
          customer_id,
          vehicle_id,
          status,
          scheduled_start,
          scheduled_end,
          total_amount,
          currency,
          source,
          notes,
          customer_notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'COP', ?, ?, ?)
      `, [
            companyId,
            Number(location.id),
            customerId,
            vehicleId,
            status,
            scheduledStart,
            scheduledEnd,
            totalAmount,
            source,
            this.readOptionalString(body.notes, ''),
            this.readOptionalString(body.customerNotes, ''),
        ]);
        await this.pool.execute(`
        INSERT INTO booking_items (
          booking_id,
          item_type,
          service_id,
          name,
          quantity,
          unit_price,
          line_total,
          duration_minutes
        )
        VALUES (?, 'service', ?, ?, 1, ?, ?, ?)
      `, [
            result.insertId,
            Number(service.id),
            String(service.name),
            totalAmount,
            totalAmount,
            durationMinutes,
        ]);
        const paymentStatus = this.normalizePaymentForWrite(this.readOptionalString(body.payment, ''));
        if (paymentStatus) {
            await this.pool.execute(`
          INSERT INTO payments (
            booking_id,
            amount,
            currency,
            payment_method,
            status,
            created_at
          )
          VALUES (?, ?, 'COP', 'cash', ?, NOW())
        `, [result.insertId, totalAmount, paymentStatus]);
        }
        await this.assignStaffIfProvided(result.insertId, body.staff);
        return this.getReservationById(String(result.insertId));
    }
    async updateReservation(id, body) {
        const bookingId = this.parseExternalIdentifier(id);
        const updateParts = [];
        const params = [];
        if (body.status !== undefined) {
            updateParts.push('status = ?');
            params.push(this.normalizeStatusFilter(this.readOptionalString(body.status, 'pendiente')));
        }
        if (body.locationId !== undefined || body.location !== undefined) {
            const location = await this.resolveLocation(body);
            updateParts.push('location_id = ?');
            params.push(Number(location.id));
        }
        if (body.customerId !== undefined || body.customer !== undefined) {
            updateParts.push('customer_id = ?');
            params.push(await this.resolveCustomerId(body));
        }
        if (body.time !== undefined || body.scheduledStart !== undefined) {
            updateParts.push('scheduled_start = ?');
            params.push(this.resolveScheduledStart(body));
        }
        if (body.ticket !== undefined) {
            updateParts.push('total_amount = ?');
            params.push(this.readOptionalNumber(body.ticket, 0));
        }
        if (body.notes !== undefined) {
            updateParts.push('notes = ?');
            params.push(this.readOptionalString(body.notes, ''));
        }
        if (updateParts.length > 0) {
            params.push(bookingId);
            await this.pool.execute(`UPDATE bookings SET ${updateParts.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);
        }
        if (body.payment !== undefined) {
            const [bookingRows] = await this.pool.execute('SELECT total_amount FROM bookings WHERE id = ? LIMIT 1', [bookingId]);
            const booking = bookingRows[0];
            if (!booking) {
                throw new common_1.NotFoundException(`Reserva ${id} no existe.`);
            }
            const paymentStatus = this.normalizePaymentForWrite(this.readOptionalString(body.payment, ''));
            if (paymentStatus) {
                await this.pool.execute(`
            INSERT INTO payments (
              booking_id,
              amount,
              currency,
              payment_method,
              status,
              created_at
            )
            VALUES (?, ?, 'COP', 'cash', ?, NOW())
          `, [bookingId, Number(booking.total_amount || 0), paymentStatus]);
            }
        }
        if (body.staff !== undefined) {
            await this.assignStaffIfProvided(bookingId, body.staff, true);
        }
        return this.getReservationById(String(bookingId));
    }
    async deleteReservation(id) {
        const bookingId = this.parseExternalIdentifier(id);
        const [result] = await this.pool.execute(`
        UPDATE bookings
        SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [bookingId]);
        if (result.affectedRows === 0) {
            throw new common_1.NotFoundException(`Reserva ${id} no existe.`);
        }
        return {
            deleted: true,
            data: {
                id: this.formatIdentifier('RES', bookingId),
                status: 'cancelada',
            },
        };
    }
    async getCustomers() {
        const [rows] = await this.pool.query(`
        SELECT
          c.id,
          c.full_name,
          c.email,
          c.phone,
          c.is_active,
          COUNT(b.id) AS booking_count,
          COALESCE(SUM(CASE WHEN b.status <> 'no_show' THEN b.total_amount ELSE 0 END), 0) AS lifetime_value,
          MIN(
            CASE
              WHEN b.scheduled_start >= NOW() AND b.status IN ('pending', 'confirmed', 'in_progress')
              THEN b.scheduled_start
              ELSE NULL
            END
          ) AS next_reservation,
          SUM(CASE WHEN b.status = 'completed' THEN 1 ELSE 0 END) AS completed_count,
          SUM(CASE WHEN b.status = 'no_show' THEN 1 ELSE 0 END) AS no_show_count
        FROM customers c
        LEFT JOIN bookings b ON b.customer_id = c.id
        GROUP BY c.id, c.full_name, c.email, c.phone, c.is_active
        ORDER BY c.id
      `);
        return rows.map((row) => this.mapCustomer(row));
    }
    async getCustomerById(id) {
        const customerId = this.parseExternalIdentifier(id);
        const [rows] = await this.pool.execute(`
        SELECT
          c.id,
          c.full_name,
          c.email,
          c.phone,
          c.is_active,
          COUNT(b.id) AS booking_count,
          COALESCE(SUM(CASE WHEN b.status <> 'no_show' THEN b.total_amount ELSE 0 END), 0) AS lifetime_value,
          MIN(
            CASE
              WHEN b.scheduled_start >= NOW() AND b.status IN ('pending', 'confirmed', 'in_progress')
              THEN b.scheduled_start
              ELSE NULL
            END
          ) AS next_reservation,
          SUM(CASE WHEN b.status = 'completed' THEN 1 ELSE 0 END) AS completed_count,
          SUM(CASE WHEN b.status = 'no_show' THEN 1 ELSE 0 END) AS no_show_count
        FROM customers c
        LEFT JOIN bookings b ON b.customer_id = c.id
        WHERE c.id = ?
        GROUP BY c.id, c.full_name, c.email, c.phone, c.is_active
        LIMIT 1
      `, [customerId]);
        const customer = rows[0];
        if (!customer) {
            throw new common_1.NotFoundException(`Cliente ${id} no existe.`);
        }
        return this.mapCustomer(customer);
    }
    async createCustomer(body) {
        const companyId = await this.resolveCompanyId(body.companyId);
        const [result] = await this.pool.execute(`
        INSERT INTO customers (
          company_id,
          full_name,
          email,
          phone,
          preferred_lang,
          is_active
        )
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
            companyId,
            this.readRequiredString(body.name ?? body.fullName, 'name'),
            this.readOptionalNullableString(body.email),
            this.readOptionalNullableString(body.phone),
            this.readOptionalString(body.preferredLang, 'es'),
            this.readBooleanAsTinyInt(body.isActive, 1),
        ]);
        return this.getCustomerById(String(result.insertId));
    }
    async updateCustomer(id, body) {
        const customerId = this.parseExternalIdentifier(id);
        const updateParts = [];
        const params = [];
        if (body.name !== undefined || body.fullName !== undefined) {
            updateParts.push('full_name = ?');
            params.push(this.readRequiredString(body.name ?? body.fullName, 'name'));
        }
        if (body.email !== undefined) {
            updateParts.push('email = ?');
            params.push(this.readOptionalNullableString(body.email));
        }
        if (body.phone !== undefined) {
            updateParts.push('phone = ?');
            params.push(this.readOptionalNullableString(body.phone));
        }
        if (body.preferredLang !== undefined) {
            updateParts.push('preferred_lang = ?');
            params.push(this.readOptionalString(body.preferredLang, 'es'));
        }
        if (body.isActive !== undefined || body.status !== undefined) {
            updateParts.push('is_active = ?');
            params.push(this.resolveActiveFlag(body));
        }
        if (updateParts.length === 0) {
            return this.getCustomerById(String(customerId));
        }
        params.push(customerId);
        const [result] = await this.pool.execute(`UPDATE customers SET ${updateParts.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);
        if (result.affectedRows === 0) {
            throw new common_1.NotFoundException(`Cliente ${id} no existe.`);
        }
        return this.getCustomerById(String(customerId));
    }
    async deleteCustomer(id) {
        const customerId = this.parseExternalIdentifier(id);
        const [result] = await this.pool.execute(`
        UPDATE customers
        SET is_active = 0, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [customerId]);
        if (result.affectedRows === 0) {
            throw new common_1.NotFoundException(`Cliente ${id} no existe.`);
        }
        return {
            deleted: true,
            data: {
                id: this.formatIdentifier('CLI', customerId, 3),
                status: 'inactiva',
            },
        };
    }
    async getServices() {
        const [rows] = await this.pool.query(`
        SELECT
          s.id,
          s.name,
          s.base_price,
          s.duration_minutes,
          s.is_active,
          COALESCE(SUM(ssr.quantity_required * sup.current_unit_cost), 0) AS estimated_cost
        FROM services s
        LEFT JOIN service_supply_requirements ssr ON ssr.service_id = s.id
        LEFT JOIN supplies sup ON sup.id = ssr.supply_id
        GROUP BY s.id, s.name, s.base_price, s.duration_minutes, s.is_active
        ORDER BY s.sort_order ASC, s.id ASC
      `);
        return rows.map((row) => this.mapService(row));
    }
    async getServiceById(id) {
        const serviceId = this.parseExternalIdentifier(id);
        const [rows] = await this.pool.execute(`
        SELECT
          s.id,
          s.name,
          s.base_price,
          s.duration_minutes,
          s.is_active,
          COALESCE(SUM(ssr.quantity_required * sup.current_unit_cost), 0) AS estimated_cost
        FROM services s
        LEFT JOIN service_supply_requirements ssr ON ssr.service_id = s.id
        LEFT JOIN supplies sup ON sup.id = ssr.supply_id
        WHERE s.id = ?
        GROUP BY s.id, s.name, s.base_price, s.duration_minutes, s.is_active
        LIMIT 1
      `, [serviceId]);
        const service = rows[0];
        if (!service) {
            throw new common_1.NotFoundException(`Servicio ${id} no existe.`);
        }
        return this.mapService(service);
    }
    async createService(body) {
        const companyId = await this.resolveCompanyId(body.companyId);
        const [result] = await this.pool.execute(`
        INSERT INTO services (
          company_id,
          name,
          description,
          service_type,
          base_price,
          duration_minutes,
          is_active,
          sort_order
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
            companyId,
            this.readRequiredString(body.name, 'name'),
            this.readOptionalNullableString(body.description),
            this.readOptionalString(body.serviceType, 'other'),
            this.readNumber(body.price ?? body.basePrice, 'price'),
            this.readNumber(body.durationMinutes ?? this.parseDurationToMinutes(body.duration), 'duration'),
            this.readBooleanAsTinyInt(body.isActive, 1),
            this.readOptionalNumber(body.sortOrder, 0),
        ]);
        return this.getServiceById(String(result.insertId));
    }
    async updateService(id, body) {
        const serviceId = this.parseExternalIdentifier(id);
        const updateParts = [];
        const params = [];
        if (body.name !== undefined) {
            updateParts.push('name = ?');
            params.push(this.readRequiredString(body.name, 'name'));
        }
        if (body.description !== undefined) {
            updateParts.push('description = ?');
            params.push(this.readOptionalNullableString(body.description));
        }
        if (body.serviceType !== undefined) {
            updateParts.push('service_type = ?');
            params.push(this.readOptionalString(body.serviceType, 'other'));
        }
        if (body.price !== undefined || body.basePrice !== undefined) {
            updateParts.push('base_price = ?');
            params.push(this.readNumber(body.price ?? body.basePrice, 'price'));
        }
        if (body.duration !== undefined || body.durationMinutes !== undefined) {
            updateParts.push('duration_minutes = ?');
            params.push(this.readNumber(body.durationMinutes ?? this.parseDurationToMinutes(body.duration), 'duration'));
        }
        if (body.isActive !== undefined) {
            updateParts.push('is_active = ?');
            params.push(this.readBooleanAsTinyInt(body.isActive, 1));
        }
        if (updateParts.length === 0) {
            return this.getServiceById(String(serviceId));
        }
        params.push(serviceId);
        const [result] = await this.pool.execute(`UPDATE services SET ${updateParts.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);
        if (result.affectedRows === 0) {
            throw new common_1.NotFoundException(`Servicio ${id} no existe.`);
        }
        return this.getServiceById(String(serviceId));
    }
    async deleteService(id) {
        const serviceId = this.parseExternalIdentifier(id);
        const [result] = await this.pool.execute(`
        UPDATE services
        SET is_active = 0, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [serviceId]);
        if (result.affectedRows === 0) {
            throw new common_1.NotFoundException(`Servicio ${id} no existe.`);
        }
        return {
            deleted: true,
            data: {
                id: this.formatIdentifier('SER', serviceId, 3),
                status: 'inactivo',
            },
        };
    }
    async getLocations() {
        const [rows] = await this.pool.query(`
        SELECT
          l.id,
          l.company_id,
          l.name,
          l.city,
          l.address_line1,
          l.is_active,
          SUM(CASE WHEN DATE(b.scheduled_start) = CURDATE() THEN 1 ELSE 0 END) AS bookings_today,
          SUM(CASE WHEN DATE(b.scheduled_start) = CURDATE() AND b.status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_today
        FROM locations l
        LEFT JOIN bookings b ON b.location_id = l.id
        GROUP BY l.id, l.company_id, l.name, l.city, l.address_line1, l.is_active
        ORDER BY l.id
      `);
        const maxBookings = rows.reduce((currentMax, row) => {
            return Math.max(currentMax, Number(row.bookings_today || 0));
        }, 0);
        return rows.map((row) => this.mapLocation(row, maxBookings));
    }
    async getLocationById(id) {
        const locationId = this.parseExternalIdentifier(id);
        const [rows] = await this.pool.execute(`
        SELECT
          l.id,
          l.company_id,
          l.name,
          l.city,
          l.address_line1,
          l.is_active,
          SUM(CASE WHEN DATE(b.scheduled_start) = CURDATE() THEN 1 ELSE 0 END) AS bookings_today,
          SUM(CASE WHEN DATE(b.scheduled_start) = CURDATE() AND b.status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_today
        FROM locations l
        LEFT JOIN bookings b ON b.location_id = l.id
        WHERE l.id = ?
        GROUP BY l.id, l.company_id, l.name, l.city, l.address_line1, l.is_active
        LIMIT 1
      `, [locationId]);
        const row = rows[0];
        if (!row) {
            throw new common_1.NotFoundException(`Sede ${id} no existe.`);
        }
        return this.mapLocation(row, Number(row.bookings_today || 0));
    }
    async createLocation(body) {
        const companyId = await this.resolveCompanyId(body.companyId);
        const [result] = await this.pool.execute(`
        INSERT INTO locations (
          company_id,
          name,
          address_line1,
          city,
          is_active
        )
        VALUES (?, ?, ?, ?, ?)
      `, [
            companyId,
            this.readRequiredString(body.name, 'name'),
            this.readOptionalNullableString(body.addressLine1),
            this.readOptionalNullableString(body.city),
            this.readBooleanAsTinyInt(body.isActive, 1),
        ]);
        return this.getLocationById(String(result.insertId));
    }
    async updateLocation(id, body) {
        const locationId = this.parseExternalIdentifier(id);
        const updateParts = [];
        const params = [];
        if (body.name !== undefined) {
            updateParts.push('name = ?');
            params.push(this.readRequiredString(body.name, 'name'));
        }
        if (body.addressLine1 !== undefined) {
            updateParts.push('address_line1 = ?');
            params.push(this.readOptionalNullableString(body.addressLine1));
        }
        if (body.city !== undefined) {
            updateParts.push('city = ?');
            params.push(this.readOptionalNullableString(body.city));
        }
        if (body.isActive !== undefined) {
            updateParts.push('is_active = ?');
            params.push(this.readBooleanAsTinyInt(body.isActive, 1));
        }
        if (updateParts.length === 0) {
            return this.getLocationById(String(locationId));
        }
        params.push(locationId);
        const [result] = await this.pool.execute(`UPDATE locations SET ${updateParts.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);
        if (result.affectedRows === 0) {
            throw new common_1.NotFoundException(`Sede ${id} no existe.`);
        }
        return this.getLocationById(String(locationId));
    }
    async deleteLocation(id) {
        const locationId = this.parseExternalIdentifier(id);
        const [result] = await this.pool.execute(`
        UPDATE locations
        SET is_active = 0, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [locationId]);
        if (result.affectedRows === 0) {
            throw new common_1.NotFoundException(`Sede ${id} no existe.`);
        }
        return {
            deleted: true,
            data: {
                id: this.formatIdentifier('SED', locationId, 3),
                status: 'inactiva',
            },
        };
    }
    mapReservation(row) {
        return {
            id: this.formatIdentifier('RES', row.id),
            dbId: Number(row.id),
            customer: row.customer_name,
            vehicle: row.vehicle_name?.trim() || 'Sin vehiculo',
            plate: row.plate_number || 'Sin placa',
            location: row.location_name,
            channel: this.mapSource(row.source),
            status: this.mapStatus(row.status),
            time: this.formatTime(row.scheduled_start),
            duration: `${Math.max(Number(row.duration_minutes || 0), 0)} min`,
            ticket: Number(row.total_amount || 0),
            payment: this.mapPayment(row.payment_status),
            staff: row.staff_names || 'Sin asignar',
            service: row.service_names || 'Sin detalle',
        };
    }
    mapCustomer(row) {
        const bookingCount = Number(row.booking_count || 0);
        const completedCount = Number(row.completed_count || 0);
        const noShowCount = Number(row.no_show_count || 0);
        const isActive = Number(row.is_active || 0) === 1;
        return {
            id: this.formatIdentifier('CLI', row.id, 3),
            dbId: Number(row.id),
            name: String(row.full_name),
            segment: bookingCount >= 3 ? 'Frecuente' : bookingCount >= 1 ? 'Recurrente' : 'Nuevo',
            lifetimeValue: Number(row.lifetime_value || 0),
            nextReservation: this.formatUpcomingDate(row.next_reservation),
            status: !isActive
                ? 'inactiva'
                : noShowCount > 0
                    ? 'riesgo'
                    : completedCount >= 2
                        ? 'fidelizada'
                        : 'activa',
            notes: [row.email ? String(row.email) : 'Sin email', row.phone ? String(row.phone) : 'Sin telefono'].join(' · '),
        };
    }
    mapService(row) {
        const price = Number(row.base_price || 0);
        const estimatedCost = Number(row.estimated_cost || 0);
        const margin = estimatedCost > 0 && price > 0
            ? `${Math.round(((price - estimatedCost) / price) * 100)}%`
            : 'N/D';
        return {
            id: this.formatIdentifier('SER', row.id, 3),
            dbId: Number(row.id),
            name: String(row.name),
            price,
            margin,
            duration: `${Math.max(Number(row.duration_minutes || 0), 0)} min`,
            isActive: Number(row.is_active || 0) === 1,
        };
    }
    mapLocation(row, maxBookings) {
        const bookingsToday = Number(row.bookings_today || 0);
        const inProgressToday = Number(row.in_progress_today || 0);
        const occupancy = maxBookings > 0 ? `${Math.round((bookingsToday / maxBookings) * 100)}%` : '0%';
        const city = row.city ? String(row.city) : 'Sin ciudad';
        return {
            id: this.formatIdentifier('SED', row.id, 3),
            dbId: Number(row.id),
            name: String(row.name),
            occupancy,
            capacity: `${bookingsToday} reservas hoy`,
            note: inProgressToday > 0
                ? `${inProgressToday} servicios en curso · ${city}`
                : `${city} · ${Number(row.is_active || 0) === 1 ? 'sede activa' : 'sede inactiva'}`,
            city,
        };
    }
    buildWeeklyTrend(rows) {
        const totals = new Map();
        for (const row of rows) {
            totals.set(this.dateKey(row.day_key), Number(row.total_amount || 0));
        }
        const labels = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];
        const today = new Date();
        const result = [];
        for (let offset = 6; offset >= 0; offset -= 1) {
            const date = new Date(today);
            date.setDate(today.getDate() - offset);
            const key = this.dateKey(date);
            result.push({
                label: offset === 0 ? 'Hoy' : labels[date.getDay()],
                value: totals.get(key) || 0,
            });
        }
        return result;
    }
    buildAlerts(metrics) {
        return [
            `${metrics.pendingPayments} reservas tienen cobro pendiente o autorizado.`,
            `${metrics.activeNow} servicios estan en curso ahora mismo.`,
            metrics.noShows > 0
                ? `${metrics.noShows} reservas quedaron en no show hoy.`
                : `${metrics.completedToday} reservas se han completado hoy.`,
        ];
    }
    async resolveCompanyId(rawCompanyId) {
        if (rawCompanyId !== undefined && rawCompanyId !== null) {
            return this.readNumber(rawCompanyId, 'companyId');
        }
        const [rows] = await this.pool.query('SELECT id FROM companies WHERE is_active = 1 ORDER BY id LIMIT 1');
        if (!rows[0]) {
            throw new common_1.NotFoundException('No hay empresas activas para asociar el registro.');
        }
        return Number(rows[0].id);
    }
    async resolveCustomerId(body) {
        if (body.customerId !== undefined && body.customerId !== null) {
            return this.parseExternalIdentifier(String(body.customerId));
        }
        const customerName = this.readRequiredString(body.customer, 'customer');
        const [rows] = await this.pool.execute('SELECT id FROM customers WHERE LOWER(full_name) = LOWER(?) LIMIT 1', [customerName]);
        if (!rows[0]) {
            throw new common_1.NotFoundException(`No existe un cliente llamado ${customerName}.`);
        }
        return Number(rows[0].id);
    }
    async resolveLocation(body) {
        if (body.locationId !== undefined && body.locationId !== null) {
            const [rows] = await this.pool.execute('SELECT id, company_id, name FROM locations WHERE id = ? LIMIT 1', [this.parseExternalIdentifier(String(body.locationId))]);
            if (!rows[0]) {
                throw new common_1.NotFoundException(`La sede ${String(body.locationId)} no existe.`);
            }
            return rows[0];
        }
        const locationName = this.readRequiredString(body.location, 'location');
        const [rows] = await this.pool.execute('SELECT id, company_id, name FROM locations WHERE LOWER(name) = LOWER(?) LIMIT 1', [locationName]);
        if (!rows[0]) {
            throw new common_1.NotFoundException(`No existe una sede llamada ${locationName}.`);
        }
        return rows[0];
    }
    async resolveService(body) {
        if (body.serviceId !== undefined && body.serviceId !== null) {
            const [rows] = await this.pool.execute('SELECT id, name, base_price, duration_minutes FROM services WHERE id = ? LIMIT 1', [this.parseExternalIdentifier(String(body.serviceId))]);
            if (!rows[0]) {
                throw new common_1.NotFoundException(`El servicio ${String(body.serviceId)} no existe.`);
            }
            return rows[0];
        }
        const serviceName = this.readRequiredString(body.service, 'service');
        const [rows] = await this.pool.execute('SELECT id, name, base_price, duration_minutes FROM services WHERE LOWER(name) = LOWER(?) LIMIT 1', [serviceName]);
        if (!rows[0]) {
            throw new common_1.NotFoundException(`No existe un servicio llamado ${serviceName}.`);
        }
        return rows[0];
    }
    async resolveVehicleId(body, customerId) {
        if (body.vehicleId !== undefined && body.vehicleId !== null) {
            return this.parseExternalIdentifier(String(body.vehicleId));
        }
        if (body.plate === undefined || body.plate === null) {
            return null;
        }
        const plate = this.readOptionalString(body.plate, '').toUpperCase();
        if (!plate) {
            return null;
        }
        const [rows] = await this.pool.execute(`
        SELECT id
        FROM customer_vehicles
        WHERE customer_id = ?
          AND UPPER(plate_number) = ?
        LIMIT 1
      `, [customerId, plate]);
        return rows[0] ? Number(rows[0].id) : null;
    }
    resolveScheduledStart(body) {
        if (body.scheduledStart !== undefined && body.scheduledStart !== null) {
            return this.readRequiredString(body.scheduledStart, 'scheduledStart');
        }
        const time = this.readRequiredString(body.time, 'time');
        const today = new Date();
        const datePart = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        return `${datePart} ${time}:00`;
    }
    async assignStaffIfProvided(bookingId, rawStaff, replaceExisting = false) {
        if (rawStaff === undefined || rawStaff === null) {
            return;
        }
        const staffName = this.readOptionalString(rawStaff, '');
        if (!staffName || staffName === 'Por asignar' || staffName === 'Sin asignar') {
            return;
        }
        const [staffRows] = await this.pool.execute('SELECT id FROM staff_users WHERE LOWER(full_name) = LOWER(?) LIMIT 1', [staffName]);
        if (!staffRows[0]) {
            return;
        }
        if (replaceExisting) {
            await this.pool.execute('DELETE FROM booking_staff WHERE booking_id = ?', [bookingId]);
        }
        await this.pool.execute(`
        INSERT INTO booking_staff (booking_id, staff_id, role_in_booking, commission_amount)
        VALUES (?, ?, 'lead', 0)
      `, [bookingId, Number(staffRows[0].id)]);
    }
    normalizeStatusFilter(value) {
        if (!value || value === 'todas') {
            return '';
        }
        const normalized = value.trim().toLowerCase();
        const map = {
            pendiente: 'pending',
            pending: 'pending',
            confirmada: 'confirmed',
            confirmado: 'confirmed',
            confirmed: 'confirmed',
            'en proceso': 'in_progress',
            in_progress: 'in_progress',
            completada: 'completed',
            completed: 'completed',
            cancelada: 'cancelled',
            cancelled: 'cancelled',
            'no show': 'no_show',
            no_show: 'no_show',
        };
        return map[normalized] || normalized;
    }
    normalizeSource(value) {
        const normalized = value.trim().toLowerCase();
        const map = {
            'app movil': 'mobile_app',
            mobile_app: 'mobile_app',
            'web admin': 'web_console',
            web_console: 'web_console',
            telefono: 'phone',
            phone: 'phone',
            recepcion: 'walk_in',
            walk_in: 'walk_in',
            whatsapp: 'phone',
        };
        return map[normalized] || 'web_console';
    }
    normalizePaymentForWrite(value) {
        if (!value) {
            return '';
        }
        const normalized = value.trim().toLowerCase();
        const map = {
            pagado: 'captured',
            captured: 'captured',
            pendiente: 'pending',
            pending: 'pending',
            autorizado: 'authorized',
            authorized: 'authorized',
            fallido: 'failed',
            failed: 'failed',
            reembolsado: 'refunded',
            refunded: 'refunded',
            facturar: 'authorized',
            'sin cobro': 'failed',
            'sin pago': '',
        };
        return map[normalized] ?? '';
    }
    mapSource(value) {
        const normalized = (value || '').toLowerCase();
        const map = {
            mobile_app: 'App movil',
            web_console: 'Web admin',
            phone: 'Telefono',
            walk_in: 'Recepcion',
        };
        return map[normalized] || this.toTitleCase(normalized.replaceAll('_', ' '));
    }
    mapStatus(value) {
        const normalized = (value || '').toLowerCase();
        const map = {
            pending: 'pendiente',
            confirmed: 'confirmada',
            in_progress: 'en proceso',
            completed: 'completada',
            cancelled: 'cancelada',
            no_show: 'no show',
        };
        return map[normalized] || normalized;
    }
    mapPayment(value) {
        const normalized = (value || '').toLowerCase();
        const map = {
            pending: 'Pendiente',
            authorized: 'Autorizado',
            captured: 'Pagado',
            refunded: 'Reembolsado',
            failed: 'Fallido',
            'sin pago': 'Sin pago',
        };
        return map[normalized] || 'Sin pago';
    }
    formatStaffRole(value) {
        const map = {
            owner: 'Propietario',
            manager: 'Gerencia operativa',
            washer: 'Lavador',
            reception: 'Recepcion',
            other: 'Otro',
        };
        return map[value] || this.toTitleCase(value);
    }
    formatIdentifier(prefix, rawId, digits = 4) {
        return `${prefix}-${String(rawId).padStart(digits, '0')}`;
    }
    parseExternalIdentifier(value) {
        const trimmed = value.trim();
        if (/^\d+$/.test(trimmed)) {
            return Number(trimmed);
        }
        const match = trimmed.match(/(\d+)$/);
        if (!match) {
            throw new common_1.BadRequestException(`No se pudo interpretar el identificador ${value}.`);
        }
        return Number(match[1]);
    }
    formatTime(value) {
        const date = new Date(value);
        return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
    formatUpcomingDate(value) {
        if (!value) {
            return 'Sin agendar';
        }
        const date = new Date(value);
        const now = new Date();
        const isSameDay = date.getFullYear() === now.getFullYear() &&
            date.getMonth() === now.getMonth() &&
            date.getDate() === now.getDate();
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        const isTomorrow = date.getFullYear() === tomorrow.getFullYear() &&
            date.getMonth() === tomorrow.getMonth() &&
            date.getDate() === tomorrow.getDate();
        const time = this.formatTime(date);
        if (isSameDay) {
            return `Hoy ${time}`;
        }
        if (isTomorrow) {
            return `Manana ${time}`;
        }
        return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')} ${time}`;
    }
    pickColor(label) {
        const normalized = label.toLowerCase();
        if (normalized.includes('pagado') || normalized.includes('complet')) {
            return '#2f7065';
        }
        if (normalized.includes('pendiente') || normalized.includes('app')) {
            return '#c65a2f';
        }
        if (normalized.includes('autorizado') || normalized.includes('confirm')) {
            return '#d69732';
        }
        if (normalized.includes('show') || normalized.includes('fall')) {
            return '#b94b4b';
        }
        return '#17313b';
    }
    toTitleCase(value) {
        return value
            .split(' ')
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ');
    }
    dateKey(value) {
        const date = new Date(value);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }
    addMinutes(dateTime, minutes) {
        const date = new Date(dateTime.replace(' ', 'T'));
        date.setMinutes(date.getMinutes() + minutes);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:00`;
    }
    parseDurationToMinutes(value) {
        if (typeof value === 'number') {
            return value;
        }
        if (typeof value === 'string') {
            const match = value.match(/(\d+)/);
            if (match) {
                return Number(match[1]);
            }
        }
        return 0;
    }
    resolveActiveFlag(body) {
        if (body.isActive !== undefined) {
            return this.readBooleanAsTinyInt(body.isActive, 1);
        }
        const status = this.readOptionalString(body.status, 'activa').toLowerCase();
        return status === 'inactiva' ? 0 : 1;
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
    readOptionalNullableString(value) {
        if (value === undefined || value === null) {
            return null;
        }
        if (typeof value !== 'string') {
            throw new common_1.BadRequestException('Se esperaba un valor de texto.');
        }
        const trimmed = value.trim();
        return trimmed === '' ? null : trimmed;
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
    readBooleanAsTinyInt(value, fallback) {
        if (value === undefined || value === null) {
            return fallback;
        }
        if (typeof value === 'boolean') {
            return value ? 1 : 0;
        }
        if (typeof value === 'number') {
            return value === 0 ? 0 : 1;
        }
        if (typeof value === 'string') {
            return ['1', 'true', 'si', 'yes', 'activa', 'activo'].includes(value.trim().toLowerCase()) ? 1 : 0;
        }
        throw new common_1.BadRequestException('No se pudo interpretar el valor booleano.');
    }
};
exports.MockStoreService = MockStoreService;
exports.MockStoreService = MockStoreService = __decorate([
    (0, common_1.Injectable)()
], MockStoreService);
//# sourceMappingURL=mock-store.service.js.map